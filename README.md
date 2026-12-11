# BloodBridge — Full-Stack PERN Blood Donor Connection Platform

> **Tagline:** Every Drop Counts. Every Donor Matters.  
> **Course / Exam:** CSE University Final Examination Project  
> **Stack:** PERN (PostgreSQL, Express.js, React.js, Node.js)  
> **Architecture:** Decoupled Client-Server with RESTful API & JWT Security  

---

## 1. Project Overview

**BloodBridge** is a full-stack web application engineered to bridge the critical time gap between patients in emergency medical need and voluntary blood donors. 

The application is structured into two completely independent subsystems:
1. **React Frontend (`/src`):** Preserves the original BloodBridge landing page at `/` while extending into role-based portals for **Donors**, **Seekers**, and **Administrators** via React Router DOM.
2. **Express.js & PostgreSQL Backend (`/backend`):** A high-performance RESTful API powering user authentication, JWT security, relational integrity, parameterized SQL queries, and full CRUD operations.

---

## 2. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Database** | PostgreSQL | Relational database with foreign keys, constraints, and ACID compliance |
| **Database Driver** | `pg` (node-postgres) | Native PostgreSQL connection pooling with parameterized SQL (`$1, $2`) |
| **Resilient DB Engine**| `pg-mem` | High-fidelity in-memory PostgreSQL engine for zero-friction evaluation |
| **Backend Runtime** | Node.js (v20+) | Event-driven non-blocking JavaScript runtime |
| **Backend Framework**| Express.js 4 | Modular routing, middleware pipeline, REST API endpoints |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`) | Stateless Bearer token authentication |
| **Password Security** | `bcryptjs` | Salted one-way password hashing (10 salt rounds) |
| **Input Validation** | `express-validator` | Request sanitization and validation |
| **CORS** | `cors` | Cross-Origin Resource Sharing for React Vite origin |
| **Frontend Library** | React.js 19 | Declarative component UI and reactive state hooks |
| **Frontend Router** | React Router DOM v7 | Client-side routing, protected role route guards |
| **HTTP Client** | Axios | Centralized API client with JWT request/response interceptors |
| **Styling** | Tailwind CSS v3 | Healthcare crimson/burgundy design system |
| **Icons** | Lucide React | Modern medical and interface icons |
| **Bundler** | Vite 8 | Fast ESM development and production bundler |

---

## 3. Preserved Landing Page Guarantee

As required, the original BloodBridge landing page at route `/` remains **visually and functionally unchanged**:
* **Navbar (`Navbar.jsx`):** Preserved navigation links and mobile drawer.
* **Hero Section (`HeroSection.jsx`):** Original typography, badges, and illustrations.
* **How It Works (`HowItWorksSection.jsx`):** 3-step workflow preserved.
* **Blood Groups Guide (`BloodGroupSection.jsx`):** Preserved compatibility matrix.
* **Donor Search Demo (`DonorSearchSection.jsx`):** Demonstrative search with mock records.
* **Features (`FeaturesSection.jsx`):** Preserved core platform features.
* **CTA (`CTASection.jsx`):** Preserved donation awareness banner.
* **FAQ (`FAQSection.jsx`):** Accordion questions preserved.
* **Footer (`Footer.jsx`):** Preserved brand identity and quick links.

A non-intrusive floating **Portal Button** in the bottom-right corner of `/` allows students and examiners to jump directly to the live authentication and dashboard portals with a single click.

---

## 4. User Roles & Capabilities

### A. Voluntary Donor (`role: donor`)
* **Registration & Login:** Register and authenticate securely with JWT.
* **Profile Management (CRUD):** Create, view, update blood group, district, area, phone number, and last donation date.
* **Availability Toggle:** Set status to `Available` or `Unavailable` instantly.
* **Incoming Urgent Requests:** View blood requests matching blood group and district.
* **Respond to Requests:** Accept or reject blood requests with an optional message.
* **Donation History:** View all answered requests with seeker contact details.

### B. Blood Seeker (`role: seeker`)
* **Registration & Login:** Register and authenticate securely with JWT.
* **Post Urgent Blood Request (CRUD):** Create requests specifying blood group, bags, hospital name, district, area, required date, contact number, and urgency notes.
* **Manage Own Requests:** View, edit pending requests, mark as Completed or Cancelled, or delete requests.
* **View Donor Responses:** See real-time commitments from donors with direct call buttons.
* **Live Donor Search:** Query verified donors from PostgreSQL with district and blood group filters.

### C. System Administrator (`role: admin`)
* **Platform Analytics:** Real-time metrics (Total Users, Donors, Seekers, Total Requests, Pending Requests, Available Donors).
* **Manage Users (CRUD):** View all users, edit user roles, delete accounts.
* **Manage Donors:** View donor directory, contact numbers, and toggle standby availability.
* **Moderate Requests:** Monitor and moderate all blood requests across the nation.

---

## 5. PostgreSQL Relational Database Schema

```
===================================================================================
                                DATABASE SCHEMA (DDL)
