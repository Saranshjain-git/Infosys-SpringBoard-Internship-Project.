# PolicyGPT AI - Intelligent Government Policy & Schemes API

PolicyGPT is a secure, high-performance Node.js, Express, and MongoDB backend platform designed to provide real-time policy intelligence, scheme discovery, and application management for Citizens and Government Officers.

---

## 🏗️ Architecture & MVC Structure

This backend conforms strictly to the **MVC (Model-View-Controller)** pattern:

```text
backend/
├── config/             # Connection configurations (MongoDB, Redis, Mail)
├── controllers/        # Business logic controllers
├── middleware/         # Security, Rate Limiter, Multer Upload, error handling
├── models/             # 12 Mongoose Schemas (User, Policy, Scheme, Application, AuditLog, etc.)
├── routes/             # RESTful API routing mapping
├── services/           # Nodemailer HTML template triggers
├── uploads/            # Multer file storage (Citizen docs and exported reports)
├── utils/              # Token creation, OTP generator, PDF & Excel compile utilities
├── validations/        # express-validator sanitation schemas
├── app.js              # Express app setup and middleware registration
├── server.js           # Server startup, database check and seeder
└── package.json        # Node.js dependencies
```

---

## 🛠️ Technology Stack & Dependencies

*   **Runtime Environment:** Node.js
*   **Web Framework:** Express.js
*   **Database:** MongoDB & Mongoose ORM
*   **Caching & OTP Store:** Redis (with local fallback memory engine)
*   **Security & Hashing:** Helmet, CORS, bcryptjs, express-rate-limit
*   **Authentication:** Stateless JWT Access/Refresh tokens
*   **File Uploads:** Multer (Supporting PDF, Image, and Excel formats)
*   **Report Compilation:** ExcelJS, PDFKit
*   **Email Transporter:** Nodemailer (SMTP with secure fallback to Console logging)

---

## ⚙️ Environment Configuration

Create a `.env` file in the `backend/` directory using `.env.example` as a template:

```ini
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/policygpt

# Redis (falls back to local memory if left empty)
REDIS_URL=redis://localhost:6379

# JWT Expiry Settings
JWT_ACCESS_SECRET=your_super_secret_access_key
JWT_REFRESH_SECRET=your_super_secret_refresh_key
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Nodemailer SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_gmail_app_password
FROM_EMAIL=noreply@policygpt.gov.in
```

---

## 🚀 Getting Started

### 1. Install Backend Dependencies
Navigate to the backend directory and install:
```bash
cd backend
npm install
```

### 2. Start the Backend Server (Dev Mode)
To run the server locally with auto-reload:
```bash
npm run dev
```

On start, the server connects to MongoDB/Redis and triggers `seedData()`, which pre-populates all baseline policies and schemes matching the frontend mock design!

---

## 📋 API Endpoints Reference

### 🔐 Authentication (`/api/auth`)
| Method | Endpoint | Description | Access |
|:---|:---|:---|:---|
| `POST` | `/register` | Register Citizen or Officer (status Inactive) | Public |
| `POST` | `/verify-otp` | Verify 6-digit OTP to activate account | Public |
| `POST` | `/resend-otp` | Resend verification OTP code | Public |
| `POST` | `/login` | Log in with password, returns access/refresh JWT | Public |
| `POST` | `/refresh-token` | Submit Refresh Token to get a new Access Token | Public |
| `POST` | `/forgot-password` | Send reset link via email | Public |
| `POST` | `/reset-password/:token`| Save new password using active token | Public |
| `POST` | `/logout` | Log out user and record audit log | Private |

### 📑 Policies (`/api/policies`)
| Method | Endpoint | Description | Access |
|:---|:---|:---|:---|
| `GET` | `/` | Fetch published policies with filters | Public |
| `GET` | `/saved` | Get user bookmarked policies | Citizen |
| `GET` | `/:id` | Get details of a single policy (increments views) | Public |
| `POST` | `/search` | Search policies & log query in SearchHistory | Public/Private |
| `POST` | `/compare` | Compare multiple policies side-by-side | Public |
| `POST` | `/check-eligibility`| Check dynamic eligibility against filters | Public |
| `POST` | `/:id/save` | Add policy to citizen bookmarks | Citizen |
| `DELETE`| `/:id/unsave` | Remove policy from citizen bookmarks | Citizen |
| `POST` | `/manage` | Create a new policy (Draft status) | Officer/Admin |
| `PUT` | `/manage/:id` | Update policy metadata | Officer/Admin |
| `DELETE`| `/manage/:id` | Delete policy | Officer/Admin |
| `PATCH` | `/manage/:id/publish`| Publish draft policy | Officer/Admin |

### ⚙️ Schemes (`/api/schemes`)
| Method | Endpoint | Description | Access |
|:---|:---|:---|:---|
| `GET` | `/` | Fetch all open/closed schemes | Public |
| `GET` | `/:id` | Get details of a scheme | Public |
| `POST` | `/manage` | Create scheme | Officer/Admin |
| `PUT` | `/manage/:id` | Edit scheme details | Officer/Admin |
| `DELETE`| `/manage/:id` | Delete scheme | Officer/Admin |

### 📁 Applications (`/api/applications`)
| Method | Endpoint | Description | Access |
|:---|:---|:---|:---|
| `POST` | `/apply/:schemeId` | Submit scheme application with uploaded documents | Citizen |
| `GET` | `/my-applications` | Get active applications submitted by current citizen | Citizen |
| `GET` | `/manage` | Get all applications with filter options | Officer/Admin |
| `PATCH` | `/manage/:id` | Update status (Approved/Rejected) and add remarks | Officer/Admin |

### 📊 Reports & Exports (`/api/reports`)
| Method | Endpoint | Description | Access |
|:---|:---|:---|:---|
| `POST` | `/export/pdf` | Export applications summary to PDF | Officer/Admin |
| `POST` | `/export/excel` | Export applications summary to Excel sheet | Officer/Admin |
| `GET` | `/` | List all historical reports generated | Officer/Admin |

---

## 🛡️ Security Features
1.  **Rate Limiting:** Prevents API spamming and authentication brute forcing.
2.  **Helmet Integration:** Sets security headers to block Clickjacking, XSS, and sniff attacks.
3.  **Role-Based Access Control:** Validates user claims prior to accessing admin/officer actions.
4.  **Audit Logs:** Records sensitive actions (logins, status changes, creation, report exports).
