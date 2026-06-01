# PrimeTrade

A full-stack notes application with role-based access control. Users can write, edit, and delete their own notes. Admins can view and moderate all content across the platform.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Variables](#environment-variables)
  - [Running Without Docker](#running-without-docker)
  - [Running With Docker](#running-with-docker)
- [Seeding the Admin User](#seeding-the-admin-user)
- [API Reference](#api-reference)
  - [Authentication](#authentication)
  - [Notes](#notes)
- [Frontend Pages](#frontend-pages)
- [Role System](#role-system)
- [Authentication Flow](#authentication-flow)
- [Caching & Performance (Redis)](#caching--performance-redis)
- [Postman Collection](#postman-collection)

---

## Tech Stack

**Backend**

- Node.js with Express 5
- MongoDB via Mongoose
- JSON Web Tokens (JWT) stored in HTTP-only cookies
- Zod for request validation
- bcryptjs for password hashing

**Frontend**

- React 19 with Vite
- React Router v7
- Axios with credentials
- Tailwind CSS v4

---

## Project Structure

```
PrimeTrade/
├── backend/
│   └── src/
│       ├── config/          # MongoDB connection
│       ├── controllers/v1/  # Route handlers (auth, notes)
│       ├── middlewares/     # Token verification, request validation
│       ├── models/v1/       # Mongoose schemas (User, Note)
│       ├── routes/v1/       # Express routers
│       ├── utils/           # Status codes, admin seeder
│       └── index.js         # App entry point
├── frontend/
│   └── src/
│       ├── api/             # Axios instance
│       ├── components/      # Navbar
│       ├── context/         # Auth context (global user state)
│       ├── pages/           # Login, Register, MyNotes, AllNotes, AdminDashboard
│       └── App.jsx          # Routes and protected route logic
├── docs/
│   └── PrimeTrade API.postman_collection.json
├── Dockerfile.backend
├── Dockerfile.frontend
└── docker-compose.yml
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB running locally or a MongoDB Atlas URI
- npm

### Environment Variables

Create a `.env` file inside the `backend/` directory:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/primetrade
JWT_SECRET=your_super_secret_key
CORS_ORIGIN=http://localhost:5173
NODE_ENV=development

# Used by the admin seeder script
ADMIN_EMAIL=admin@primetrade.com
ADMIN_PASSWORD=Admin@1234
```

> `JWT_SECRET` can be any long random string. Keep it secret and never commit it.

---

### Running Without Docker

**Backend**

```bash
cd backend
npm install
npm run dev       # uses nodemon for hot reload
# or
npm start         # plain node
```

The server starts on `http://localhost:5000`.

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

The frontend starts on `http://localhost:5173`.

The frontend Axios instance points to `http://localhost:8080/api/v1` by default (see `src/api/axios.jsx`). If you're running the backend on port 5000 locally, update that base URL to `http://localhost:5000/api/v1`.

---

### Running With Docker

The project includes a `Dockerfile.backend`, `Dockerfile.frontend`, and a `docker-compose.yml` at the root.

**1. Create a `.env` file at the project root** (used by docker-compose):

```env
JWT_SECRET=your_super_secret_key
ADMIN_EMAIL=admin@primetrade.com
ADMIN_PASSWORD=Admin@1234
```

**2. Build and start all services:**

```bash
docker-compose up --build
```

This starts three containers:

| Container            | What it is          | Exposed on          |
|----------------------|---------------------|---------------------|
| `primetrade_mongo`   | MongoDB 7           | `localhost:27017`   |
| `primetrade_backend` | Node/Express API    | `localhost:5000`    |
| `primetrade_frontend`| Nginx serving React | `localhost:80`      |

**3. Seed the Admin Database**
Once the containers are up and running, execute the following command to seed the initial admin account into the database (you only need to run this once):

```bash
docker-compose exec backend node src/utils/seedingAdmin.js
```

**4. Access the Application**
With the containers running, you can access the services locally:
* **Frontend:** [http://localhost:5173](http://localhost:5173)
* **Backend API:** [http://localhost:5000](http://localhost:5000)

**5. Stop everything:**

```bash
docker-compose down
```

To also remove the database volume:

```bash
docker-compose down -v
```

---

## Seeding the Admin User

The project has no signup flow for admin accounts. Admin users are created via a seed script.

Make sure your `.env` is configured with `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then run:

```bash
cd backend
node src/utils/seedingAdmin.js
```

This creates one admin account if it doesn't already exist. Running it again is safe — it checks first and does nothing if the admin is already there.

Password requirements (enforced by Zod on registration, and also applies to the seeded password):

- Minimum 8 characters, maximum 50
- At least one uppercase letter
- At least one lowercase letter
- At least one number

---

## API Reference

All endpoints are prefixed with `/api/v1`.

Authentication uses HTTP-only cookies. After a successful login, the browser automatically sends the `token` cookie with every subsequent request. You don't need to set any headers manually.

---

### Authentication

#### Register

```
POST /api/v1/auth/register
```

Creates a new user account. The `role` field is optional; it defaults to `user`.

**Request body:**

```json
{
  "username": "nilanka123",
  "email": "nilanka@example.com",
  "password": "Secret@123"
}
```

**Responses:**

| Status | Meaning                          |
|--------|----------------------------------|
| 201    | User created successfully        |
| 400    | Validation error or email in use |

---

#### Login

```
POST /api/v1/auth/login
```

Authenticates the user and sets an HTTP-only cookie named `token` that expires in 24 hours.

**Request body:**

```json
{
  "email": "nilanka@example.com",
  "password": "Secret@123"
}
```

**Success response (200):**

```json
{
  "message": "Logged in successfully",
  "user": {
    "userId": "664a1b2c...",
    "role": "user",
    "username": "nilanka123"
  }
}
```

| Status | Meaning              |
|--------|----------------------|
| 200    | Login successful     |
| 401    | Invalid credentials  |

---

#### Logout

```
POST /api/v1/auth/logout
```

Clears the `token` cookie. No request body needed.

**Response (200):**

```json
{ "message": "Logged out successfully" }
```

---

#### Get Current User

```
GET /api/v1/auth/me
```

Returns the currently authenticated user from the JWT. Requires a valid cookie.

**Response (200):**

```json
{
  "user": {
    "userId": "664a1b2c...",
    "role": "user",
    "iat": 1718000000,
    "exp": 1718086400
  }
}
```

| Status | Meaning              |
|--------|----------------------|
| 200    | Returns user payload |
| 401    | Not authenticated    |

---

#### Get All Users (Admin only)

```
GET /api/v1/auth/getAllUsers
```

Returns a list of all registered users. Passwords are excluded from the response. Requires the authenticated user to have the `admin` role.

**Response (200):** Array of user objects without passwords.

| Status | Meaning              |
|--------|----------------------|
| 200    | List of users        |
| 401    | Not authenticated    |
| 403    | Not an admin         |

---

### Notes

All notes endpoints require authentication (a valid `token` cookie).

---

#### Create Note

```
POST /api/v1/notes/createNote
```

Creates a new note owned by the currently logged-in user.

**Request body:**

```json
{
  "title": "Meeting recap",
  "content": "Discussed Q3 targets and roadmap priorities."
}
```

**Success response (201):**

```json
{
  "message": "Note created successfully",
  "note": {
    "_id": "664b2c3d...",
    "title": "Meeting recap",
    "content": "Discussed Q3 targets...",
    "user": "664a1b2c...",
    "createdAt": "2026-06-01T10:00:00.000Z",
    "updatedAt": "2026-06-01T10:00:00.000Z"
  }
}
```

---

#### Get My Notes

```
GET /api/v1/notes/getNotes
```

Returns only the notes created by the currently authenticated user.

**Response (200):**

```json
{
  "notes": [
    {
      "_id": "664b2c3d...",
      "title": "Meeting recap",
      "content": "...",
      "user": "664a1b2c...",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

---

#### Get All Notes

```
GET /api/v1/notes/getAllNotes
```

Returns all notes from every user on the platform. This is the global feed. Any authenticated user can call this — the frontend uses it for the "All Notes" page.

**Response (200):**

```json
{
  "notes": [ ...all notes... ]
}
```

---

#### Update Note

```
PUT /api/v1/notes/updateNote/:id
```

Updates the title and/or content of a note. Users can only update their own notes. Passing someone else's note ID returns a 404.

**URL parameter:** `id` — the MongoDB `_id` of the note.

**Request body:**

```json
{
  "title": "Updated title",
  "content": "Updated content."
}
```

**Responses:**

| Status | Meaning                               |
|--------|---------------------------------------|
| 200    | Note updated, returns updated note    |
| 404    | Note not found or doesn't belong to user |

---

#### Delete Note

```
DELETE /api/v1/notes/deleteNote/:id
```

Deletes a note. Users can only delete their own notes.

**URL parameter:** `id` — the MongoDB `_id` of the note.

**Response (200):**

```json
{ "message": "Note deleted successfully" }
```

| Status | Meaning                              |
|--------|--------------------------------------|
| 200    | Deleted successfully                 |
| 404    | Note not found or doesn't belong to user |

---

#### Admin Delete Note (Admin only)

```
DELETE /api/v1/notes/adminDeleteNote/:id
```

Allows an admin to delete any note regardless of ownership. Useful for content moderation.

**URL parameter:** `id` — the MongoDB `_id` of the note.

**Responses:**

| Status | Meaning          |
|--------|------------------|
| 200    | Deleted          |
| 403    | Not an admin     |
| 404    | Note not found   |

---

## Frontend Pages

| Route         | Page               | Access              | What it does                                                   |
|---------------|--------------------|---------------------|----------------------------------------------------------------|
| `/login`      | Login              | Public              | Sign in form. Redirects to `/` if already logged in.          |
| `/register`   | Register           | Public              | Create a new account. Redirects to `/` if already logged in.  |
| `/`           | All Notes          | Authenticated       | Global feed of every note. Admins see a delete button on each. |
| `/my-notes`   | My Notes           | Authenticated       | Personal workspace. Create, edit, and delete your own notes.  |
| `/admin`      | Admin Dashboard    | Admin only          | Lists all users and all notes with delete controls.           |

Any unauthenticated attempt to access a protected route redirects to `/login`. Non-admin users trying to access `/admin` are redirected to `/`.

---

## Role System

There are two roles: `user` and `admin`.

**User can:**
- Register and log in
- Create notes
- Edit and delete their own notes
- View all notes on the global feed

**Admin can do everything a user can, plus:**
- Delete any note (regardless of who wrote it)
- View the list of all registered users
- Access the Admin Dashboard

Roles are embedded in the JWT payload at login time. The backend re-validates the role on every protected request — the frontend role check is only for rendering the correct UI, not for security.

---

## Authentication Flow

1. User logs in via `POST /api/v1/auth/login`
2. Backend verifies credentials, signs a JWT with `userId` and `role`, and sets it as an HTTP-only cookie (`token`, 24h expiry)
3. All subsequent requests from the browser automatically include the cookie
4. Protected routes run the `authenticateToken` middleware, which reads and verifies the cookie
5. On logout, the cookie is cleared server-side via `res.clearCookie`
6. On app load, the frontend calls `GET /api/v1/auth/me` to restore session state from the cookie if it's still valid

Because the token is stored in an HTTP-only cookie, it's not accessible from JavaScript — this protects against XSS attacks stealing the token.

---

### Caching & Performance (Redis)

This project utilizes **Redis** as an in-memory data store to handle high-speed caching, rate limiting, and background tasks, significantly reducing the load on the main MongoDB database.

**Configuration:**
If you are running the project via Docker, Redis is fully automated. Just ensure your `.env` file includes the connection string:

```env
REDIS_URL=redis://redis:6379
```

When you run `docker-compose up -d --build`, the Redis container will automatically spin up, attach to the internal network, and connect to the backend—no extra installation required.

## Postman Collection

A Postman collection is included at `docs/PrimeTrade API.postman_collection.json`.

To use it:

1. Open Postman
2. Click **Import** and select the file
3. The collection has a `baseURL` variable set to `http://localhost:5000/api/v1`
4. Log in first using the **Login** request — the cookie will be stored automatically in Postman
5. All subsequent requests in the collection will use that cookie

The collection covers all 11 endpoints across Auth and Notes, with example request bodies pre-filled.