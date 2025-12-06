import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { ConfigService } from '../src/config/config.service';

@Global()
@Module({
	providers: [
		{
			provide: PrismaService,
			useFactory: (config: ConfigService) => {
				return new PrismaService({
					datasourceUrl: config.values.mongoURL,
					errorFormat: 'pretty',
				});
			},
			inject: [ConfigService],
		},
	],
	exports: [PrismaService],
})
export class PrismaModule {}
