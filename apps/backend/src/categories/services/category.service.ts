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
    dto.order = lastCategory ? lastCategory.order + 1 : 0;

    return this.prisma.category.create({
      data: {
        name: dto.name,
        order: dto.order,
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
        ...(dto.order !== undefined && { order: dto.order }),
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
}
