import { TypedBody, TypedParam, TypedQuery, TypedRoute } from '@nestia/core';
import { Controller, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { TicketService } from "../services/ticket.service";
import { 
  CreateTicketDTO, 
  UpdateTicketDTO, 
  TicketResponseDTO, 
  TicketsListResponseDTO,
  TicketHistoryListResponseDTO,
  ReorderTicketsDTO,
  ReorderTicketsResponseDTO
} from "../dto/ticket.dto";
import { JwtAuthGuard } from "src/user/guards/jwt-auth.guard";
import { UserId } from "src/common";

@ApiTags('Tickets')
@ApiBearerAuth()
@Controller({ path: 'tickets' })
@UseGuards(JwtAuthGuard)
export class TicketController {
  constructor(private readonly ticketService: TicketService) {}

  @TypedRoute.Post()
  async create(
    @UserId() userId: string,
    @TypedBody() body: CreateTicketDTO
  ): Promise<TicketResponseDTO> {
    return this.ticketService.create(userId, body);
  }

  @TypedRoute.Get()
  async getTickets(
    @UserId() userId: string,
    @TypedQuery() query: { categoryId?: string }
  ): Promise<TicketsListResponseDTO> {
    return this.ticketService.getTickets(userId, query.categoryId);
  }

  @TypedRoute.Patch('reorder')
  async reorderTickets(
    @UserId() userId: string,
    @TypedBody() body: ReorderTicketsDTO
  ): Promise<ReorderTicketsResponseDTO> {
    return this.ticketService.reorderTickets(userId, body);
  }

  @TypedRoute.Get(':id')
  async getTicket(
    @UserId() userId: string,
    @TypedParam('id') id: string
  ): Promise<TicketResponseDTO> {
    return this.ticketService.getTicket(userId, id);
  }

  @TypedRoute.Patch(':id')
  async update(
    @UserId() userId: string,
    @TypedParam('id') id: string,
    @TypedBody() body: UpdateTicketDTO
  ): Promise<TicketResponseDTO> {
    return this.ticketService.updateTicket(userId, id, body);
  }

  @TypedRoute.Delete(':id')
  async delete(
    @UserId() userId: string,
    @TypedParam('id') id: string
  ): Promise<TicketResponseDTO> {
    return this.ticketService.deleteTicket(userId, id);
  }

  @TypedRoute.Get(':id/history')
  async getTicketHistory(
    @UserId() userId: string,
    @TypedParam('id') id: string
  ): Promise<TicketHistoryListResponseDTO> {
    return this.ticketService.getTicketHistory(userId, id);
  }
}
