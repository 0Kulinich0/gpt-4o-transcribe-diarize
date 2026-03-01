# Мій блог

Персональний блог із підтримкою категорій, аудіо-версій постів, вбудованих YouTube-відео та аналітикою.

## Стек

- **Next.js 16** (App Router) + TypeScript
- **PostgreSQL** + Prisma ORM
- **NextAuth.js** (email/password авторизація)
- **Tiptap** (редактор постів з YouTube embed)
- **Recharts** (графіки аналітики)
- **Tailwind CSS**
- **Vercel** (хостинг) + **Neon** (PostgreSQL) + **Vercel Blob** (аудіо/зображення)

## Локальний запуск

### 1. Залежності

```bash
npm install
```

### 2. Конфігурація `.env.local`

```env
DATABASE_URL="postgresql://user:password@host:5432/blog_db"
NEXTAUTH_SECRET="your-random-secret-here"
NEXTAUTH_URL="http://localhost:3000"
BLOB_READ_WRITE_TOKEN=""        # опціонально, для Vercel Blob
UMAMI_WEBSITE_ID=""             # опціонально, для Umami аналітики
```

### 3. База даних

```bash
npm run db:migrate    # створити таблиці
npm run db:seed       # створити акаунт автора та тестові категорії
```

**Акаунт автора за замовчуванням:**
- Email: `admin@blog.local`
- Пароль: `admin123`

> Зміни пароль після першого входу через Prisma Studio або напряму в БД.

### 4. Запуск

```bash
npm run dev
```

Відкрий [http://localhost:3000](http://localhost:3000)

## Деплой на Vercel

1. Підключи репозиторій до [Vercel](https://vercel.com)
2. Створи **Neon PostgreSQL** базу: Vercel Storage → Neon → підключи до проєкту
3. Для аудіо/зображень: Vercel Storage → Blob → додай `BLOB_READ_WRITE_TOKEN`
4. Для зовнішньої аналітики: зареєструйся на [Umami Cloud](https://umami.is) → додай `UMAMI_WEBSITE_ID`

### Env variables у Vercel Dashboard:
```
DATABASE_URL
NEXTAUTH_SECRET
NEXTAUTH_URL=https://your-domain.vercel.app
BLOB_READ_WRITE_TOKEN
UMAMI_WEBSITE_ID
```

## Структура проєкту

```
app/
├── (public)/                # Публічний блог
│   ├── layout.tsx           # Хедер + категорії + футер
│   ├── page.tsx             # Головна — список постів
│   ├── [category]/
│   │   ├── page.tsx         # Пости за категорією
│   │   └── [slug]/
│   │       └── page.tsx     # Повний пост з аудіо
├── admin/                   # Панель автора (захищено JWT)
│   ├── page.tsx             # Дашборд
│   ├── posts/               # Список, створення, редагування
│   ├── categories/          # Управління категоріями
│   └── analytics/           # Аналітичний дашборд
├── auth/login/              # Авторизація
└── api/                     # REST API
    ├── posts/[id]/
    ├── categories/
    ├── upload/
    └── analytics/stats/

components/
├── blog/           # AudioPlayer, PostContent, CategoryBadge
├── editor/         # TiptapEditor, AudioUpload
└── analytics/      # PageViewTracker, AnalyticsDashboard
```

## Функціональність

### Публічний режим (`/`)
- Список постів з фільтрацією за категоріями
- Сторінка поста з HTML5 аудіо-плеєром
- Вбудовані YouTube відео в контент (Tiptap Extension)
- Автоматичне відстеження переглядів та подій

### Режим автора (`/admin`)
- Tiptap редактор з підтримкою: форматування, YouTube embed, завантаження аудіо
- Управління категоріями (CRUD)
- Публікація / збереження чернетки

### Аналітика (`/admin/analytics`)
- Графік переглядів по днях (7/14/30/90 днів)
- Топ джерел трафіку (referrers)
- Топ постів за переглядами
- Статистика аудіо-програвань та кліків

## Команди

```bash
npm run dev          # локальний запуск
npm run build        # production build
npm run db:migrate   # застосувати міграції Prisma
npm run db:seed      # seed: акаунт автора + категорії
npm run db:studio    # Prisma Studio (GUI для БД)
```
