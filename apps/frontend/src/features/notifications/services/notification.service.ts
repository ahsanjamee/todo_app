import { useAuthAxios } from "@/http/axios.hook";
import { processResponse } from "@/utils/api";
import { useMutation, useQuery } from "@tanstack/react-query";

export type Notification = {
    id: string;
    title: string;
    message: string;
    isSeen: boolean;
}

export type NotificationResponseDTO = {
    notifications: Notification[];
    unSeenCount: number;
}

export const notificationService = {
    getNotifications: () => {
        const axios = useAuthAxios();
        return useQuery({
            queryKey: ['notifications'],
            queryFn: async () => processResponse(() => axios.get<NotificationResponseDTO>('/notifications')),
        });
    },
    markAsSeen: () => {
        const axios = useAuthAxios();
        return useMutation({
            mutationFn: async ({ ids }: { ids: string[] }) => processResponse(() => axios.patch<boolean>('/notifications/mark-seen', { ids })),
        });
    },
}