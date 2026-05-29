# CodeAlpha_ProjectManagement

A full-stack collaborative project management tool (Trello/Asana-style) built for the **CodeAlpha Full Stack Development Internship — Task 3**.

## Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL
- **Authentication:** JWT (Access Token 15min + Refresh Token 7d)
- **Validation:** Joi
- **Rate Limiting:** express-rate-limit
- **Real-time:** Socket.io
- **Password Hashing:** bcryptjs

### Frontend
- **Framework:** React 18 (Vite)
- **State Management:** Redux Toolkit
- **HTTP Client:** Axios (with interceptors)
- **Real-time:** Socket.io-client

---

## Features

### Core
- User registration and login
- JWT access + refresh token system (auto-rotation)
- Create, update, delete projects
- Invite and remove project members
- Kanban board with 4 columns: To Do / In Progress / Review / Done
- Drag & drop tasks between columns
- Create and delete tasks with priority, status, assignee, due date
- Task detail view with full info
- Quick status update from task detail
- Comments on tasks (add / delete)

### Security
- Access tokens expire in 15 minutes
- Refresh tokens rotate on every use
- Rate limiting on auth routes (10 requests / 15 min)
- Rate limiting on API routes (100 requests / min)
- Strict Joi validation on all sensitive routes
- Protected routes — members-only access to projects and tasks

### Notifications
- Full notification system stored in database
- Automatic triggers on:
  - Task created → notifies all project members
  - Task assigned → notifies the assigned user
  - Comment added → notifies all project members
  - Member joined → notifies all project members
- Mark single notification as read
- Mark all notifications as read
- Delete notifications
- Unread count badge in navbar

### Real-time (WebSockets)
- Socket.io with JWT authentication
- Project rooms — events sent only to project members
- Personal rooms — notifications sent directly to target user
- Events:
  - `task_created` — new task appears on board
  - `task_updated` — status changes reflect instantly
  - `task_deleted` — task removed from board
  - `new_notification` — notification appears without refresh
  - `member_joined` — new member event broadcast
- Drag & drop updates sync in real-time for all connected members

---

## Project Structure

```
CodeAlpha_ProjectManagement/
├── backend/
│   ├── config/
│   │   └── db.js                      # MySQL connection pool
│   ├── middleware/
│   │   ├── auth.js                    # JWT access token verification
│   │   ├── rateLimiter.js             # Auth + API rate limiters
│   │   └── validate.js                # Joi validation middleware
│   ├── routes/
│   │   ├── auth.js                    # Register, Login, Refresh, Logout, Me
│   │   ├── projects.js                # Project CRUD + member management
│   │   ├── tasks.js                   # Task CRUD + status patch
│   │   ├── comments.js                # Task comments
│   │   └── notifications.js           # Get, read, delete notifications
│   ├── validations/
│   │   ├── authValidation.js          # Joi schemas for auth
│   │   ├── projectValidation.js       # Joi schemas for projects
│   │   └── taskValidation.js          # Joi schemas for tasks + comments
│   ├── socket/
│   │   └── socketManager.js           # Socket.io setup + notifyProjectMembers helper
│   ├── .env.example
│   ├── database.sql                   # Schema + seed data
│   ├── package.json
│   └── server.js                      # Express + Socket.io entry point
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axiosInstance.js       # Axios + auto refresh token interceptor
    │   ├── store/
    │   │   ├── index.js               # Redux store config
    │   │   ├── authSlice.js           # Auth state + thunks
    │   │   ├── projectsSlice.js       # Projects state + thunks
    │   │   ├── tasksSlice.js          # Tasks state + socket reducers
    │   │   └── notificationsSlice.js  # Notifications state + thunks
    │   ├── hooks/
    │   │   ├── useSocket.js           # Socket.io connection + event listeners
    │   │   └── useNotifications.js    # Notification polling hook
    │   ├── components/
    │   │   ├── Navbar.jsx             # Top navigation + notifications
    │   │   ├── ProtectedRoute.jsx     # Auth guard
    │   │   ├── TaskCard.jsx           # Kanban task card
    │   │   ├── KanbanColumn.jsx       # Kanban column with drag/drop
    │   │   ├── Modal.jsx              # Reusable modal
    │   │   ├── Toast.jsx              # Toast notification system
    │   │   └── NotificationDropdown.jsx # Notifications panel
    │   ├── pages/
    │   │   ├── AuthPage.jsx           # Login + Register
    │   │   ├── ProjectsPage.jsx       # Projects list
    │   │   └── BoardPage.jsx          # Kanban board
    │   ├── App.jsx                    # Root component + routing
    │   ├── main.jsx                   # React entry point
    │   └── index.css                  # Global styles
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [MySQL](https://dev.mysql.com/downloads/) v8 or higher

### 1. Clone the repository

```bash
git clone https://github.com/mohammedyousef-code/CodeAlpha_ProjectManagement.git
cd CodeAlpha_ProjectManagement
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

