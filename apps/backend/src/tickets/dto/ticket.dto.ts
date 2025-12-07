import { Ticket, TicketHistory } from "@prisma/client";

export type CreateTicketDTO = Pick<Ticket, 'title' | 'description' | 'categoryId'> & { order?: number };

export type UpdateTicketDTO = Partial<CreateTicketDTO> ;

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

export type ReorderTicketItem = {
  id: string;
  categoryId: string;
  order: number;
};

export type ReorderTicketsDTO = {
  updates: ReorderTicketItem[];
};

export type ReorderTicketsResponseDTO = {
  updated: number;
};
