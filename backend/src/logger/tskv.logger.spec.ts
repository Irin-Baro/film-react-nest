import { TskvLogger } from './tskv.logger';

describe('TskvLogger', () => {
  let logger: TskvLogger;

  beforeEach(() => {
    logger = new TskvLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('formatMessage', () => {
    it('разделяет поля табуляцией, а ключ и значение знаком равенства', () => {
      const result = logger.formatMessage('log', 'Сервер запущен', 'App', 3000);

      expect(result).toBe(
        'level=log\tmessage=Сервер запущен\toptionalParams=App 3000',
      );
    });

    it('оставляет значение пустым, если параметров нет', () => {
      const result = logger.formatMessage('warn', 'Мало мест');

      expect(result).toBe('level=warn\tmessage=Мало мест\toptionalParams=');
    });

    it('записывает объект строкой JSON', () => {
      const result = logger.formatMessage('debug', { row: 1, seat: 2 });

      expect(result).toBe(
        'level=debug\tmessage={"row":1,"seat":2}\toptionalParams=',
      );
    });

    it('экранирует табуляцию, переводы строк и обратную косую черту', () => {
      const result = logger.formatMessage('log', 'a\tb\nc\rd\\e');

      expect(result).toBe(
        'level=log\tmessage=a\\tb\\nc\\rd\\\\e\toptionalParams=',
      );
    });

    it('записывает ошибку вместе со стеком одной строкой', () => {
      const result = logger.formatMessage('error', new Error('Нет данных'));

      expect(result).toContain('message=Error: Нет данных\\n');
      expect(result).not.toContain('\n');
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
      'метод %s пишет одну TSKV-запись через console.%s',
      (level, consoleMethod) => {
        const spy = jest.spyOn(console, consoleMethod).mockImplementation();

        logger[level]('Сообщение', 'Контекст');

        expect(spy).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith(
          `level=${level}\tmessage=Сообщение\toptionalParams=Контекст`,
        );
      },
    );
  });
});
