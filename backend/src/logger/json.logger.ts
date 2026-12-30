import { Injectable, LogLevel } from '@nestjs/common';

import { LineLogger } from './line.logger';

@Injectable()
export class JsonLogger extends LineLogger {
  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ): string {
    return JSON.stringify({ level, message, optionalParams }, serializeError);
  }
}

function serializeError(_key: string, value: unknown): unknown {
  return value instanceof Error
    ? { name: value.name, message: value.message, stack: value.stack }
    : value;
}
