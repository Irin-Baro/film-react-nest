import { LoggerService } from '@nestjs/common';

import { AppConfig, CONFIG, LoggerType } from '../app.config.provider';
import { DevLogger } from './dev.logger';
import { JsonLogger } from './json.logger';
import { TskvLogger } from './tskv.logger';

export const LOGGER = 'LOGGER';

const loggers: Record<LoggerType, new () => LoggerService> = {
  dev: DevLogger,
  json: JsonLogger,
  tskv: TskvLogger,
};

export const loggerProvider = {
  provide: LOGGER,
  inject: [CONFIG],
  useFactory: (config: AppConfig): LoggerService =>
    new loggers[config.logger](),
};
