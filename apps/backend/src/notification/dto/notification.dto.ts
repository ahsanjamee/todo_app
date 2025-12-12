import { Notification } from "@prisma/client";

export type NotificationResponseDTO = {
  notifications: Omit<Notification, 'userId'>[];
  unSeenCount: number;
};