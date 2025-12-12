import { Module } from '@nestjs/common';
import { PrismaModule } from 'prisma/prisma.module';
import { CategoryModule } from './categories/module/category.module';
import { ConfigModule } from './config/config.module';
import { TicketModule } from './tickets/module/ticket.module';
import { UserModule } from './user/module/user.module';
import { NotificationModule } from './notification/module/notification.module';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ConfigModule,
    PrismaModule,
    UserModule,
    CategoryModule,
    TicketModule,
    NotificationModule,
    ScheduleModule.forRoot(),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}

