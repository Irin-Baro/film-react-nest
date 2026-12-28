import { ConfigService } from '@nestjs/config';

export const CONFIG = 'CONFIG';

const loggerTypes = ['dev', 'json', 'tskv'] as const;

export type LoggerType = (typeof loggerTypes)[number];

export const configProvider = {
  provide: CONFIG,
  inject: [ConfigService],
  useFactory: (configService: ConfigService): AppConfig => ({
    port: Number(configService.get<string>('PORT', '3000')),
    logger: getLoggerType(configService),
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

function getLoggerType(configService: ConfigService): LoggerType {
  const value = configService.get<string>('LOGGER', 'dev');
  const loggerType = loggerTypes.find((type) => type === value);
  if (!loggerType) {
    throw new Error(`Логгер ${value} не поддерживается`);
  }
  return loggerType;
}

export interface AppConfig {
  port: number;
  logger: LoggerType;
  database: AppConfigDatabase;
}

export interface AppConfigDatabase {
  driver: 'postgres';
  url: string;
  username: string;
  password: string;
}
