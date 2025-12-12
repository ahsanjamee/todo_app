import { Module } from '@nestjs/common';
import { SocketService } from '../services/socket.service';
import { NotificationService } from '../services/notification.service';
import { CronService } from '../services/cron.service';
import { NotificationController } from '../controllers/notification.controller';
import { JwtService } from '@nestjs/jwt';

@Module({
  controllers: [NotificationController],
  providers: [JwtService, SocketService, NotificationService, CronService],
  exports: [SocketService],
})
export class NotificationModule {}