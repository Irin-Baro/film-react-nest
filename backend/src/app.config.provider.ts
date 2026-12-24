import { ConfigService } from '@nestjs/config';

export const CONFIG = 'CONFIG';

export const configProvider = {
  provide: CONFIG,
  inject: [ConfigService],
  useFactory: (configService: ConfigService): AppConfig => ({
    port: Number(configService.get<string>('PORT', '3000')),
    database: {
      driver: getDatabaseDriver(configService),
      url: configService.getOrThrow<string>('DATABASE_URL'),
      username: configService.getOrThrow<string>('DATABASE_USERNAME'),
      password: configService.getOrThrow<string>('DATABASE_PASSWORD'),
    },
  }),
};

function getDatabaseDriver(configService: ConfigService): 'postgres' {
  const driver = configService.getOrThrow<string>('DATABASE_DRIVER');
  if (driver !== 'postgres') {
    throw new Error(`Драйвер СУБД ${driver} не поддерживается`);
  }
  return driver;
}

export interface AppConfig {
  port: number;
  database: AppConfigDatabase;
}

export interface AppConfigDatabase {
  driver: 'postgres';
  url: string;
  username: string;
  password: string;
}
