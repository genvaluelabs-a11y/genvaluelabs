# Deploy GenValue Labs — Vercel + Render

**Repo:** [genvaluelabs-a11y/genvaluelabs](https://github.com/genvaluelabs-a11y/genvaluelabs)

| Piece | Host | Folder |
| --- | --- | --- |
| Next.js (Labs site + `/api/v1/labs/inquiry`) | [Vercel](https://vercel.com) | repo root |
| Express API (LMS, admin, auth) | [Render](https://render.com) | `backend/` (`render.yaml`) |
| Database | CockroachDB / Postgres | `DATABASE_URL` on Render only |

Deploy **Render first**, copy the public API URL, then configure Vercel.

---

## 1. Render — backend

### Blueprint

1. Render → **New** → **Blueprint** → connect `genvaluelabs-a11y/genvaluelabs`.
2. Approve `render.yaml` (service `genvaluelabs-api`, Docker, health `/health`).
3. Set secrets in the dashboard (see checklist below). Redeploy if needed.

### Manual web service

- **Root directory:** `backend`
- **Runtime:** Docker → `Dockerfile`
- **Health check:** `/health`
- **Region:** Singapore (or closest to your DB)

### Render env checklist

| Key | Notes |
| --- | --- |
| `NODE_ENV` | `production` |
| `PORT` | `10000` (set in blueprint; Render still injects `PORT`) |
| `DATABASE_URL` | Cockroach/Postgres URL. Use `sslmode=verify-full` in prod. |
| `SKIP_DATABASE_BOOTSTRAP` | Set `true` temporarily if the DB cluster is down — skips migrate at start; `/health` works; LMS/admin data routes fail until DB is fixed. |
| `DATABASE_CA_CERT` | **Recommended on Render.** Paste Cockroach CA PEM (use `\n` between lines). If omitted, see `backend/src/config/databaseSsl.js`. |
| `FRONTEND_URL` | `https://genvaluelabs.vercel.app` — **https, no trailing slash** (CORS + email links); set in `render.yaml` |
| `CORS_ORIGINS` | Optional comma list for preview URLs, e.g. `https://genvaluelabs-git-main-org.vercel.app` |
| `ADMIN_JWT_SECRET` | Long random string |
| `SUPER_ADMIN_EMAIL` | Admin inbox |
| `FIREBASE_PROJECT_ID` | e.g. `genvalue-fdb35` |
| `FIREBASE_SERVICE_ACCOUNT` | Full service-account JSON **or** base64(JSON). **Do not** set `GOOGLE_APPLICATION_CREDENTIALS` to a local file path on Render. |
| `BREVO_SENDER_EMAIL` | `genvaluelabs@gmail.com` (verified in Brevo; default in `render.yaml`) |
| `BREVO_TEAM_EMAIL` | `genvaluelabs@gmail.com` (admin alerts + leads for backend mail) |
| `BREVO_SMTP_USER` / `BREVO_SMTP_KEY` | Secrets — set in dashboard; `BREVO_EMAIL_MODE=auto` in blueprint |
| `CLOUDINARY_*` | Required for uploads (profiles, blog, bug reports) |

Docker startup runs `prisma migrate deploy` then starts the server.

**Smoke test:**

```text
GET https://YOUR-SERVICE.onrender.com/health
→ { "success": true, "message": "Server is healthy", ... }
```

Free-tier services sleep — first request after idle can take ~30–60s.

---

## 2. Vercel — frontend

1. [vercel.com/new](https://vercel.com/new) → import `genvaluelabs-a11y/genvaluelabs` (or your fork).
2. Framework: **Next.js** (root). Build uses `vercel.json`: `bun install` → `bun run build`.
3. **Environment variables** (Production; mirror to Preview as needed):

### Labs site (required for marketing + inquiry forms)

| Key | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://YOUR-APP.vercel.app` |
| `BREVO_SENDER_EMAIL` | Verified sender |
| `BREVO_SENDER_NAME` | `GenValue Labs` |
| `BREVO_TEAM_EMAIL` | `genvaluelabs@gmail.com` |
| `BREVO_SMTP_HOST` | `smtp-relay.brevo.com` |
| `BREVO_SMTP_PORT` | `587` |
| `BREVO_SMTP_USER` | Brevo SMTP login |
| `BREVO_SMTP_KEY` | Brevo SMTP key |
| `BREVO_API_KEY` | Optional; SMTP is enough for contact/labs inquiry |

Labs bootcamp/demo forms POST to **`/api/v1/labs/inquiry`** on Vercel (no Render needed for those emails).

### LMS + admin (if you use dashboard routes on the same deploy)

| Key | Value |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | `https://YOUR-SERVICE.onrender.com/api/v1` |
| `NEXT_PUBLIC_FIREBASE_*` | Same as Firebase console web app |
| `NEXTAUTH_SECRET` | Random string if legacy NextAuth routes are used |

4. Deploy → copy the Vercel **Production** URL.
5. In Render, set `FRONTEND_URL` to that exact `https://` URL and **redeploy** the API.

---

## 3. Firebase

Authentication → Settings → **Authorized domains** → add:

- `localhost`
- `YOUR-APP.vercel.app`
- Custom domain when you add one

---

## 4. Post-deploy checks

- [ ] `/` — Labs landing loads
- [ ] `/contact` — submit demo/bootcamp (check Brevo + `genvaluelabs@gmail.com`)
- [ ] `/api/v1/labs/inquiry` — 400 on empty body, 200 on valid payload (dev tools)
- [ ] `GET Render/health` — 200
- [ ] Login at `/auth/login` — Firebase + `NEXT_PUBLIC_API_URL` (if LMS enabled)
- [ ] Admin OTP — `FRONTEND_URL` links in email go to your Vercel `/admin/auth/login`

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| CORS errors from browser | `FRONTEND_URL` must match Vercel origin exactly; add preview URL to `CORS_ORIGINS` |
| Render crash on boot | Check logs for missing env from `validateProductionEnv` in `backend/src/config/production.js` |
| DB SSL errors | Set `DATABASE_CA_CERT` from Cockroach; avoid `sslrootcert=~/.postgresql/...` in URL on Render |
| Inquiry form 500 | Brevo vars missing on **Vercel** (not Render) |
| API unreachable | Wrong `NEXT_PUBLIC_API_URL` — use `https://...onrender.com/api/v1` |