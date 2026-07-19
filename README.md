# Internal Asset Management Frontend

Next.js + TypeScript frontend for an internal asset management platform.

## Requirements

- Node.js 20 or newer
- npm
- Backend API running locally or remotely

## Environment Setup

Create a local env file:

```bash
cp .env.example .env.local
```

Default API URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

If your backend runs on another URL, update `NEXT_PUBLIC_API_URL`.

## Install

```bash
npm install
```

## Run Development Server

Start the backend first, then run:

```bash
npm run dev
```

Open:

```txt
http://localhost:3000
```

Login page:

```txt
http://localhost:3000/login
```

## Build Check

```bash
npm run lint
npm run build
```

## Backend Contract

The frontend expects these endpoints:

- `POST /api/auth/login`
- `GET /api/assets`
- `POST /api/assets`
- `PUT /api/assets/:id`
- `DELETE /api/assets/:id`
- `GET /api/users`
- `PATCH /api/users/:id/role`
- `DELETE /api/users/:id/role`

Login response:

```json
{
  "token": "jwt-token"
}
```

The JWT should include a role claim:

```txt
ADMIN | MANAGER | USER
```

## Auth Behavior

- Token is stored in a browser cookie named `asset_management_token`.
- Cookie expires after 8 hours.
- Protected API requests send `Authorization: Bearer <token>`.
- Missing token redirects to `/login`.
- `401` clears the token and redirects to `/login`.
- `403` shows an access denied message.

## Project Structure

```txt
app/
  page.tsx
  login/page.tsx

components/
  dashboard.tsx
  login-page.tsx
  assets/
  users/
  ui/

lib/
  api.ts
  auth.ts
  display.ts
  types.ts
  utils.ts
```
