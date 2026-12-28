import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { ServeStaticModule } from '@nestjs/serve-static';
import * as path from 'node:path';

import { configProvider } from './app.config.provider';
import { FilmsController } from './films/films.controller';
import { FilmsService } from './films/films.service';
import { OrderController } from './order/order.controller';
import { OrderService } from './order/order.service';
import { AppRepositoryModule } from './repository/app.repository.module';
import { HttpExceptionFilter } from './common/http-exception.filter';
import { loggerProvider } from './logger/logger.provider';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
    }),
    ServeStaticModule.forRoot({
      rootPath: path.join(__dirname, '..', 'public'),
      exclude: ['/(.*)'],
    }),
    AppRepositoryModule,
  ],
  controllers: [FilmsController, OrderController],
  providers: [
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
    configProvider,
    loggerProvider,
    FilmsService,
    OrderService,
  ],
})
export class AppModule {}
