# Майстерня ремонту одягу — веб-система

Курсова робота з дисципліни «Веб-технології та веб-дизайн».
Стек: React + Vite + Tailwind (client), Node.js + Express (server), Supabase (PostgreSQL, Auth, Storage).

## Структура
```
repair-shop/
├── server/              REST API (Express)
│   ├── sql/schema.sql   схема БД + початкові дані
│   ├── src/
│   │   ├── config/      підключення до Supabase
│   │   ├── routes/      визначення маршрутів
│   │   ├── controllers/ обробники запитів
│   │   ├── middleware/  auth (JWT + ролі), validate (zod), upload, errorHandler
│   │   ├── services/    pricing (формула), statusMachine (автомат), orderService
│   │   └── utils/       errors, schemas
│   └── test/            unit-тести (node:test)
└── client/              React-застосунок (Vite + Tailwind)
    └── src/
        ├── components/  перевикористовувані компоненти (ui/, OrderCard, StatusBadge, EstimateForm…)
        ├── pages/       13 сторінок (публічні, кабінет клієнта, панель майстра)
        ├── hooks/       useAsync, useEstimate
        ├── context/     AuthContext (сесія Supabase + роль)
        └── lib/         api (REST-клієнт), supabase, format
```

## Налаштування Supabase
1. Створіть проєкт на supabase.com.
2. SQL Editor → вставте вміст `server/sql/schema.sql` → Run.
3. Authentication → Providers → Email (для швидкого тестування вимкніть «Confirm email»).
4. Project Settings → API: скопіюйте `Project URL` і `service_role` key.
5. Зареєструйте акаунт майстра, потім виконайте SQL з кінця `schema.sql` (update profiles set role = 'master' ...).

## Швидкий запуск (усе разом)
```bash
npm install              # concurrently для режиму розробки
npm run install:all      # завантаження пакетів server + client
npm test                 # unit-тести сервера
npm run dev              # розробка: API :4000 + клієнт :5173 (з автоперезапуском)
npm run build            # збірка клієнта у client/dist
npm start                # production: сервер роздає API і зібраний клієнт на :4000
```
Перед запуском заповніть `server/.env` (service_role) і `client/.env` (anon key) — див. `.env.example`.

## Запуск сервера
```bash
cd server
cp .env.example .env     # вставте ключі Supabase
npm install              # завантаження пакетів
npm test                 # unit-тести
npm start                # запуск (або npm run dev з автоперезапуском)
```
Перевірка: http://localhost:4000/api/health → `{"status":"ok"}`

## Клієнт
```bash
cd client
cp .env.example .env     # VITE_SUPABASE_URL і VITE_SUPABASE_ANON_KEY (Project Settings → API → anon public)
npm install
npm run dev              # http://localhost:5173, запити /api проксуються на :4000
```

| Сторінка | Шлях | Доступ |
|---|---|---|
| Головна, Послуги, Роботи, Правила, Калькулятор | `/`, `/services`, `/works`, `/rules`, `/calculator` | всі |
| Вхід, Реєстрація | `/login`, `/register` | всі |
| Мої заявки, Нова заявка, Деталі заявки | `/orders`, `/orders/new`, `/orders/:id` | авторизований |
| Заявки клієнтів, Каталог послуг | `/master`, `/master/services` | майстер |

## API
| Метод | Шлях | Доступ | Опис |
|---|---|---|---|
| GET | /api/health | всі | перевірка |
| GET | /api/repair-types, /garment-types, /works | всі | довідники |
| POST | /api/calculator | всі | попередня вартість і термін |
| POST/PUT/DELETE | /api/repair-types[/:id] | майстер | керування каталогом |
| GET | /api/me | авторизований | профіль і роль |
| GET/POST | /api/orders | авторизований | список (свої / усі для майстра), створення |
| GET | /api/orders/:id | власник / майстер | деталі: фото, пропозиції, історія |
| PATCH | /api/orders/:id/status | за автоматом статусів | зміна статусу |
| POST | /api/orders/:id/photos | власник / майстер | до 5 фото (multipart, поле `photos`) |
| POST | /api/orders/:id/proposals | майстер | пропозиція зміни ціни/обсягу |
| POST | /api/proposals/:id/respond | клієнт | `{"decision":"accepted"|"rejected"}` |

Усі захищені запити: заголовок `Authorization: Bearer <access_token Supabase>`.
