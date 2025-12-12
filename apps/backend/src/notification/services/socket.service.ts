import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '../../config/config.service';
import { PrismaService } from 'prisma/prisma.service';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Notification } from '@prisma/client';

interface AuthSocket extends Socket {
  userId?: string;
}

@Injectable()
@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },

})
export class SocketService
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  private readonly connectedUsers = new Map<string, string>(); 

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  afterInit() {
    console.log('WebSocket Server initialized');
  }

  async handleConnection(client: AuthSocket) {
    try {
      const token =
        client.handshake.auth?.token 

      if (!token) {
        console.warn(`No token`);
        client.disconnect();
        return;
      }

      // Verify token
      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.values.auth.jwtSecret,
      });

      const userId = payload.id;

      client.userId = userId;

      this.connectedUsers.set(userId, client.id);

      console.log(`User ${userId} connected with socket ${client.id}`);
    } catch (error) {
      console.error((error as Error).message);
      client.disconnect();
    }
  }

  async handleDisconnect(client: AuthSocket) {
    if (client.userId) {
      this.connectedUsers.delete(client.userId);
      console.log(`User ${client.userId} disconnected socket ${client.id}`);
    }
  }

  sendNotificationToUser(userId: string, notification: Notification) {
    const socketId = this.connectedUsers.get(userId);
    if (!socketId) {
      console.log(`User ${userId} is not connected`);
      return;
    }
    this.server.to(socketId).emit('notification', notification);
  }

  @Cron(CronExpression.EVERY_30_MINUTES)
  async sendPeriodicNotifications() {
    console.log('Running periodic notification job...');

    try {
      // Get all users
      const users = await this.prisma.user.findMany({
        select: { id: true },
      });

      for (const user of users) {
        // Create a periodic notification (you can customize this)
        const notification = await this.prisma.notification.create({
          data: {
            userId: user.id,
            title: 'Periodic Update',
            message: 'This is a periodic notification to keep you updated.',
            isSeen: false,
          },
        });

        // Send via WebSocket if user is connected
        if (this.connectedUsers.has(user.id)) {
          this.sendNotificationToUser(user.id, notification);
          console.log(`Periodic notification sent to user ${user.id}`);
        } else {
          console.log(`User ${user.id} is not connected, notification saved for later`);
        }
      }

      console.log('Periodic notification job completed');
    } catch (error) {
      console.error(`Error in periodic notification job: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

