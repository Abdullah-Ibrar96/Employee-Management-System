# MERN Auth & RBAC

Full-stack authentication system: MongoDB + Express + React (Vite) + Node.js.

## Features
1. User Registration
2. User Login
3. User Logout
4. Password Hashing (bcryptjs)
5. JWT Authentication (httpOnly cookie)
6. Protected Routes (frontend + backend)
7. Role-Based Access Control (`user` / `admin`)
8. Session Management (JWT expiry + `check-session` endpoint)
9. User Profile (view/update)
10. Change Password

## How sessions work
The JWT is stored in an **httpOnly cookie**, not localStorage. This means
client-side JS can never read or steal the token (protects against XSS).
The browser sends it automatically on every request via `withCredentials: true`.
Logout simply clears the cookie server-side.

## Setup

### 1. Backend
```bash
cd server
npm install
cp .env.example .env   # then edit MONGO_URI and JWT_SECRET
npm run dev
```
Runs on `http://localhost:5000`. Requires a running MongoDB instance
(local or Atlas — update `MONGO_URI` accordingly).

### 2. Frontend
```bash
cd client
npm install
npm run dev
```
Runs on `http://localhost:5173`.

### 3. Try it
- Register a user at `/register` (default role: `user`)
- To test RBAC, manually set a user's `role` field to `"admin"` in MongoDB
  (e.g. via MongoDB Compass or `mongosh`), then log in and visit `/admin`.

## API Reference

| Method | Endpoint                    | Access        | Description               |
|--------|------------------------------|---------------|----------------------------|
| POST   | /api/auth/register           | Public        | Register new user          |
| POST   | /api/auth/login               | Public        | Login, sets JWT cookie     |
| POST   | /api/auth/logout              | Private       | Clears JWT cookie          |
| GET    | /api/auth/profile             | Private       | Get current user           |
| PUT    | /api/auth/profile             | Private       | Update name                |
| PUT    | /api/auth/change-password     | Private       | Change password            |
| GET    | /api/auth/check-session       | Private       | Validate session on load   |
| GET    | /api/admin/users              | Admin only    | List all users             |
| PUT    | /api/admin/users/:id/role     | Admin only    | Change a user's role       |

## Folder Structure
```
mern-auth-rbac/
├── server/
│   ├── config/db.js
│   ├── models/User.js
│   ├── middleware/authMiddleware.js   (protect — verifies JWT)
│   ├── middleware/roleMiddleware.js   (authorize — RBAC)
│   ├── controllers/authController.js
│   ├── controllers/adminController.js
│   ├── routes/authRoutes.js
│   ├── routes/adminRoutes.js
│   ├── utils/generateToken.js
│   └── server.js
└── client/
    └── src/
        ├── api/axios.js
        ├── context/AuthContext.jsx
        ├── components/{ProtectedRoute,RoleRoute,Navbar}.jsx
        └── pages/{Login,Register,Dashboard,Profile,ChangePassword,AdminPanel,Unauthorized}.jsx
```

## Security notes (teaching points)
- Passwords are hashed with bcrypt (`salt rounds = 10`) via a Mongoose `pre("save")` hook — never stored in plaintext.
- `password` field has `select: false` — excluded from queries by default.
- Registration ignores any `role` field sent by the client — prevents privilege escalation.
- Login returns the same error for "no such user" and "wrong password" — prevents user enumeration.
- JWT lives in an httpOnly cookie, not localStorage — mitigates XSS token theft.
- RBAC is enforced on the **backend** (`authorize` middleware); the frontend `RoleRoute` is only a UX convenience.
