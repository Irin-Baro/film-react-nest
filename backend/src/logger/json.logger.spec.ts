import { JsonLogger } from './json.logger';

describe('JsonLogger', () => {
  let logger: JsonLogger;

  beforeEach(() => {
    logger = new JsonLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('formatMessage', () => {
    it('возвращает JSON с уровнем, сообщением и параметрами', () => {
      const result = logger.formatMessage('log', 'Сервер запущен', 'App', 3000);

      expect(JSON.parse(result)).toEqual({
        level: 'log',
        message: 'Сервер запущен',
        optionalParams: ['App', 3000],
      });
    });

    it('возвращает пустой список, если параметров нет', () => {
      const result = logger.formatMessage('warn', 'Мало мест');

      expect(result).toBe(
        '{"level":"warn","message":"Мало мест","optionalParams":[]}',
      );
    });

    it('сохраняет структуру сообщения-объекта', () => {
      const message = { film: 'Архитекторы', seats: ['1:2', '1:3'] };

      const result = logger.formatMessage('debug', message);

      expect(JSON.parse(result).message).toEqual(message);
    });

    it('записывает многострочный текст одной строкой', () => {
      const result = logger.formatMessage('log', 'первая\nвторая');

      expect(result).not.toContain('\n');
      expect(JSON.parse(result).message).toBe('первая\nвторая');
    });

    it('сохраняет имя, текст и стек ошибки', () => {
      const error = new TypeError('Нет данных');

      const result = logger.formatMessage('error', error);

      expect(JSON.parse(result).message).toEqual({
        name: 'TypeError',
        message: 'Нет данных',
        stack: error.stack,
      });
    });
  });

  describe('вывод в консоль', () => {
    it.each([
      ['log', 'log'],
      ['error', 'error'],
      ['warn', 'warn'],
      ['debug', 'debug'],
      ['verbose', 'log'],
      ['fatal', 'error'],
    ] as const)(
      'метод %s пишет одну JSON-запись через console.%s',
      (level, consoleMethod) => {
        const spy = jest.spyOn(console, consoleMethod).mockImplementation();

        logger[level]('Сообщение', 'Контекст');

        expect(spy).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith(
          `{"level":"${level}","message":"Сообщение","optionalParams":["Контекст"]}`,
        );
      },
    );
  });
});
