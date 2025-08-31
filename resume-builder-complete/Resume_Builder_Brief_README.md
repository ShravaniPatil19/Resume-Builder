
# Resume Builder Website

## Overview
The **Resume Builder** website is an interactive platform designed to help users create professional, visually appealing resumes quickly. Users can fill in personal, educational, and professional details, choose from multiple templates, customize content, and download resumes in PDF or Word format. The website is designed with a modern purple-cyan color scheme and a responsive layout.

## Features

### User Features
- **Login / Signup:** Secure user authentication with hashed passwords.
- **Resume Form:** Collects all necessary information to build a resume.
- **Template Selection & Editor:** Users can preview templates, edit content, rearrange sections, and use drag-and-drop functionality.
- **Export & Download:** Download resumes in PDF or Word format.
- **Feedback Submission:** Users can submit feedback about the website.
- **Responsive Design:** Works on desktop and tablet viewports.
- **Footer:** Contact info on every page (`shravanipatil1905@gmail.com`).

### Technical Features
- Frontend: HTML5, CSS3, JavaScript.
- Backend: Node.js + Express.js.
- Database: MySQL (users, resumes, feedback).
- Security: Input validation, password hashing, and SQL injection prevention.
- Data persistence: Resume data stored in database or localStorage fallback.

## Project Structure

```
resume-builder/
│
├── frontend/
│   ├── index.html          # Home page
│   ├── page2.html          # Login / Signup + Resume form
│   ├── templates.html      # Template selection + Editor
│   ├── download.html       # Export + Feedback
│   ├── style.css           # Unified CSS for all pages
│   ├── main.js             # Frontend JavaScript
│   └── resume_homepage.jfif # Homepage image
│
├── backend/
│   ├── server.js           # Node.js server
│   ├── db.js               # Database connection
│   ├── routes/
│   │   ├── auth.js         # Login / Signup routes
│   │   ├── resume.js       # Resume CRUD routes
│   │   └── feedback.js     # Feedback submission route
│   ├── package.json
│   └── .env.example        # Environment variables
│
├── db_schema.sql           # MySQL database schema
└── README.md               # Project documentation
```

## Installation & Setup

### Backend
1. Install [Node.js](https://nodejs.org/) (LTS recommended).
2. Install [MySQL](https://www.mysql.com/).
3. Create database and tables:
```sql
CREATE DATABASE resume_builder;
USE resume_builder;
SOURCE db_schema.sql;
```
4. Configure `.env` in `/backend/`:
```
DB_HOST=localhost
DB_USER=root
DB_PASS=your_mysql_password
DB_NAME=resume_builder
PORT=5000
```
5. Install dependencies:
```bash
cd backend
npm install
```
6. Start server:
```bash
node server.js
```
Server runs on `http://localhost:5000`.

### Frontend
1. Open `frontend/` folder.
2. Use a live server or open `index.html` directly:
```bash
cd frontend
npx live-server
```
3. Set backend API in browser console (for local testing):
```js
localStorage.setItem("RB_API", "http://localhost:5000");
```
4. Refresh page → frontend communicates with backend.

## User Flow
1. **Home Page:** User selects Login or Create Account.
2. **Authentication:** Login redirects to Resume Form; Signup returns to Home Page.
3. **Resume Form:** User fills all resume details.
4. **Template Selection & Editor:** User selects template, edits sections, rearranges content.
5. **Download Page:** User downloads resume and optionally submits feedback.

## Testing Methods
- **Functional Testing:** Verified buttons, forms, login/signup, template selection, editor, and download functionality.
- **Usability Testing:** Checked clarity of instructions and user interface.
- **Compatibility Testing:** Tested on Chrome, Edge, and Firefox; responsive layout for desktop and tablet.
- **Performance Testing:** Smooth template rendering, drag-and-drop, and export operations.
- **Security Testing:** Password hashing, input validation, SQL injection prevention.
- **Error Handling:** Alerts for missing inputs, invalid login, and backend failures.

## Contact
For queries or support: **shravanipatil1905@gmail.com**  
© 2025 Resume Builder
