# CodeAlpha_BharathVerse

Full-stack web application built with **Node.js**, **Express**, and **SQLite3** for the CodeAlpha Full-Stack Development Internship.

## Features

- User authentication with `bcryptjs` password hashing and `JWT`
- Persistent local SQLite3 storage (`bharathverse.db`)
- Frontend served by Express (`public/index.html`, `public/styles.css`, `public/app.js`)
- Backend entry point (`server.js`) and database helper (`db.js`)

## Project Structure

```text
CodeAlpha_BharathVerse/
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── bharathverse.db
├── db.js
├── package-lock.json
├── package.json
├── server.js
└── .gitignore
```

## Local Setup

```cmd
git clone [https://github.com/bharath71000-max/CodeAlpha_BharathVerse.git](https://github.com/bharath71000-max/CodeAlpha_BharathVerse.git)
cd CodeAlpha_BharathVerse
npm install
node server.js
```

Open `http://localhost:3000` (or the port configured in `server.js`).

## Deployment (Render)

- **Build Command:** `npm install`
- **Start Command:** `node server.js`
- **Environment Variables:** Set required secrets (such as `JWT_SECRET` and `PORT`) in Render.

## Author

Bharath Kumar A — [github.com/bharath71000-max](https://github.com/bharath71000-max)
