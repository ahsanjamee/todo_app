import { Ticket, TicketHistory } from "@prisma/client";
import { tags } from 'typia';

export type CreateTicketDTO = Pick<Ticket, 'title' | 'description' | 'categoryId'> & { deadline: string & tags.Format<'date-time'> };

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
