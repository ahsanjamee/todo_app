import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from 'prisma/prisma.module';
import { CategoryModule } from './categories/module/category.module';
import { ConfigModule } from './config/config.module';
import { TicketModule } from './tickets/module/ticket.module';
import { JwtAuthGuard } from './user/guards/jwt-auth.guard';
import { UserModule } from './user/module/user.module';

@Module({
  imports: [
    ConfigModule,
    PrismaModule,
    UserModule,
    CategoryModule,
    TicketModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}

