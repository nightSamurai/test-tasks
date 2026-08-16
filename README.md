# Репозиторий для тестовых заданий

### Стек: React / NextJs / Node / NestJs

## Запуск фронта
Открыть терминал и выполнить:

    cd frontend
    echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env
    npm install
    npm run build
    npm run start

- Открыть проект [перейти](http://localhost:3000)
- Выбрать тестовое

## Запуск бека

Открыть терминал и выполнить:

Подготовка

    docker-compose up -d
    cd backend
    echo .env.example > .env
    npm install
    npx prisma generate
    npx prisma migrate deploy
    
Запуск HTTP сервера
    
    npm run start

Запуск воркера (сервер и воркер должны работать вместе)

    npm run start:worker
