import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from './config/config.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS for frontend
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  });

  const configService = app.get(ConfigService);
  const port = configService.values.port ?? 3000;

  const config = new DocumentBuilder()
    .setTitle('Todo App API')
    .setDescription('Todo App API')
    .setVersion('1.0')
    .build();

  const doc = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, doc);

  await app.listen(port, '127.0.0.1');

  const url = await app.getUrl();

  console.log(`Swagger documentation available at ${url}/api`);
  console.log(`Backend running on ${url}`);
}
bootstrap();

