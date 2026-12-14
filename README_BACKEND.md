# Portfolio Backend (FastAPI + PostgreSQL)

## Local Development
1. Copy `.env.example` to `.env` and set `DATABASE_URL` and `SECRET_KEY`.
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run migrations:
   ```bash
   alembic upgrade head
   ```
4. Create initial admin user (interactive CLI, no hardcoded passwords):
   ```bash
   python scripts/create_admin.py
   ```
5. Start API server:
   ```bash
   uvicorn backend.main:app --reload --port 8001
   ```
6. Run tests:
   ```bash
   python -m pytest backend/tests/test_api.py -v
   ```

## Render Deployment
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
- **Database:** Neon Serverless PostgreSQL (`sslmode=require`)
- **Required Production Env Vars:** `ENV=production`, `DATABASE_URL`, `SECRET_KEY` (>= 32 chars), `FRONTEND_ORIGIN=https://sowr0v.github.io`, `COOKIE_SECURE=true`, `COOKIE_SAMESITE=none` (or `lax` with custom domain).
