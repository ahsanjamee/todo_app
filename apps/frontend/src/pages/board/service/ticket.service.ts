import { useAuthAxios } from "@/http/axios.hook";
import { processResponse } from "@/utils/api";
import { useMutation, useQuery } from "@tanstack/react-query";
import { notifications } from '@mantine/notifications';
import { TicketHistoryListResponseDTO } from '../types';

type CreateTicketDTO = {
  title: string;
  description: string;
  categoryId: string;
  deadline: string;
};

type UpdateTicketDTO = {
  title: string;
  description: string;
  categoryId?: string;
  deadline: string;
};

type TicketResponseDTO = {
  id: string;
  title: string;
  description: string | null;
  categoryId: string;
  deadline: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
};


export const ticketService = {
  create: () => {
    const axios = useAuthAxios();

    return useMutation({
      mutationFn: async (data: CreateTicketDTO) => {
        return processResponse(() => axios.post<TicketResponseDTO>('/tickets', data));
      },
      onSuccess: () => {
        notifications.show({ message: 'Ticket created successfully', color: 'green' });
      },
      onError: (error) => {
        notifications.show({ message: error.message, color: 'red' });
      },
    });
  },

  getTicket: (id: string) => {
    const axios = useAuthAxios();

    return useQuery({
      queryKey: ['tickets', id],
      queryFn: async () => {
        return processResponse(() => axios.get<TicketResponseDTO>(`/tickets/${id}`));
      },
      enabled: !!id,
    });
  },

  update: () => {
    const axios = useAuthAxios();

    return useMutation({
      mutationFn: async ({ id, data }: { id: string; data: UpdateTicketDTO }) => {
        return processResponse(() => axios.patch<TicketResponseDTO>(`/tickets/${id}`, data));
      },
      onSuccess: () => {
        notifications.show({ message: 'Ticket updated successfully', color: 'green' });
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
        return processResponse(() => axios.delete<TicketResponseDTO>(`/tickets/${id}`));
      },
      onSuccess: () => {
        notifications.show({ message: 'Ticket deleted successfully', color: 'green' });
      },
      onError: (error) => {
        notifications.show({ message: error.message, color: 'red' });
      },
    });
  },

  getTicketHistory: (id: string) => {
    const axios = useAuthAxios();

    return useQuery({
      queryKey: ['tickets', id, 'history'],
      queryFn: async () => {
        return processResponse(() => axios.get<TicketHistoryListResponseDTO>(`/tickets/${id}/history`));
      },
      enabled: !!id,
      staleTime: 0,
      gcTime: 0,
      
    });
  },
};

