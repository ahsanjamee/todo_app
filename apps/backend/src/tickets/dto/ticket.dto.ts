import { Ticket, TicketHistory } from "@prisma/client";

export type CreateTicketDTO = Pick<Ticket, 'title' | 'description' | 'categoryId' | 'deadline'>;

export type UpdateTicketDTO = Partial<CreateTicketDTO>;

export type TicketResponseDTO = Ticket;

export type TicketsListResponseDTO = {
  tickets: Ticket[];
  total: number;
};

export type TicketHistoryResponseDTO = TicketHistory;

export type TicketHistoryListResponseDTO = {
  history: TicketHistory[];
  total: number;
};
