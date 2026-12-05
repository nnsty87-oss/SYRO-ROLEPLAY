# SYRO ROLEPLAY — Website + Staff Panel + FiveM vRP Logs

Starter MVP for a premium red/black FiveM vRP community website.

## Included
- React + Vite frontend
- Express API with MySQL/oxmysql-compatible MySQL database
- Staff login using bcrypt + JWT in HttpOnly cookies
- Role-based permissions (owner, cofounder, admin, moderator, helper)
- Staff dashboard and searchable audit logs
- FiveM Lua resource that sends server-side events to the website API
- SQL schema and initial owner creation script

## Requirements
- Node.js 20+
- MySQL database (the same MySQL server used by oxmysql is fine)
- A web host/VPS with HTTPS for production
- FiveM server with vRP and oxmysql

## 1. Database
Create a database, for example `syro`, then import `database/schema.sql`.
The website API and FiveM's oxmysql resource may use the same database, but the API connects directly using its own credentials.

## 2. API setup
Open a terminal in `api/`:
```bash
cp .env.example .env
npm install
```
Edit `.env` and set:
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `JWT_SECRET` to a long random secret (at least 32 characters)
- `SERVER_API_TOKEN` to a different long random secret
- `COOKIE_SECURE=true` when using HTTPS

Create the first owner account:
```bash
npm run create-owner
```
Set `OWNER_USERNAME` and `OWNER_PASSWORD` in `.env` first. Use a unique password. The script refuses to create a duplicate username.

Start the API:
```bash
npm run dev
```
API defaults to `http://localhost:3001`.

## 3. Website setup
Open another terminal in `web/`:
```bash
cp .env.example .env
npm install
npm run dev
```
Website defaults to `http://localhost:5173`. It proxies `/api` to the API in development.

## 4. FiveM resource
Copy `fivem/syro_logs` into your server's `resources/[local]/` folder.
Edit `config.lua`:
- `Config.ApiUrl` = public API base URL, e.g. `https://api.example.ro`
- `Config.ServerToken` = exactly the `SERVER_API_TOKEN` from API `.env`
- set `Config.Enabled = true`

Add to `server.cfg` after oxmysql and vRP:
```cfg
ensure syro_logs
```

The resource only sends server-side events. Never put the server token in client-side Lua, NUI, HTML, or JavaScript.

## 5. Production notes
- Put the API behind HTTPS (Nginx/Caddy/reverse proxy).
- Set `COOKIE_SECURE=true`, `NODE_ENV=production`, and a specific `WEB_ORIGIN`.
- Do not expose MySQL to the public internet. Allow only the API host and FiveM host.
- Use a separate, least-privilege MySQL account for the website API.
- Back up the database.
- Add Discord OAuth, password reset, application forms, ticket workflows, and live player counts as later modules.
- The initial MVP logs staff actions explicitly instrumented in the FiveM resource. For complete logs, integrate the `SYRO.Log(...)` function into the server-side handlers of your existing vRP/admin resources. No generic resource can safely infer every admin action automatically.

## Important compatibility note
vRP has multiple forks and database schemas. This starter does not modify your existing `vrp_users` table or assume a specific vRP fork. The log resource is framework-light and uses server-side event exports that can be called from your admin scripts. Share your vRP fork/version and admin resource names before adding automatic command hooks.
