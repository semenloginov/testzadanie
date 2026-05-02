# NestJS RabbitMQ Telegram Task

Для запуска проекта необходимо сначала склонировать репозиторий командой `git clone https://github.com/semenloginov/testzadanie.git`.

После этого нужно перейти в папку проекта командой `cd testzadanie`.

Далее необходимо создать файл переменных окружения для `consumer-service` на основе примера командой `cp consumer-service/.env.example consumer-service/.env`.

После этого нужно открыть файл `consumer-service/.env` и указать в нём данные Telegram-бота: `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID`.

Остальные переменные можно оставить такими же, как в `.env.example`.

После настройки переменных окружения проект запускается через Docker Compose командой `docker compose up --build`.

После успешного запуска будут доступны сервисы: `producer-service` на `http://localhost:3000`, `consumer-service` на `http://localhost:3001`, а также RabbitMQ Management на `http://localhost:15672`.

Для входа в RabbitMQ Management используются логин `guest` и пароль `guest`.

Для проверки работы проекта нужно отправить тестовый POST-запрос на `producer-service` командой `curl -X POST http://localhost:3000/events -H "Content-Type: application/json" -d '{"type":"test","message":"RabbitMQ Telegram test"}'`.

Ожидаемый ответ — `true`.

После этого `producer-service` принимает HTTP-запрос, отправляет событие в RabbitMQ, `consumer-service` получает сообщение из очереди и отправляет уведомление в Telegram.

Для остановки проекта используется команда `docker compose down`.

Проект реализует цепочку: HTTP request → Producer service → RabbitMQ → Consumer service → Telegram notification.