===================================================================================

       +------------------------------------+
       |               users                |
       +------------------------------------+
       | id (PK, SERIAL)                    |
       | full_name (VARCHAR 100, NOT NULL)  |
       | email (VARCHAR 150, UNIQUE)        |
       | password_hash (VARCHAR 255)        |
       | role (CHECK: donor, seeker, admin) |
       | created_at, updated_at             |
       +------------------------------------+
                   /               \
       (1 : 0..1) /                 \ (1 : N)
                 /                   \
+-------------------------------+  +---------------------------------+
|        donor_profiles         |  |         blood_requests          |
+-------------------------------+  +---------------------------------+
| id (PK, SERIAL)               |  | id (PK, SERIAL)                 |
| user_id (FK -> users.id)      |  | seeker_id (FK -> users.id)      |
| blood_group (CHECK: A+, etc.) |  | blood_group (CHECK: A+, etc.)   |
| district (VARCHAR 100)        |  | district, area (VARCHAR 100)    |
| area (VARCHAR 100)            |  | hospital_name (VARCHAR 150)     |
| contact_number (VARCHAR 25)   |  | units_required (INT, > 0)       |
| availability_status           |  | required_date (DATE)            |
| last_donation_date (DATE)     |  | contact_number (VARCHAR 25)     |
| created_at, updated_at        |  | status (Pending, etc.)          |
+-------------------------------+  +---------------------------------+
               \                                    /
                \ (1 : N)                          / (1 : N)
                 \                                /
            +------------------------------------------+
            |             donor_responses              |
            +------------------------------------------+
            | id (PK, SERIAL)                          |
            | request_id (FK -> blood_requests.id)     |
            | donor_id (FK -> donor_profiles.id)       |
            | response_status (Accepted, Rejected)     |
            | message (TEXT)                           |
            | created_at, updated_at                   |
            | CONSTRAINT: UNIQUE(request_id, donor_id) |
            +------------------------------------------+
```

### Constraints & Indexes
* `users.email`: Unique constraint with normalized lowercase lookup index (`idx_users_email`).
* `donor_profiles.user_id`: Enforces a 1-to-1 relationship with cascading delete (`ON DELETE CASCADE`).
* `donor_responses.unique_request_donor`: Prevents a donor from submitting duplicate responses to the same request.
* `idx_donors_search`: Compound B-tree index on `(blood_group, district, availability_status)`.

---

## 6. REST API Endpoint Reference

### Authentication (`/api/auth`)
* `POST /api/auth/register` — Register new user as `donor` or `seeker` (Public).
* `POST /api/auth/login` — Authenticate credentials and return signed JWT (Public).
* `GET /api/auth/me` — Return current authenticated user profile (Authenticated).

### Donors (`/api/donors`)
* `GET /api/donors` — Search donors from PostgreSQL with blood group, district, and area filters (Public / Auth).
* `GET /api/donors/my` — Get logged-in donor's profile (Donor).
* `POST /api/donors` — Create donor profile (Donor).
* `PUT /api/donors/my` — Update own profile, availability status, and location (Donor).
* `DELETE /api/donors/my` — Deactivate / remove donor profile (Donor).
* `GET /api/donors/:id` — View donor profile by ID (Public / Auth).

### Blood Requests (`/api/requests`)
* `GET /api/requests` — List active blood requests with filter queries (Public / Auth).
* `GET /api/requests/my` — List all requests created by logged-in seeker (Seeker).
* `POST /api/requests` — Create a new blood request (Seeker / Admin).
* `GET /api/requests/:id` — Get request details and donor responses (Authenticated).
* `PUT /api/requests/:id` — Update pending blood request (Owner Seeker / Admin).
* `PATCH /api/requests/:id/status` — Update status to Completed/Cancelled (Owner Seeker / Admin).
* `DELETE /api/requests/:id` — Delete a blood request (Owner Seeker / Admin).

### Donor Responses (`/api/responses`)
* `POST /api/responses` — Donor responds to a request (Accepted/Rejected) (Donor).
* `GET /api/responses/my` — View all blood requests the donor responded to (Donor).
* `PUT /api/responses/:id` — Update response status or message (Donor).

### Admin (`/api/admin`)
* `GET /api/admin/dashboard` — Platform telemetry and metrics (Admin).
* `GET /api/admin/users` — List all registered users (Admin).
* `PUT /api/admin/users/:id` — Update user role or full name (Admin).
* `DELETE /api/admin/users/:id` — Delete user account and cascade records (Admin).
* `GET /api/admin/donors` — List all donor profiles (Admin).
* `PATCH /api/admin/donors/:id/status` — Toggle donor availability status (Admin).
* `GET /api/admin/requests` — View and moderate all blood requests (Admin).

---

## 7. How to Run the Complete Project

### Step 1: Clone & Setup Backend
```powershell
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Start Express backend server (runs on port 5000)
npm start
```
*Health Check:* [http://localhost:5050/api/health](http://localhost:5050/api/health)

### Step 2: Run Automated Backend Test Suite
```powershell
cd backend
node test-api.js
```
*(All 24/24 tests will run and pass).*

### Step 3: Run React Frontend
In a separate terminal at the repository root:
```powershell
# Install frontend dependencies
npm install

