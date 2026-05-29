# CodeAlpha_SocialMedia

A full-stack social media web application built for the **CodeAlpha Full Stack Development Internship — Task 2**.

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript (Vanilla)
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcryptjs

---

## Features

- User registration and login (JWT-based)
- User profiles with bio, avatar, stats (posts / followers / following)
- Create and delete posts (with optional image URL)
- Like / Unlike posts (toggle)
- Comment on posts / delete own comments
- Follow / Unfollow users
- Feed showing posts from followed users + own posts
- Explore page showing all posts
- Search users by name or username
- People suggestions sidebar
- Fully responsive design (mobile and desktop)

---

## Project Structure

```
CodeAlpha_SocialMedia/
├── backend/
│   ├── config/
│   │   └── db.js                  # MySQL connection pool
│   ├── middleware/
│   │   └── auth.js                # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js                # Register, Login, Profile
│   │   ├── users.js               # User profile, follow/unfollow, search
│   │   ├── posts.js               # Feed, explore, create, delete post
│   │   ├── comments.js            # Get, add, delete comments
│   │   └── likes.js               # Toggle like
│   ├── .env.example               # Environment variables template
│   ├── database.sql               # MySQL schema + seed data
│   ├── package.json
│   └── server.js                  # Express app entry point
└── frontend/
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── api.js                 # Fetch wrapper
    │   ├── auth.js                # Login, register, logout, search
    │   ├── post.js                # Render posts, likes, comments
    │   ├── feed.js                # Feed, explore, suggestions
    │   ├── profile.js             # Profile page, follow toggle
    │   └── app.js                 # Page routing
    └── index.html                 # Single page application
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- [MySQL](https://dev.mysql.com/downloads/) (v8 or higher)

### 1. Clone the repository

```bash
git clone https://github.com/mohammedyousef-code/CodeAlpha_SocialMedia.git
cd CodeAlpha_SocialMedia
```

### 2. Create the database

```bash
mysql -u root -p < backend/database.sql
```

### 3. Configure environment variables

```bash
cd backend
cp .env.example .env
```

Open `.env` and fill in your values:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=socialmedia_db
JWT_SECRET=your_secret_key_here
PORT=5001
```

### 4. Install dependencies

```bash
npm install
```

### 5. Run the server

```bash
npm run dev
```

### 6. Open the app

Go to [http://localhost:5001](http://localhost:5001) in your browser.

### Demo accounts

| Email | Password |
|-------|----------|
| alice@example.com | password |
| bob@example.com | password |
| clara@example.com | password |

---

## API Endpoints

### Auth

| Method | Endpoint         | Description         | Auth Required |
|--------|------------------|---------------------|---------------|
| POST   | /api/auth/register | Register new user | No            |
| POST   | /api/auth/login    | Login user        | No            |
| GET    | /api/auth/me       | Get own profile   | Yes           |
| PUT    | /api/auth/me       | Update profile    | Yes           |

### Users

| Method | Endpoint                  | Description               | Auth Required |
|--------|---------------------------|---------------------------|---------------|
| GET    | /api/users/:username      | Get user profile + stats  | Yes           |
| GET    | /api/users/:username/posts| Get user posts            | Yes           |
| POST   | /api/users/:id/follow     | Follow / Unfollow user    | Yes           |
| GET    | /api/users/search/query   | Search users (?q=)        | Yes           |

### Posts

| Method | Endpoint          | Description                    | Auth Required |
|--------|-------------------|--------------------------------|---------------|
| GET    | /api/posts/feed   | Get feed (followed + own)      | Yes           |
| GET    | /api/posts/explore| Get all posts                  | Yes           |
| POST   | /api/posts        | Create post                    | Yes           |
| DELETE | /api/posts/:id    | Delete own post                | Yes           |

### Comments

| Method | Endpoint              | Description            | Auth Required |
|--------|-----------------------|------------------------|---------------|
| GET    | /api/comments/:postId | Get comments for post  | Yes           |
| POST   | /api/comments/:postId | Add comment            | Yes           |
| DELETE | /api/comments/:id     | Delete own comment     | Yes           |

### Likes

| Method | Endpoint          | Description         | Auth Required |
|--------|-------------------|---------------------|---------------|
| POST   | /api/likes/:postId| Toggle like on post | Yes           |

---

## How to Push to GitHub

```bash
# Inside the project folder
git init
git add .
git commit -m "Task 2: Social Media Platform - CodeAlpha Internship"
git branch -M main
git remote add origin https://github.com/mohammedyousef-code/CodeAlpha_SocialMedia.git
git push -u origin main
```

---

## Internship Info

- **Company:** [CodeAlpha](https://www.codealpha.tech)
- **Task:** Task 2 — Social Media Platform
- **Domain:** Full Stack Development
- **Contact:** services@codealpha.tech
