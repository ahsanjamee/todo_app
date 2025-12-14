import { Injectable } from "@nestjs/common";
import { PrismaService } from "prisma/prisma.service";
import { NotificationService } from "./notification.service";
import { Cron, CronExpression } from "@nestjs/schedule";

@Injectable()
export class CronService {
    constructor(
        private readonly notificationService: NotificationService,
        private readonly prisma: PrismaService,
    ) {}

    @Cron(CronExpression.EVERY_MINUTE)
    //send notification if 1 hour left to deadline
    async checkDeadline() {
        const currentTime = new Date();
        const oneHourLater = new Date(currentTime.getTime() +  60 * 60 * 1000);

        const tickets = await this.prisma.ticket.findMany({
            where: {
                deadline: {
                    gte: currentTime,
                    lte: oneHourLater
                },
                isNotified: false,
            }
        });

        for (const ticket of tickets) {
           

            await this.notificationService.createNotification(ticket.userId, 'Reminder', `Your ticket ${ticket.title} is due in 1 hour`);

            await this.prisma.ticket.update({
                where: { id: ticket.id },
                data: { isNotified: true },
            });
        }

        const users = await this.prisma.user.findMany({
            select: {
                id: true,
                _count: {
                    select: {
                        notifications: {
                            where: {
                                isSeen: false,
                            },
                        },
                    },
                },
            },
        });

        for (const user of users) {
            const unSeenCount = user._count.notifications;
            // console.log(`User ${user.id} has ${unSeenCount} unseen notifications`);
            await this.notificationService.sendUnseenNotificationCountToUser(user.id, unSeenCount);
        }

        console.log(`${tickets.length} notifications sent`);
    }
}