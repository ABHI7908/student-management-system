# Architecture & Coding Rules — Student Management System

This document captures the rules for each layer of the 3-tier architecture
described in the original project spec. Follow these when extending the
code or handing it to another developer, so the codebase stays consistent
as it moves toward production on AWS.

---

## 1. Overall architecture (from the spec)

```
Presentation Layer   -> frontend/   (HTML + CSS + JavaScript)
Business Logic Layer -> backend/controllers/, backend/routes/
Data Layer             -> backend/models/, backend/config/db.js
```

Rule: **a request always flows one direction** —
`frontend -> routes -> controllers -> models -> database` — and the
response flows back the same path in reverse. No layer is allowed to skip
another (e.g. a route must never query the database directly; a
controller must never write raw SQL).

---

## 2. Backend rules

### 2.1 Folder responsibilities
| Folder | Allowed to contain | NOT allowed to contain |
|---|---|---|
| `config/` | DB connection setup, environment wiring | business logic, routes |
| `models/` | Raw SQL / DB queries, one file per table | validation, HTTP status codes |
| `controllers/` | Validation, request/response shaping, calling models | raw SQL, route definitions |
| `routes/` | `router.get/post/put/delete(path, controllerFn)` mappings only | validation, SQL |
| `server.js` | App setup, middleware, mounting routers, `listen()` | business logic, SQL |

### 2.2 REST API conventions (must match the spec exactly)
| Action | Method | Path |
|---|---|---|
| Login | POST | `/api/login` |
| Get all students | GET | `/api/students` |
| Get one student | GET | `/api/students/:id` |
| Add student | POST | `/api/students` |
| Update student | PUT | `/api/students/:id` |
| Delete student | DELETE | `/api/students/:id` |
| Search student | GET | `/api/students/search?name=` |

Rule: `search` must be registered **before** `/:id` in the router, or
Express will treat the word "search" as an `:id`.

### 2.3 Validation rules (must be enforced in controllers, not the frontend)
- First Name is required.
- Last Name is required.
- Student ID must be unique.
- Email must be valid.
- Phone number should contain only digits.
- Course is required.
- Year must be between 1 and 4.
- Status must be either `Active` or `Inactive`.

Rule: the frontend may also validate for a better UX, but the **backend
is the source of truth** — never trust client-side validation alone.

### 2.4 Security & config rules
- Passwords are always hashed (`bcryptjs`) — never stored in plain text.
- All environment-specific values (`PORT`, `DB_PATH`, `CORS_ORIGIN`,
  default admin password) come from `.env`, never hardcoded. See
  `.env.example` for the list.
- `.env` is never committed to git (see `.gitignore`).
- Before production: replace the `sessionStorage`-based "logged in" flag
  with real sessions or JWTs, and restrict `CORS_ORIGIN` to your actual
  frontend domain instead of `*`.

---

## 3. Frontend rules

### 3.1 File responsibilities
| File | Responsibility |
|---|---|
| `index.html`, `dashboard.html`, `students.html`, `add-student.html`, `edit-student.html` | Structure/markup only, one file per screen |
| `css/style.css` | All styling — no inline `style=` attributes for anything reusable |
| `js/app.js` | All behavior — one shared file, page-detected at load time |

Rule: **one shared `js/app.js`** — do not create a separate JS file per
page. Each page is identified by a unique container `id` (e.g.
`id="dashboardPage"`), and `app.js` initializes the right logic for
whichever page is loaded. This keeps deployment trivial (static hosting,
no bundler required) while still being one file to maintain.

### 3.2 API calls
Rule: every network call goes through the single `apiRequest()` helper in
`app.js`. Pages never call `fetch()` directly — this keeps error handling
and the base URL in one place. When deploying, only `API_BASE` in
`app.js` needs to change.

### 3.3 Screens (from the spec)
- **Login** — username, password, login button.
- **Dashboard** — total / active / inactive counts, links to Add/View.
- **View Students** — table with Student ID, Name, Course, Year, Status,
  Actions (View/Edit/Delete), plus a search box (by ID, Name, Course).
- **Add Student** — all fields from the spec, Save/Cancel buttons.
- **Edit Student** — only Phone, Address, Course, Year, Status are
  editable (Student ID and Name are shown but disabled), matching the
  spec's "Editable" list exactly.
- **Delete** — always confirm ("Are you sure?") before calling the API.

---

## 4. Database rules

### 4.1 Schema (must match the spec's `CREATE TABLE` statements)
- `students` table: `id, student_code (unique), first_name, last_name,
  gender, dob, email, phone, address, course, year, status, created_at,
  updated_at`.
- `admins` table: `id, username (unique), password (hashed)`.

### 4.2 Conventions
- One model file per table (`studentModel.js`, `adminModel.js`).
- Table/column names: `snake_case`, matching the original spec exactly —
  don't rename columns when moving databases (keeps migrations simple).
- `created_at` / `updated_at` are set by the database layer, never by the
  frontend.
- This project uses SQLite for local development because it needs zero
  setup. **Rule for production on AWS:** only `backend/config/db.js`
  should change (e.g. to a `pg` or `mysql2` connection using RDS
  credentials from environment variables) — no controller, route, or
  frontend code should need to change, because they only ever call the
  model functions (`getAll`, `create`, `update`, etc.), never SQL
  directly.

---

## 5. Suggested AWS production path (for later)

This isn't required to run the project locally, but is worth knowing
before you deploy:
- **Frontend** (`frontend/`): static files → S3 bucket + CloudFront.
- **Backend** (`backend/`): containerize with a `Dockerfile` → ECS
  Fargate or Elastic Beanstalk; or run on an EC2 instance behind an ALB.
- **Database**: swap SQLite for **RDS (PostgreSQL or MySQL)** — only
  `config/db.js` and the SQL syntax inside `models/*.js` need updating.
- **Secrets**: move `.env` values into **AWS Secrets Manager** or
  **SSM Parameter Store** rather than a `.env` file on the server.
- **Auth**: replace the `sessionStorage` flag with JWTs issued by
  `authController.js`, verified by a middleware on protected routes.
