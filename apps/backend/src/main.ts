import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from './config/config.service';
import { NestExpressApplication } from '@nestjs/platform-express';
import { NestiaSwaggerComposer } from '@nestia/sdk';

const setupSwagger = async (app: NestExpressApplication, _config: ConfigService) => {
  const document = await NestiaSwaggerComposer.document(app, {
    openapi: '3.0',
    info: {
      title: 'Todo App',
      description: 'Todo App API',
      version: '0.1.0',
    },
    servers: [
      {
        url: 'http://127.0.0.1:3000',
        description: 'Todo App API',
      },
    ],
    security: {
      bearer: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    decompose: true,
  });

  SwaggerModule.setup('api', app, document as any, {
    swaggerOptions: {
      persistAuthorization: true,
      syntaxHighlight: {
        activate: true,
        theme: 'obsidian',
      },
      docExpansion: 'none',
      displayRequestDuration: true,
      defaultModelExpandDepth: 8,
      defaultModelsExpandDepth: 8,
    },
    customSiteTitle: 'Todo App swagger doc',
  });
};

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors();

  const configService = app.get<ConfigService>(ConfigService);
  const port = configService.values.port ?? 3000;

  await setupSwagger(app, configService);

  await app.listen(port, '127.0.0.1');

  const url = await app.getUrl();

  console.log(`Swagger documentation available at ${url}/api`);
  console.log(`Backend running on ${url}`);
}
bootstrap();

