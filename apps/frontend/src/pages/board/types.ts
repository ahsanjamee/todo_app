import { z } from 'zod';

export const categorySchema = () =>
  z.object({
    name: z.string().trim().min(1, { message: 'Category name is required' }),
  });

export type CategoryFormType = z.infer<ReturnType<typeof categorySchema>>;

export const ticketSchema = () =>
  z.object({
    title: z.string().trim().min(1, { message: 'Title is required' }),
    description: z.string().trim().min(1, { message: 'Description is required' }),
    deadline: z
      .string()
      .optional()
      .refine((val) => val && val.trim().length > 0, { message: 'Deadline is required' }),
  });

export type TicketFormType = z.infer<ReturnType<typeof ticketSchema>>;

export type Ticket = {
  id: string;
  title: string;
  description: string | null;
  categoryId: string;
  deadline: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export type HistoryChangeType = 'TITLE' | 'DESCRIPTION' | 'DEADLINE' | 'CATEGORY' | 'CREATED';

export type TicketHistory = {
  id: string;
  createdAt: string;
  updatedAt: string;
  ticketId: string;
  changeType: HistoryChangeType;
  field: string | null;
  oldValue: string | null;
  newValue: string | null;
};

export type Category = {
  id: string;
  name: string;
  order: number;
  tickets: Ticket[];
  createdAt: string;
  updatedAt: string;
};

export type TicketHistoryListResponseDTO = {
  history: TicketHistory[];
  total: number;
};

// dnd Types

export type DragItemType = 'category' | 'ticket';

export type DragItem = {
  type: DragItemType;
  id: string;
  categoryId?: string;
};

export type DropPosition = 'before' | 'after';

export type UseBoardProps = {
  categories: Category[];
  onReorder: (categories: Category[]) => void;
};