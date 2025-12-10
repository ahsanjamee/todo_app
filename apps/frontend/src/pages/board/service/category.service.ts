import { useAuthAxios } from "@/http/axios.hook";
import { processResponse } from "@/utils/api";
import { notifications } from '@mantine/notifications';
import { useMutation, useQuery } from "@tanstack/react-query";
import { Ticket } from "../types";

type CreateCategoryDTO = {
  name: string;
};

type UpdateCategoryDTO = Partial<CreateCategoryDTO>;

type CategoryResponseDTO = {
  id: string;
  name: string;
  order: number;
  createdAt: string;
  updatedAt: string;
};

type CategoryWithTickets = CategoryResponseDTO & {
  tickets: Ticket[];
};

type CategoriesListResponseDTO = {
  categories: CategoryWithTickets[];
  total: number;
};

type ReorderCategoryItem = {
  id: string;
  ticketIds: string[];
};

type ReorderBoardDTO = {
  categories: ReorderCategoryItem[];
};

type ReorderBoardResponseDTO = {
  categoriesUpdated: number;
  ticketsUpdated: number;
};

export const categoryService = {
  create: () => {
    const axios = useAuthAxios();

    return useMutation({
      mutationFn: async (data: CreateCategoryDTO) => {
        return processResponse(() => axios.post<CategoryResponseDTO>('/categories', data));
      },
      onSuccess: () => {
        notifications.show({ message: 'Category created successfully', color: 'green' });
      },
      onError: (error) => {
        notifications.show({ message: error.message, color: 'red' });
      },
    });
  },

  getCategories: () => {
    const axios = useAuthAxios();

    return useQuery({
      queryKey: ['categories'],
      queryFn: async () => {
        return processResponse(() => axios.get<CategoriesListResponseDTO>('/categories'));
      },
    });
  },

  reorderBoard: () => {
    const axios = useAuthAxios();

    return useMutation({
      mutationFn: async (data: ReorderBoardDTO) => {
        return processResponse(() => axios.patch<ReorderBoardResponseDTO>('/categories/reorder/board', data));
      },
      onSuccess: () => {
        notifications.show({ message: 'Board reordered successfully', color: 'green' });
      },
      onError: (error) => {
        notifications.show({ message: error.message, color: 'red' });
      },
    });
  },

  update: () => {
    const axios = useAuthAxios();

    return useMutation({
      mutationFn: async ({ id, data }: { id: string; data: UpdateCategoryDTO }) => {
        return processResponse(() => axios.patch<CategoryResponseDTO>(`/categories/${id}`, data));
      },
      onSuccess: () => {
        notifications.show({ message: 'Category updated successfully', color: 'green' });
      },
      onError: (error) => {
        notifications.show({ message: error.message, color: 'red' });
      },
    });
  },

  delete: () => {
    const axios = useAuthAxios();

    return useMutation({
      mutationFn: async (id: string) => {
        return processResponse(() => axios.delete<CategoryResponseDTO>(`/categories/${id}`));
      },
      onSuccess: () => {
        notifications.show({ message: 'Category deleted successfully', color: 'green' });
      },
      onError: (error) => {
        notifications.show({ message: error.message, color: 'red' });
      },
    });
  },
};

