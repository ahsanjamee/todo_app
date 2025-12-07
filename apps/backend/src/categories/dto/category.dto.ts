import { Category, Ticket } from "@prisma/client";

export type CreateCategoryDTO = Pick<Category, 'name'> & { order?: number };

export type UpdateCategoryDTO = Partial<CreateCategoryDTO>;

export type CategoryResponseDTO = Omit<Category, 'userId'>;

export type CategoryWithTickets = Category & {
  tickets: Ticket[];
};

export type CategoriesListResponseDTO = {
  categories: CategoryWithTickets[];
  total: number;
};