# Start Vite development server (runs on port 5173)
npm run dev
```
*Frontend URL:* [http://localhost:5173/](http://localhost:5173/)

---

## 8. Default Pre-Configured Test Accounts (Viva Demo)

The system is pre-seeded with verified test accounts for each role:

| Role | Email Address | Password | Intended Page / Dashboard |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@bloodbridge.org` | `admin123` | `/admin/dashboard` |
| **Blood Seeker** | `tanvir.seeker@example.com` | `password123` | `/seeker/dashboard` |
| **Voluntary Donor** | `rahim.donor@example.com` | `password123` | `/donor/dashboard` |

*(Quick-fill convenience buttons are available directly on the `/login` page for fast demonstration during examination).*

---

## 9. Comprehensive University Viva Examination Preparation

### Q1: Why did you choose the PERN stack over MERN (MongoDB)?
**Answer:** Blood donation management handles critical medical records where data integrity is paramount. PostgreSQL is a relational database management system (RDBMS) that provides ACID compliance, strong schemas, foreign key constraints (`ON DELETE CASCADE`), and unique constraints (e.g. preventing duplicate donor responses). MongoDB is NoSQL and document-oriented; enforcing relational integrity across users, donor profiles, and requests in MongoDB requires manual application-level logic.

### Q2: How does JWT authentication work in BloodBridge?
**Answer:** When a user logs in with valid credentials, Express hashes the incoming password and compares it to the database `password_hash` using `bcrypt.compare()`. If valid, the backend creates a JSON Web Token signed with a private secret (`process.env.JWT_SECRET`) containing the payload `{ id, email, role }`. The client stores this token in `localStorage` and sends it in the `Authorization: Bearer <token>` header for every subsequent request. Our `authMiddleware` verifies the signature and loads the user without requiring server session state.

### Q3: How do you prevent SQL Injection?
**Answer:** All database operations through `pg` use **parameterized queries** (e.g., `db.query('SELECT * FROM users WHERE email = $1', [email])`). Parameters are sent separately from the SQL statement to the database engine. The PostgreSQL query planner treats parameters purely as literal values, never as executable SQL code.

### Q4: How is Role-Based Access Control (RBAC) enforced?
**Answer:** RBAC is enforced in two layers:
1. **Backend Middleware (`roleMiddleware.js`):** Inspects `req.user.role`. If a non-admin tries to access `/api/admin/dashboard`, Express returns `403 Forbidden` with an explanatory message.
2. **Frontend Route Guards (`ProtectedRoute.jsx`):** Inspects the user's role from `AuthContext`. If unauthorized, it redirects to `/unauthorized`.

### Q5: How do you handle donor privacy?
**Answer:** On the public donor directory, if a visitor is not logged in, the backend partially masks contact phone numbers (e.g. `+88017****0001`). Only authenticated users (donors, seekers, admins) receive full contact details. Furthermore, donors retain full control to toggle their availability to `Unavailable` whenever they cannot donate.

---

## 10. License & Academic Attribution
Developed for University Final Examination evaluation. Built on modern web standards with care for clean code, readability, and donor safety.
