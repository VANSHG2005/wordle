# Deployment Guide

This app is two independently deployable pieces: a stateless Express API and a static Vite build. Any host that runs Node + any static host will work; below is one concrete path for each (Render for the API, Vercel/Netlify for the frontend, MongoDB Atlas for the database), plus a Docker option.

## 1. Database — MongoDB Atlas

1. Create a free cluster at https://www.mongodb.com/cloud/atlas.
2. Create a database user and allow network access from your API host (or `0.0.0.0/0` for simplicity, tightened later).
3. Copy the connection string — this becomes `MONGO_URI`.
4. From your machine (with the URI temporarily in `backend/.env`), run `npm run seed` once against the production database to populate words/achievements/store items/themes/admin account.

## 2. Backend API

### Environment variables to set on your host

```
PORT=5000
NODE_ENV=production
MONGO_URI=<your Atlas URI>
JWT_SECRET=<long random string>
JWT_REFRESH_SECRET=<different long random string>
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
CLIENT_URL=https://your-frontend-domain.com
BCRYPT_SALT_ROUNDS=10
ADMIN_EMAIL=you@yourdomain.com
ADMIN_PASSWORD=<strong password>
```

### Render (or Railway / Fly.io / any Node PaaS)

1. Push `backend/` to a Git repo (or the whole monorepo with `backend` as the root directory).
2. Create a new Web Service, root directory `backend`, build command `npm install`, start command `npm start`.
3. Add the environment variables above.
4. Because avatars are stored on local disk (`backend/uploads`), attach a persistent disk on your host, or swap `config/multer.js` to upload to S3/Cloudinary for a fully stateless deployment (recommended for multi-instance/production use).

### Docker (alternative)

```dockerfile
# backend/Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

```bash
docker build -t wordly-api ./backend
docker run -p 5000:5000 --env-file backend/.env wordly-api
```

## 3. Frontend

### Environment variables

```
VITE_API_URL=https://your-api-domain.com/api
```

### Vercel / Netlify

1. Root directory: `frontend`.
2. Build command: `npm run build`. Output directory: `dist`.
3. Add `VITE_API_URL` in the project's environment variable settings, then redeploy.
4. Because the API sets a cross-site `httpOnly` refresh cookie, make sure the API's CORS config (`CLIENT_URL`) matches your deployed frontend origin exactly, and that both are served over HTTPS in production (the cookie is `secure` in production mode, so it will silently fail to be set over plain HTTP).

## 4. Post-deploy checklist

- [ ] `GET /api/health` returns `{ success: true }`
- [ ] Registering a new account works and lands on `/play`
- [ ] Refreshing the page keeps you logged in (refresh-token flow)
- [ ] Daily word only allows one attempt per day
- [ ] Admin login works and `/admin` is reachable for the seeded admin account
- [ ] Avatar uploads persist across an API restart (only relevant if using local disk storage)
- [ ] Rate limiting doesn't block your own QA testing (raise limits temporarily if needed)

## 5. Scaling notes

- The API is stateless aside from local avatar storage — move that to S3/Cloudinary before running more than one instance.
- MongoDB indexes are already defined on the hot paths (`Game.user+mode+createdAt`, `Word.difficulty+language`), but review `explain()` output before scaling write-heavy workloads (e.g. Survival mode at high concurrency).
- The weekly/monthly leaderboard endpoints run an aggregation over the `Game` collection on every request; for high traffic, consider caching results for a few minutes (e.g. Redis) instead of hitting Mongo on every page view.
