import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  AppConfig,
  AppConfigDatabase,
  CONFIG,
  configProvider,
} from '../app.config.provider';
import { Film } from '../films/entities/film.entity';
import { Schedule } from '../films/entities/schedule.entity';
import { FilmsRepository } from './films.repository';
import { FilmsTypeOrmRepository } from './films.typeorm.repository';

function getConnectionUrl(database: AppConfigDatabase): string {
  const url = new URL(database.url);
  url.username = database.username;
  url.password = database.password;
  return url.toString();
}

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      extraProviders: [configProvider],
      inject: [CONFIG],
      useFactory: ({ database }: AppConfig) => ({
        type: database.driver,
        url: getConnectionUrl(database),
        entities: [Film, Schedule],
        synchronize: false,
      }),
    }),
    TypeOrmModule.forFeature([Film, Schedule]),
  ],
  providers: [{ provide: FilmsRepository, useClass: FilmsTypeOrmRepository }],
  exports: [FilmsRepository],
})
export class AppRepositoryModule {}
