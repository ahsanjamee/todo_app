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

const NOTIFICATION_EVENT = 'NOTIFICATION';
const UNSEEN_COUNT_EVENT = 'UNSEEN_COUNT';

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
    }
  }

  sendNotificationToUser(userId: string, notification: Notification) {
    const socketId = this.connectedUsers.get(userId);
    if (!socketId) {
      return;
    }
    this.server.to(socketId).emit(NOTIFICATION_EVENT, notification);
  }

  sendUnseenNotificationCountToUser(userId: string, count: number) {
    const socketId = this.connectedUsers.get(userId);
    if (!socketId) {
      return;
    }
    this.server.to(socketId).emit(UNSEEN_COUNT_EVENT, count);
  }
}

