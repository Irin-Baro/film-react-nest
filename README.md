# FILM!

Афиша кинотеатра: просмотр фильмов и сеансов, бронирование билетов.

**Сайт проекта:** http://film-irin-baro.nomorepartiessite.ru

## Запуск в Docker

Нужен установленный Docker с Docker Compose.

1. Создайте файл `.env` в корне проекта из примера `.env.example`:

   ```bash
   cp .env.example .env
   ```

   Значения `DATABASE_PASSWORD` и `POSTGRES_PASSWORD` должны совпадать.

2. Соберите и запустите контейнеры:

   ```bash
   docker compose up -d --build
   ```

3. Откройте pgAdmin по адресу http://localhost:8080. Логин и пароль - `PGADMIN_DEFAULT_EMAIL` и `PGADMIN_DEFAULT_PASSWORD` из `.env`. Добавьте сервер: хост `database`, порт `5432`, база, пользователь и пароль - `POSTGRES_DB`, `POSTGRES_USER` и `POSTGRES_PASSWORD` из `.env`.

4. Выполните в базе `prac` SQL-файлы из папки `backend/test` по порядку: `prac.init.sql` (без команды `create database`, база уже создана), `prac.films.sql`, `prac.shedules.sql`.

Приложение откроется по адресу http://localhost.

## Запуск бэкенда без Docker

Нужны Node.js 22 и запущенный PostgreSQL с базой `prac`, заполненной SQL-файлами из `backend/test`.

```bash
cd backend
npm ci
cp .env.example .env
npm run start:debug
```

В `.env` укажите:

* `DATABASE_DRIVER` - тип СУБД, `postgres`
* `DATABASE_URL` - адрес базы, например `postgres://localhost:5432/prac`
* `DATABASE_USERNAME` и `DATABASE_PASSWORD` - пользователь и пароль базы
* `PORT` - порт бэкенда
* `LOGGER` - формат логов: `dev`, `json` или `tskv`

## Тесты и линтер

```bash
cd backend
npm test
npm run lint
```
