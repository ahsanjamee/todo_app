import { PrismaService } from "prisma/prisma.service";
import { SocketService } from "./socket.service";
import { BadRequestException, Injectable } from "@nestjs/common";
import { Notification } from "@prisma/client";

@Injectable()
export class NotificationService {
    constructor(
        private readonly socketService: SocketService,
        private readonly prisma: PrismaService,
    ) {}

    async createNotification(userId: string, title: string, message: string): Promise<Notification> {
        const notification = await this.prisma.notification.create({
            data: {
                userId,
                title,
                message,
            },
        });

        this.socketService.sendNotificationToUser(userId, notification);

        return notification;
    }

    async sendUnseenNotificationCountToUser(userId: string, count: number) {
        this.socketService.sendUnseenNotificationCountToUser(userId, count);
    }

    async markAsSeen(userId: string, ids: string[]): Promise<boolean> {
        await this.prisma.notification.updateMany({
            where: { userId, id: { in: ids } },
            data: { isSeen: true },
        });
        return true;
    }

    async getNotifications(userId: string): Promise<{ notifications: Notification[], unSeenCount: number }> {
        const [notifications, unSeenCount] = await Promise.all([
            this.prisma.notification.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.notification.count({
                where: { userId, isSeen: false },
            }),
        ]);
        return { notifications, unSeenCount };
    }
}