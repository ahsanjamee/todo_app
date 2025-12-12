import { TypedBody, TypedParam, TypedRoute } from '@nestia/core';
import { JwtAuthGuard } from 'src/user/guards/jwt-auth.guard';
import { NotificationService } from '../services/notification.service';
import { UserId } from 'src/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Controller, UseGuards } from '@nestjs/common';
import { NotificationResponseDTO } from '../dto/notification.dto';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller({ path: 'notifications' })
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @TypedRoute.Get()
  async getNotifications(@UserId() userId: string): Promise<NotificationResponseDTO> {
    return this.notificationService.getNotifications(userId);
  }

  @TypedRoute.Patch('mark-seen')
  async markAsSeen(@UserId() userId: string, @TypedBody() body: { ids: string[] }): Promise<boolean> {
    return this.notificationService.markAsSeen(userId, body.ids);
  }
}