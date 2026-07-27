# Eventra — Event Management System

Full-stack MERN app covering everything in the brief: user auth, event browsing/search/filter,
booking with seat tracking, cancellations, profile management, and a full admin console
(events, categories, bookings/approvals, users, dashboard stats).

## Stack
- Backend: Node.js, Express, MongoDB (Mongoose), JWT auth, bcrypt
- Frontend: React (Vite), React Router, Axios — plain CSS design system (no UI framework)

## Project structure
```
ems/
  backend/     Express API (port 5000 by default)
  frontend/    React app (port 5173 by default)
```

## Setup

### 1. Backend
```bash
cd backend
cp .env.example .env      # then edit MONGO_URI / JWT_SECRET if needed
npm install
npm run seed               # creates an admin user + starter categories
npm run dev                 # or: npm start
```
Default seeded admin login: `admin@example.com` / `admin123` — change the password after first login.

Requires a running MongoDB instance. Easiest local option: `mongod` locally, or a free
MongoDB Atlas cluster — just paste its connection string into `MONGO_URI`.

### 2. Frontend
```bash
cd frontend
cp .env.example .env       # points at http://localhost:5000/api by default
npm install
npm run dev
```
Visit http://localhost:5173

## Feature map

**User side:** register/login (JWT), browse upcoming events, search + category/sort filters,
event details page, book with seat count, "My Bookings" with cancel, profile editing
(name/email/phone/password).

**Admin side** (`/admin`, requires an admin-role account): dashboard with live counts
(events/users/bookings/upcoming/pending/cancelled) plus recent-bookings and top-events panels,
full event CRUD, category management, all-bookings view with an approve/reject queue for any
booking left in `pending` status, and user management (block/unblock, delete).

## Notes on design choices
- Bookings are **auto-approved** on creation so the user flow isn't blocked waiting on an admin.
  The approve/reject queue in Admin → Bookings still works fully — just switch the default
  `status` in `backend/models/Booking.js` to `"pending"` if you want every booking to require
  manual approval before it counts as confirmed.
- Seat counts are updated inside a MongoDB transaction (booking create/cancel, admin reject) to
  prevent overbooking under concurrent requests. This requires MongoDB running as a replica set
  (Atlas clusters are already configured this way; a bare local `mongod` needs
  `mongod --replSet rs0` + `rs.initiate()` once, or switch to Atlas for zero setup).
