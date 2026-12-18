# Internal Announcement Management System

A full-stack internal enterprise announcement portal built with **Spring Boot**, **MongoDB Atlas**, and **React (Vite)**. The platform enables administrators to publish, schedule, update, hide, and delete company-wide announcements while ensuring employees view only active, non-expired notices through role-based access control (RBAC) and JWT authentication.

---

## Live Deployment Links

* **Frontend Application (Vercel):** https://internal-announcement-system-fronte.vercel.app
* **Backend API (Render):** https://internal-announcement-system.onrender.com

> **Note:** The backend is hosted on Render's free tier and may take 30–50 seconds to wake up on the initial request after periods of inactivity.

---

## Tech Stack

### Backend
* **Framework:** Java 21, Spring Boot 4
* **Security:** Spring Security, Stateless JWT Authentication (Access & Refresh Tokens), BCrypt Password Hashing
* **Database:** MongoDB Atlas (Spring Data MongoDB)
* **Validation & API Docs:** Jakarta Bean Validation, Springdoc OpenAPI (Swagger UI)
* **Containerization:** Multi-stage Docker build

### Frontend
* **Framework:** React 19, Vite
* **Routing & HTTP Client:** React Router DOM, Axios (with automatic Bearer token attachment and silent token refresh)
* **Styling:** Custom responsive CSS

---

## Project Architecture & Folder Structure

```text
Internal-Announcement-System/
├── Dockerfile                          # Multi-stage Docker build for backend deployment
├── .gitignore                          # Global Git ignore rules (.env, target/, node_modules/)
├── README.md                           # Project documentation
├── backend/                            # Spring Boot REST API
│   ├── pom.xml
│   ├── .env.example
│   └── src/main/
│       ├── resources/
│       │   └── application.properties
│       └── java/com/enterprise/announcement_portal/
│           ├── config/                 # AdminInitializer & OpenApiConfig
│           ├── controller/             # AuthController, AnnouncementController, AdminController
│           ├── dto/                    # Request, Response, and ApiResponse envelopes
│           ├── exception/              # GlobalExceptionHandler
│           ├── mapper/                 # Entity-to-DTO mappers
│           ├── model/                  # User, Announcement, Role enum
│           ├── repository/             # MongoDB repositories
│           ├── security/               # JwtService, JwtAuthenticationFilter, SecurityConfig
│           └── service/                # AuthService, AnnouncementService, UserService
└── frontend/                           # React + Vite SPA
    ├── package.json
    ├── vite.config.js
    ├── vercel.json                     # SPA client-side routing rewrite rules
    ├── .env.example
    └── src/
        ├── api/                        # Axios client & backend endpoint wrappers
        ├── auth/                       # AuthContext & RequireAuth route guard
        ├── components/                 # Layout, Modal, Toast, Field, Badges, Spinner, ErrorState
        ├── hooks/                      # Reusable useApi data-fetching hook
        ├── pages/                      # Login, Register, EmployeeDashboard, Admin pages
        └── utils/                      # Date formatting & RBAC permission helpers
```

---

## User Roles & Permissions

The system enforces role-based access control on both the Spring Security backend and React frontend routes:

| Feature / Capability | `EMPLOYEE` | `ADMIN` |
| :--- | :---: | :---: |
| Self-register an account (`/api/auth/register`) | Yes | Yes |
| Login & refresh JWT session | Yes | Yes |
| View active, non-expired announcements (`/announcements`) | Yes | Yes |
| View all announcements including hidden & expired | No | Yes |
| Create new announcements with expiry date | No | Yes |
| Edit announcement title, description, or expiry date | No | Yes |
| Toggle announcement visibility (`Active` / `Hidden`) | No | Yes |
| Delete announcements permanently | No | Yes |
| View Admin Dashboard statistics & manage system users | No | Yes |

### Default Seeded Admin Account
On initial startup, `AdminInitializer` automatically creates an administrator account if none exists:
* **Email:** `admin@enterprise.com`
* **Password:** `Admin@12345`

