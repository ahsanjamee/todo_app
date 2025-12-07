import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "prisma/prisma.service";
import {
  CreateTicketDTO,
  UpdateTicketDTO,
  TicketResponseDTO,
  TicketsListResponseDTO,
  TicketHistoryListResponseDTO,
  ReorderTicketsDTO,
  ReorderTicketsResponseDTO,
} from "../dto/ticket.dto";

@Injectable()
export class TicketService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    userId: string,
    dto: CreateTicketDTO
  ): Promise<TicketResponseDTO> {
    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });

    if (!category) {
      throw new NotFoundException("Category not found");
    }

    if (category.userId !== userId) {
      throw new ForbiddenException("You do not have access to this category");
    }

    const lastTicket = await this.prisma.ticket.findFirst({
      where: { categoryId: dto.categoryId },
      orderBy: { order: "desc" },
    });
    dto.order = lastTicket ? lastTicket.order + 1 : 0;

    const ticket = await this.prisma.ticket.create({
      data: {
        title: dto.title,
        description: dto.description,
        order: dto.order,
        userId,
        categoryId: dto.categoryId,
      },
    });

    await this.prisma.ticketHistory.create({
      data: {
        ticketId: ticket.id,
        changeType: "CREATED",
        field: null,
        oldValue: null,
        newValue: null,
      },
    });

    return ticket;
  }

  async getTickets(
    userId: string,
    categoryId?: string
  ): Promise<TicketsListResponseDTO> {
    const where = {
      userId,
      ...(categoryId && { categoryId }),
    };

    const [tickets, total] = await Promise.all([
      this.prisma.ticket.findMany({
        where,
        orderBy: { order: "asc" },
        include: { category: true },
      }),
      this.prisma.ticket.count({ where }),
    ]);

    return { tickets, total };
  }

  async getTicket(userId: string, id: string): Promise<TicketResponseDTO> {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!ticket) {
      throw new NotFoundException("Ticket not found");
    }

    if (ticket.userId !== userId) {
      throw new ForbiddenException("You do not have access to this ticket");
    }

    return ticket;
  }

  async updateTicket(
    userId: string,
    id: string,
    dto: UpdateTicketDTO
  ): Promise<TicketResponseDTO> {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
    });

    if (!ticket) {
      throw new NotFoundException("Ticket not found");
    }

    if (ticket.userId !== userId) {
      throw new ForbiddenException("You do not have access to this ticket");
    }

    if (dto.categoryId && dto.categoryId !== ticket.categoryId) {
      const newCategory = await this.prisma.category.findUnique({
        where: { id: dto.categoryId },
      });

      if (!newCategory) {
        throw new NotFoundException("Category not found");
      }

      if (newCategory.userId !== userId) {
        throw new ForbiddenException("You do not have access to this category");
      }
    }

    const historyEntries = [];

    if (dto.title && dto.title !== ticket.title) {
      historyEntries.push({
        ticketId: id,
        changeType: "TITLE" as const,
        field: "title",
        oldValue: ticket.title,
        newValue: dto.title,
      });
    }

    if (
      dto.description !== undefined &&
      dto.description !== ticket.description
    ) {
      historyEntries.push({
        ticketId: id,
        changeType: "DESCRIPTION" as const,
        field: "description",
        oldValue: ticket.description || null,
        newValue: dto.description || null,
      });
    }

    if (dto.categoryId && dto.categoryId !== ticket.categoryId) {
      historyEntries.push({
        ticketId: id,
        changeType: "CATEGORY" as const,
        field: "categoryId",
        oldValue: ticket.categoryId,
        newValue: dto.categoryId,
      });
    }

    if (historyEntries.length > 0) {
      await this.prisma.ticketHistory.createMany({
        data: historyEntries,
      });
    }

    return this.prisma.ticket.update({
      where: { id },
      data: {
        ...(dto.title && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.categoryId && { categoryId: dto.categoryId }),
        ...(dto.order !== undefined && { order: dto.order }),
      },
    });
  }

  async deleteTicket(userId: string, id: string): Promise<TicketResponseDTO> {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
    });

    if (!ticket) {
      throw new NotFoundException("Ticket not found");
    }

    if (ticket.userId !== userId) {
      throw new ForbiddenException("You do not have access to this ticket");
    }

    await this.prisma.ticketHistory.deleteMany({
      where: { ticketId: id },
    });

    return this.prisma.ticket.delete({
      where: { id },
    });
  }

  async getTicketHistory(
    userId: string,
    ticketId: string
  ): Promise<TicketHistoryListResponseDTO> {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new NotFoundException("Ticket not found");
    }

    if (ticket.userId !== userId) {
      throw new ForbiddenException("You do not have access to this ticket");
    }

    const [history, total] = await Promise.all([
      this.prisma.ticketHistory.findMany({
        where: { ticketId },
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.ticketHistory.count({ where: { ticketId } }),
    ]);

    return { history, total };
  }

  async reorderTickets(
    userId: string,
    dto: ReorderTicketsDTO
  ): Promise<ReorderTicketsResponseDTO> {
    const ticketIds = dto.updates.map((u) => u.id);
    const tickets = await this.prisma.ticket.findMany({
      where: { id: { in: ticketIds } },
    });

    if (tickets.length !== ticketIds.length) {
      throw new NotFoundException("One or more tickets not found");
    }

    const unauthorizedTicket = tickets.find((t) => t.userId !== userId);
    if (unauthorizedTicket) {
      throw new ForbiddenException(
        "You do not have access to one or more tickets"
      );
    }

    const categoryIds = [...new Set(dto.updates.map((u) => u.categoryId))];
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

    const historyEntries = [];
    for (const update of dto.updates) {
      const ticket = tickets.find((t) => t.id === update.id);
      if (ticket && ticket.categoryId !== update.categoryId) {
        historyEntries.push({
          ticketId: update.id,
          changeType: "CATEGORY" as const,
          field: "categoryId",
          oldValue: ticket.categoryId,
          newValue: update.categoryId,
        });
      }
    }

    await this.prisma.$transaction([
      ...dto.updates.map((update) =>
        this.prisma.ticket.update({
          where: { id: update.id },
          data: {
            categoryId: update.categoryId,
            order: update.order,
          },
        })
      ),
      ...(historyEntries.length > 0
        ? [this.prisma.ticketHistory.createMany({ data: historyEntries })]
        : []),
    ]);

    return { updated: dto.updates.length };
  }
}
