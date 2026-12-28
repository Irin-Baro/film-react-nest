import { LoggerService } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import 'dotenv/config';

import { AppConfig, CONFIG } from './app.config.provider';
import { LOGGER } from './logger/logger.provider';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });
  app.useLogger(app.get<LoggerService>(LOGGER));
  app.setGlobalPrefix('api/afisha');
  app.enableCors();
  const config = app.get<AppConfig>(CONFIG);
  await app.listen(config.port);
}
bootstrap();
