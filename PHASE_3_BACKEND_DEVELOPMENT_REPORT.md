# Phase 3: Backend Development Report

**Project:** Mijanur Rahman Portfolio (`https://sowr0v.github.io/110/`)  
**Status:** Completed (Backend-only; frontend untouched, no production deployment)

---

## 1. Backend Architecture
```text
backend/
├── main.py                  # FastAPI app, CORS, security headers, lifespan validation
├── core/
│   ├── config.py            # Pydantic Settings & production env validation
│   ├── security.py          # Argon2id hashing, token generation, CSRF compare, rate limiter
│   ├── middleware.py        # SecurityHeadersMiddleware (nosniff, DENY, Referrer-Policy)
│   └── dependencies.py      # Cookie session auth, CSRF header check, RBAC
├── database/
│   ├── base.py              # SQLAlchemy 2.x DeclarativeBase & TimestampMixin
│   └── connection.py        # Engine, Neon SSL pooling, get_db(), check_db_connection()
├── models/                  # 13 SQLAlchemy 2.x ORM models
├── schemas/                 # Pydantic v2 validation schemas
├── routes/                  # health, auth, profile, education, skills, projects, achievements, contact, media, settings
└── tests/
    └── test_api.py          # 10 Pytest integration tests
```
Supporting files: `requirements.txt`, `alembic.ini`, `migrations/versions/5c32e1cbf8b1_initial_schema.py`, `scripts/create_admin.py`, `.env.example`, `.gitignore`, `README_BACKEND.md`.

## 2. Database Models (13 Tables)
1. `admin_users`
2. `admin_sessions`
3. `profile`
4. `education`
5. `skills`
6. `projects`
7. `achievements`
8. `services`
9. `portfolio_counters`
10. `contact_messages`
11. `social_links`
12. `website_settings`
13. `uploaded_media`

## 3. API Endpoints
- **Public:** `GET /api/health`, `GET /api/public/profile`, `GET /api/public/education`, `GET /api/public/skills`, `GET /api/public/projects`, `GET /api/public/achievements`, `GET /api/public/services`, `GET /api/public/counters`, `POST /api/public/contact`.
- **Admin Auth:** `POST /api/admin/auth/login`, `POST /api/admin/auth/logout`, `GET /api/admin/auth/me`, `POST /api/admin/auth/change-password`.
- **Admin CRUD:** `PUT /api/admin/profile`, `/api/admin/education`, `/api/admin/skills`, `/api/admin/projects`, `/api/admin/achievements`, `/api/admin/services`, `/api/admin/counters`, `/api/admin/social-links`, `/api/admin/settings`, `/api/admin/media`, `/api/admin/messages`.

## 4. Authentication & Cross-Origin Cookie Analysis
- Passwords hashed with **Argon2** (`argon2-cffi`).
- Sessions stored server-side in `admin_sessions` (SHA-256 hashed token, `expires_at`, `revoked_at`) and delivered via **HTTP-only** cookie (`portfolio_session`), paired with `X-CSRF-Token` header verification on all state-changing admin requests.
- **GitHub Pages (`github.io`) + Render (`onrender.com`) Note:** Because `github.io` and `onrender.com` are different sites, browsers block `SameSite=Lax` cookies on cross-site XHR/fetch and may block `SameSite=None; Secure` third-party cookies in strict privacy modes. **Recommended production setup:** Use a custom domain (e.g., `portfolio.yourdomain.com` for frontend and `api.yourdomain.com` for Render backend) so both share the same site and `SameSite=Lax; Secure` HTTP-only cookies work reliably.

## 5. CORS Configuration
- Configurable `FRONTEND_ORIGIN` (default `https://sowr0v.github.io`, matching `/110/` origin).
- `allow_credentials=True` with explicit `allow_methods` and `allow_headers` (no wildcards).

## 6. Migration Status
- Alembic initial migration generated: `migrations/versions/5c32e1cbf8b1_initial_schema.py` (all 13 tables).
- Not applied to any production database.

## 7. Test Results (`python -m pytest backend/tests/test_api.py -v`)
- **10 passed, 0 failed** in `6.86s` against isolated SQLite test fixture (`test_portfolio.db`):
  - `test_health_endpoint` PASSED
  - `test_public_endpoints` PASSED
  - `test_admin_login_and_me` PASSED
  - `test_invalid_login_rejected` PASSED
  - `test_unauthorized_admin_access_rejected` PASSED
  - `test_csrf_required_for_admin_mutations` PASSED
  - `test_admin_crud_lifecycle` PASSED
  - `test_contact_submission_and_admin_management` PASSED
  - `test_session_expiration_and_logout` PASSED
  - `test_cors_allows_github_pages_origin` PASSED

## 8. Remaining Work for Phase 4
- Build the protected Admin Portal UI (`frontend/admin/login.html` and `frontend/admin/dashboard.html`) and connect the separated frontend to the FastAPI REST APIs.
