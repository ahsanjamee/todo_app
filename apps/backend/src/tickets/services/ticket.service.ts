import {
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
    const order = lastTicket ? lastTicket.order + 1 : 0;

    const ticket = await this.prisma.ticket.create({
      data: {
        title: dto.title,
        description: dto.description,
        deadline: dto.deadline,
        order,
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

    if (dto.deadline !== undefined) {
      const oldDeadline = ticket.deadline?.toString() || null;
      const newDeadline = dto.deadline.toString() || null;
      if (oldDeadline !== newDeadline) {
        historyEntries.push({
          ticketId: id,
          changeType: "DEADLINE" as const,
          field: "deadline",
          oldValue: oldDeadline,
          newValue: newDeadline,
        });
      }
    }

    if (historyEntries.length > 0) {
      await this.prisma.ticketHistory.createMany({
        data: historyEntries,
      });
    }

    const updateData: {
      title?: string;
      description?: string | null;
      categoryId?: string;
      deadline?: Date | null;
      isNotified?: boolean;
    } = {
      ...(dto.title && { title: dto.title }),
      ...(dto.description !== undefined && { description: dto.description }),
      ...(dto.categoryId && { categoryId: dto.categoryId }),
    };

    if (dto.deadline !== undefined) {
      const newDeadline = new Date(dto.deadline);
      updateData.deadline = newDeadline;
      
      const oneHourFromNow = new Date(Date.now() + 60 * 60 * 1000);
      if (newDeadline > oneHourFromNow) {
        updateData.isNotified = false;
      }
    }

    return this.prisma.ticket.update({
      where: { id },
      data: updateData,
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
}
