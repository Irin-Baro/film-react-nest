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
import { databaseProvider } from './repository/database.provider';
import { FilmsRepository } from './repository/films.repository';
import { HttpExceptionFilter } from './common/http-exception.filter';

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
  ],
  controllers: [FilmsController, OrderController],
  providers: [
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
    configProvider,
    databaseProvider,
    FilmsRepository,
    FilmsService,
    OrderService,
  ],
})
export class AppModule {}
