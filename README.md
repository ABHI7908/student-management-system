# Student Management System (Basic) — 3-Tier Architecture

A beginner-friendly, production-shaped implementation of the Student
Management System spec: MVC backend (Express) + plain HTML/CSS/JS
frontend + SQLite (swappable for RDS later).

See **`ARCHITECTURE_RULES.md`** for the full rules per layer
(frontend / backend / database) — read that before making changes.

## Project structure

```
student-management-system/
├── backend/
│   ├── server.js              # app entry point
│   ├── package.json
│   ├── .env.example           # copy to .env and edit
│   ├── config/
│   │   └── db.js              # DB connection (only file that changes for RDS)
│   ├── controllers/
│   │   ├── studentController.js
│   │   └── authController.js
│   ├── routes/
│   │   ├── studentRoutes.js
│   │   └── authRoutes.js
│   └── models/
│       ├── studentModel.js
│       └── adminModel.js
└── frontend/
    ├── index.html          # login
    ├── dashboard.html
    ├── students.html
    ├── add-student.html
    ├── edit-student.html
    ├── css/style.css
    └── js/app.js           # single shared JS file for all pages
```

## Run locally

```bash
cd backend
cp .env.example .env
npm install
npm start
```

Open `http://localhost:5000/` in your browser after the backend is running.

Do not open `127.0.0.1:5500` or the file directly from `frontend/index.html`; the app must be served by the backend.

Login: `admin` / `admin123` (from `.env` → `DEFAULT_ADMIN_PASSWORD`).

## Push to your own GitHub

```bash
git init                     # already done for you in this delivered copy
git add .
git commit -m "Initial commit: Student Management System (MVC + REST)"

# create an empty repo on github.com first, then:
git remote add origin https://github.com/<your-username>/student-management-system.git
git branch -M main
git push -u origin main
```

## Then, for production on AWS

Read the "Suggested AWS production path" section at the bottom of
`ARCHITECTURE_RULES.md` before deploying — it covers where the frontend,
backend, database, and secrets should live, and exactly which file
(`config/db.js`) is the only one that needs to change when you move off
SQLite to RDS.