Edit `.env` with your values:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=projectmanagement_db
JWT_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
PORT=5002
CLIENT_URL=http://localhost:5173
```

### 4. Install and run the backend

```bash
cd backend
npm install
npm run dev
```

### 5. Install and run the frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

### 6. Open the app

Go to [http://localhost:5173](http://localhost:5173)

### Demo accounts

| Email | Password |
|-------|----------|
| alice@example.com | password |
| bob@example.com | password |
| clara@example.com | password |

---

## API Endpoints

### Auth

| Method | Endpoint           | Description                  | Auth     | Rate Limited |
|--------|--------------------|------------------------------|----------|--------------|
| POST   | /api/auth/register | Register new user            | No       | Yes (10/15m) |
| POST   | /api/auth/login    | Login, get tokens            | No       | Yes (10/15m) |
| POST   | /api/auth/refresh  | Refresh access token         | No       | No           |
| POST   | /api/auth/logout   | Revoke refresh token         | Yes      | No           |
| GET    | /api/auth/me       | Get current user             | Yes      | No           |
| GET    | /api/auth/users    | Get all users                | Yes      | No           |

### Projects

| Method | Endpoint                        | Description             | Auth |
|--------|---------------------------------|-------------------------|------|
| GET    | /api/projects                   | Get user projects       | Yes  |
| GET    | /api/projects/:id               | Get project + members   | Yes  |
| POST   | /api/projects                   | Create project          | Yes  |
| PUT    | /api/projects/:id               | Update project          | Yes  |
| DELETE | /api/projects/:id               | Delete project          | Yes  |
| POST   | /api/projects/:id/members       | Add member              | Yes  |
| DELETE | /api/projects/:id/members/:uid  | Remove member           | Yes  |

### Tasks

| Method | Endpoint                    | Description           | Auth |
|--------|-----------------------------|-----------------------|------|
| GET    | /api/tasks/project/:id      | Get tasks for project | Yes  |
| GET    | /api/tasks/:id              | Get single task       | Yes  |
| POST   | /api/tasks                  | Create task           | Yes  |
| PUT    | /api/tasks/:id              | Update task           | Yes  |
| PATCH  | /api/tasks/:id/status       | Update status only    | Yes  |
| DELETE | /api/tasks/:id              | Delete task           | Yes  |

### Comments

| Method | Endpoint              | Description              | Auth |
|--------|-----------------------|--------------------------|------|
| GET    | /api/comments/:taskId | Get comments for task    | Yes  |
| POST   | /api/comments/:taskId | Add comment              | Yes  |
| DELETE | /api/comments/:id     | Delete own comment       | Yes  |

### Notifications

| Method | Endpoint                    | Description             | Auth |
|--------|-----------------------------|-------------------------|------|
| GET    | /api/notifications          | Get all notifications   | Yes  |
| PATCH  | /api/notifications/:id/read | Mark one as read        | Yes  |
| PATCH  | /api/notifications/read/all | Mark all as read        | Yes  |
| DELETE | /api/notifications/:id      | Delete notification     | Yes  |

---

## Socket.io Events

### Client → Server

| Event          | Payload          | Description                    |
|----------------|------------------|--------------------------------|
| join_project   | projectId        | Join a project room            |
| leave_project  | projectId        | Leave a project room           |

### Server → Client

| Event             | Description                                    |
|-------------------|------------------------------------------------|
| task_created      | New task created in a project                  |
| task_updated      | Task status or data changed                    |
| task_deleted      | Task removed from project                      |
| new_notification  | New notification for the user                  |
| member_joined     | New member added to project                    |
| user_joined_project | User connected to project room              |

---

## How to Push to GitHub

```bash
cd CodeAlpha_ProjectManagement
git init
git add .
git commit -m "Task 3: Project Management Tool - CodeAlpha Internship"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/CodeAlpha_ProjectManagement.git
git push -u origin main
```

---

## Internship Info

- **Company:** [CodeAlpha](https://www.codealpha.tech)
- **Task:** Task 3 — Project Management Tool
- **Domain:** Full Stack Development
- **Contact:** services@codealpha.tech
