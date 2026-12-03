# Nextlevel Education Complex — Teaching Version (Frontend + Backend)

A clean, beginner-friendly version of the School Management System built with **plain HTML, CSS, Vanilla JavaScript, and Node.js/Express** (no React or build tools required).

## Folder Structure

```
TEACHING/
├── index.html                    -> Full Landing Page (all sections, SVGs only)
├── pages/
│   ├── admin-login.html          -> Admin Portal Login
│   ├── admin-dashboard.html      -> Admin School Dashboard
│   ├── teacher-login.html        -> Teacher Portal Login
│   └── teacher-dashboard.html    -> Teacher Dashboard (Attendance & Results)
├── css/
│   ├── style.css                 -> Landing Page styles
│   ├── auth.css                  -> Login pages styles
│   └── dash.css                  -> Dashboard layout, sidebar, stats & tables
├── js/
│   ├── api.js                    -> Fetch API helper (with offline Demo fallback)
│   ├── nav.js                    -> Navbar scroll, mobile menu & dropdown
│   ├── gallery.js                -> Gallery filter tabs & Lightbox viewer
│   ├── forms.js                  -> Testimonials, Admissions modal & Contact form
│   ├── login.js                  -> Admin & Teacher login handler
│   ├── admin-dash.js             -> Admin Dashboard logic
│   └── teacher-dash.js           -> Teacher Dashboard logic
├── backend/
│   ├── server.js                 -> Express server entry point (Port 5000)
│   ├── data/db.js                -> In-memory school data
│   ├── middleware/auth.js        -> Token & role verification middleware
│   ├── controllers/
│   │   ├── auth.controller.js    -> Login controller
│   │   └── school.controller.js  -> Students, Teachers, Classes, Admissions, Attendance, Results
│   └── routes/
│       ├── auth.routes.js        -> /api/auth/login
│       └── school.routes.js      -> /api/students, /api/teachers, /api/admissions, etc.
└── images/                       -> All school photos and logo
```

## How to Run
1. Open a terminal in `TEACHING/backend` and run:
   ```bash
   npm install
   npm start
   ```
2. Open **http://localhost:5000** in your browser!

## Demo Accounts
- **Admin:** `admin@nextlevel.edu.gh` / `password123`
- **Teacher:** `teacher@nextlevel.edu.gh` / `password123`
