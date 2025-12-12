import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "prisma/prisma.service";
import {
  CategoriesListResponseDTO,
  CategoryResponseDTO,
  CreateCategoryDTO,
  UpdateCategoryDTO,
  ReorderBoardDTO,
  ReorderBoardResponseDTO,
} from "../dto/category.dto";

@Injectable()
export class CategoryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    userId: string,
    dto: CreateCategoryDTO
  ): Promise<CategoryResponseDTO> {
    const existingCategory = await this.prisma.category.findFirst({
      where: { userId, name: dto.name },
    });

    if (existingCategory) {
      throw new BadRequestException("Category with this name already exists");
    }

    const lastCategory = await this.prisma.category.findFirst({
      where: { userId },
      orderBy: { order: "desc" },
    });
    const order = lastCategory ? lastCategory.order + 1 : 0;

    return this.prisma.category.create({
      data: {
        name: dto.name,
        order,
        userId,
      },
    });
  }

  async getCategories(userId: string): Promise<CategoriesListResponseDTO> {
    const [categories, total] = await Promise.all([
      this.prisma.category.findMany({
        where: { userId },
        orderBy: { order: "asc" },
        include: {
          tickets: {
            orderBy: { order: "asc" },
          },
        },
      }),
      this.prisma.category.count({ where: { userId } }),
    ]);

    return { categories, total };
  }

  async updateCategory(
    userId: string,
    id: string,
    dto: UpdateCategoryDTO
  ): Promise<CategoryResponseDTO> {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException("Category not found");
    }

    if (category.userId !== userId) {
      throw new ForbiddenException("You do not have access to this category");
    }

    if (dto.name && dto.name !== category.name) {
      const existingCategory = await this.prisma.category.findFirst({
        where: { userId, name: dto.name },
      });

      if (existingCategory) {
        throw new BadRequestException("Category with this name already exists");
      }
    }

    return this.prisma.category.update({
      where: { id },
      data: {
        ...(dto.name && { name: dto.name }),
      },
    });
  }

  async deleteCategory(
    userId: string,
    id: string
  ): Promise<CategoryResponseDTO> {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException("Category not found");
    }

    if (category.userId !== userId) {
      throw new ForbiddenException("You do not have access to this category");
    }

    const ticketsCount = await this.prisma.ticket.count({
      where: { categoryId: id },
    });

    if (ticketsCount > 0) {
      throw new BadRequestException(
        "Cannot delete category with existing tickets. Move or delete tickets first."
      );
    }

    return this.prisma.category.delete({
      where: { id },
    });
  }

  async reorderBoard(
    userId: string,
    dto: ReorderBoardDTO
  ): Promise<ReorderBoardResponseDTO> {
    const categoryIds = dto.categories.map((c) => c.id);
    const allTicketIds = dto.categories.flatMap((c) => c.ticketIds);

    const categories = await this.prisma.category.findMany({
      where: { id: { in: categoryIds } },
    });

    if (categories.length !== categoryIds.length) {
      throw new NotFoundException("One or more categories not found");
    }

    const unauthorizedCategory = categories.find((c) => c.userId !== userId);
    if (unauthorizedCategory) {
      throw new ForbiddenException(
        "You do not have access to one or more categories"
      );
    }

    if (allTicketIds.length > 0) {
      const tickets = await this.prisma.ticket.findMany({
        where: { id: { in: allTicketIds } },
      });

      if (tickets.length !== allTicketIds.length) {
        throw new NotFoundException("One or more tickets not found");
      }

      const unauthorizedTicket = tickets.find((t) => t.userId !== userId);
      if (unauthorizedTicket) {
        throw new ForbiddenException(
          "You do not have access to one or more tickets"
        );
      }
    }

    const historyEntries: {
      ticketId: string;
      changeType: "CATEGORY";
      field: string;
      oldValue: string;
      newValue: string;
    }[] = [];

    if (allTicketIds.length > 0) {
      const existingTickets = await this.prisma.ticket.findMany({
        where: { id: { in: allTicketIds } },
        select: { id: true, categoryId: true },
      });

      const ticketCategoryMap = new Map(
        existingTickets.map((t) => [t.id, t.categoryId])
      );

      for (const category of dto.categories) {
        for (const ticketId of category.ticketIds) {
          const oldCategoryId = ticketCategoryMap.get(ticketId);
          if (oldCategoryId && oldCategoryId !== category.id) {
            const oldCategory = await this.prisma.category.findUnique({
              where: { id: oldCategoryId },
            });
            if (!oldCategory) {
              throw new NotFoundException("Old category not found");
            }
            const newCategory = await this.prisma.category.findUnique({
              where: { id: category.id },
            });
            if (!newCategory) {
              throw new NotFoundException("New category not found");
            }
            historyEntries.push({
              ticketId,
              changeType: "CATEGORY",
              field: "categoryId",
              oldValue: oldCategory.name,
              newValue: newCategory.name,
            });
          }
        }
      }
    }

    const operations = [];

    for (let i = 0; i < dto.categories.length; i++) {
      operations.push(
        this.prisma.category.update({
          where: { id: dto.categories[i].id },
          data: { order: i },
        })
      );
    }

    for (const category of dto.categories) {
      for (let i = 0; i < category.ticketIds.length; i++) {
        operations.push(
          this.prisma.ticket.update({
            where: { id: category.ticketIds[i] },
            data: {
              categoryId: category.id,
              order: i,
            },
          })
        );
      }
    }

    if (historyEntries.length > 0) {
      operations.push(
        this.prisma.ticketHistory.createMany({ data: historyEntries })
      );
    }

    await this.prisma.$transaction(operations);

    return {
      categoriesUpdated: dto.categories.length,
      ticketsUpdated: allTicketIds.length,
    };
  }
}
