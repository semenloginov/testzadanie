# NestJS RabbitMQ Telegram Task

## Запуск

1. Скопировать .env.example в .env внутри consumer-service.
2. Указать TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID.
3. Запустить проект:

```bash
docker compose up --build

Проверьте отправку события:

```bash
curl -X POST http://localhost:3000/events \
  -H "Content-Type: application/json" \
  -d '{"type":"test","message":"Проверка RabbitMQ + Telegram"}'
```

RabbitMQ UI:

```text
http://localhost:15672
login: guest
password: guest
```