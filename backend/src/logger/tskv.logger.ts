import { Injectable, LogLevel } from '@nestjs/common';

import { LineLogger } from './line.logger';

@Injectable()
export class TskvLogger extends LineLogger {
  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ): string {
    const fields = {
      level,
      message: toText(message),
      optionalParams: optionalParams.map(toText).join(' '),
    };

    return Object.entries(fields)
      .map(([key, value]) => `${key}=${escapeValue(value)}`)
      .join('\t');
  }
}

function toText(value: unknown): string {
  if (value instanceof Error) {
    return value.stack ?? value.message;
  }
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
}

function escapeValue(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\t/g, '\\t')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r');
}