---

## REST API Endpoints

All responses follow a standardized `ApiResponse<T>` JSON envelope (`{ success, message, data, timestamp }`). Protected endpoints require the `Authorization: Bearer <accessToken>` header.

### 1. Authentication (`/api/auth`) — Public
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Registers a new user with `EMPLOYEE` role and returns JWT tokens |
| `POST` | `/api/auth/login` | Authenticates user credentials and returns `accessToken` + `refreshToken` |
| `POST` | `/api/auth/refresh` | Issues a new token pair using a valid refresh token |

### 2. Announcements (`/api/announcements`) — Protected
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/announcements/active` | `EMPLOYEE`, `ADMIN` | Fetches only active (`active: true`) and non-expired announcements |
| `GET` | `/api/announcements` | `ADMIN` | Fetches all announcements (active, hidden, and expired) |
| `POST` | `/api/announcements` | `ADMIN` | Creates a new announcement (`title`, `description`, `expiryDate`) |
| `PUT` | `/api/announcements/{id}` | `ADMIN` | Updates an existing announcement |
| `PATCH` | `/api/announcements/{id}/visibility` | `ADMIN` | Toggles announcement visibility (`{ "active": true/false }`) |
| `DELETE` | `/api/announcements/{id}` | `ADMIN` | Deletes an announcement |

### 3. Admin Management (`/api/admin`) — Protected
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | `ADMIN` | Returns summary metrics for users and announcements |
| `GET` | `/api/admin/users` | `ADMIN` | Lists all registered users (excluding password hashes) |
| `POST` | `/api/admin/users` | `ADMIN` | Creates a new `EMPLOYEE` or `ADMIN` user account |

---

## MongoDB Collections

### 1. `users` Collection
| Field | Type | Description |
| :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary unique identifier |
| `name` | `String` | Full name of the user |
| `email` | `String` | Unique lowercase email address (indexed) |
| `password` | `String` | BCrypt-hashed password |
| `roles` | `Set<Role>` | Assigned roles (`EMPLOYEE`, `ADMIN`) |
| `createdAt` | `Instant` | Account creation timestamp |

### 2. `announcements` Collection
| Field | Type | Description |
| :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary unique identifier |
| `title` | `String` | Announcement headline (max 150 chars) |
| `description` | `String` | Detailed announcement body (max 2000 chars) |
| `expiryDate` | `LocalDate` | Date after which the notice expires automatically |
| `active` | `boolean` | Visibility flag controlled by admins (`true` = visible, `false` = hidden) |
| `createdBy` | `String` | Email of the administrator who created the notice |
| `createdAt` | `Instant` | Creation timestamp |
| `updatedAt` | `Instant` | Last modification timestamp |

---

## Local Setup & Installation

### Prerequisites
* **Java 21+** and **Maven** (or included `./mvnw` wrapper)
* **Node.js 20+** and **npm**
* **MongoDB Atlas** connection URI

### 1. Clone the Repository
```bash
git clone https://github.com/Tanushree-del/Internal-Announcement-System.git
cd Internal-Announcement-System
```

### 2. Backend Setup (`backend/`)
1. Navigate to `backend/` and create a `.env` file based on `.env.example`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/announcement_db?retryWrites=true&w=majority
   JWT_SECRET=YourSecureSecretKeyAtLeast32CharactersLong
   ADMIN_EMAIL=admin@enterprise.com
   ADMIN_PASSWORD=Admin@12345
   CORS_CONFIG=http://localhost:5173
   ```
2. Run the Spring Boot application:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```
   The backend server starts at `http://localhost:8080` (Swagger UI at `http://localhost:8080/swagger-ui/index.html`).

### 3. Frontend Setup (`frontend/`)
1. Navigate to `frontend/` and create a `.env` file based on `.env.example`:
   ```env
   VITE_API_BASE_URL=http://localhost:8080
   ```
2. Install dependencies and start the Vite development server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   The frontend application starts at `http://localhost:5173`.
