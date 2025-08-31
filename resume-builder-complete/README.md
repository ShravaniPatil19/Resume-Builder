# Resume Builder (Complete: Frontend + Backend with MySQL)

## What's included
- Frontend folder (index.html, page2.html, templates.html, download.html, style.css, main.js)
- Backend folder (Express + MySQL routes, package.json, .env.example)
- db_schema.sql to create MySQL schema
- README with setup instructions

## Quick start (backend)
1. Install Node >= 16
2. Create a MySQL database server
3. Run SQL in `db_schema.sql` to create the DB and tables
4. Copy `backend/.env.example` to `backend/.env` and set DB credentials + JWT_SECRET
5. `cd backend && npm install && npm run dev`
6. Serve frontend files from a static server or open `frontend/index.html` directly in browser.
7. To connect frontend with backend, set API base in console: `localStorage.setItem('RB_API','http://localhost:4000')`

## Notes
- Passwords are hashed with bcrypt, JWT used for auth.
- Frontend uses localStorage by default; set RB_API to use server endpoints.
- Keep credentials secure and use HTTPS in production.
