import { Category, Ticket } from "@prisma/client";

export type CreateCategoryDTO = Pick<Category, 'name'>;

export type UpdateCategoryDTO = Partial<CreateCategoryDTO>;

export type CategoryResponseDTO = Omit<Category, 'userId'>;

export type CategoryWithTickets = Category & {
  tickets: Ticket[];
};

export type CategoriesListResponseDTO = {
  categories: CategoryWithTickets[];
  total: number;
};

export type ReorderCategoryItem = {
  id: string;
  ticketIds: string[];
};

export type ReorderBoardDTO = {
  categories: ReorderCategoryItem[];
};

export type ReorderBoardResponseDTO = {
  categoriesUpdated: number;
  ticketsUpdated: number;
};
