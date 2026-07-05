# Notes App

A full-stack notes application built with **Next.js 16** (React 19) on the frontend and **Laravel 12** on the backend, using SQLite for storage.

## Features

- User registration and login
- Create, edit, delete notes with rich content
- Pin notes for quick sidebar access
- Color-code notes with a color picker
- Share notes with other users
- Tag system for organizing notes
- Filter notes by tag via sidebar
- Search notes by title or body
- Comments on notes
- Responsive UI with Tailwind CSS v4

## Tech Stack

**Frontend:** Next.js 16, React 19, TypeScript 5, Tailwind CSS v4, Geist font

**Backend:** Laravel 12, PHP 8.2+, SQLite

## Project Structure

```
notes-app/
├── backend/          # Laravel API
│   ├── app/
│   │   ├── Http/Controllers/
│   │   │   ├── Auth/       # Login, Register, Logout
│   │   │   └── Notes/      # Notes, Comments, Tags, Search
│   │   ├── Models/         # User, Note, Comment, Tag
│   │   └── Providers/
│   ├── config/
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   ├── routes/
│   └── ...
├── frontend/         # Next.js app
│   ├── app/
│   │   ├── login/
│   │   ├── register/
│   │   ├── notes/
│   │   │   ├── [id]/
│   │   │   └── create/
│   │   ├── auth-context.tsx
│   │   ├── protected-route.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── ...
└── .gitignore
```

## Getting Started

### Prerequisites

- PHP 8.2+
- Composer
- Node.js 20+
- npm

### Backend Setup

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

The API runs at `http://127.0.0.1:8000`.

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:3000`.

### Default Test User

After seeding, you can log in with:

- **Email:** `test@example.com`
- **Password:** `password`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/ping` | Health check |
| POST | `/api/register` | Register a new user |
| POST | `/api/login` | Log in |
| POST | `/api/logout` | Log out |
| GET | `/api/notes` | List user's notes |
| POST | `/api/notes` | Create a note |
| GET | `/api/notes/{id}` | Get a note |
| PATCH | `/api/notes/{id}` | Update a note |
| DELETE | `/api/notes/{id}` | Delete a note |
| PATCH | `/api/notes/{id}/move` | Toggle pin status |
| GET | `/api/comments/{note}` | List comments |
| POST | `/api/comments/{note}` | Add a comment |
| PATCH | `/api/comments/{id}` | Update a comment |
| DELETE | `/api/comments/{id}` | Delete a comment |
| GET | `/api/tags` | List all tags |
| POST | `/api/tags` | Create a tag |
| PATCH | `/api/tags/{id}` | Update a tag |
| DELETE | `/api/tags/{id}` | Delete a tag |
| GET | `/api/search?q=` | Search notes |

All authenticated endpoints require the `X-User-ID` header set to the user's ID.

## Database

The app uses SQLite by default (`database/database.sqlite`). The schema includes:

- **users** – id, name, email, password
- **notes** – id, user_id, title, body, is_pinned, is_shared, color
- **comments** – id, user_id, note_id, body
- **tags** – id, name, color
- **note_tag** – note_id, tag_id (pivot, migration needs to be created)

## License

MIT
