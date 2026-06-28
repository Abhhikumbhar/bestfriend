# Enterprise Human Resource Management System (HRMS) SaaS

An enterprise-grade, production-ready, SaaS-style Human Resource Management System (HRMS) built using a **FastAPI** backend and a **React 19 + TypeScript + Vite** frontend.

This platform provides full organizational control over worker directory profiles, departments hierarchy, check-ins/outs timesheets, vacation request balances, salary generation and ReportLab PDF payslip generation.

---

## 🏗️ Architecture & Clean Principles

This project follows **Clean Architecture** patterns, separating concerns strictly between layers:
- **Backend**:
  - `Main Entrypoint`: Setup FastAPI apps, global exception catches, CORS policies, static mounts, and SQLite/PostgreSQL lifespans.
  - `API v1 Router`: Handles routing, path definitions, parameters and tags.
  - `Services Layer`: Business logic validation, PDF reports generation, overlaps check.
  - `Repository Pattern`: Isolates SQLAlchemy query commands from API routes.
  - `Models / Schemas`: Persist database tables structures and validate input types (Pydantic v2).
  - `Security & Dependencies`: Encapsulates bcrypt hashes and JWT session role validation (RBAC).
- **Frontend**:
  - `Contexts / Hooks`: Encapsulates theme toggles, toast notifications, and JWT session states.
  - `Layouts / Navigation`: Role-based navigation drawers and mobile toggle menus.
  - `SaaS Views`: Interactive widgets mapping employees directories, check-in sheets, payroll cycle processor and CSV exports.

---

## 🛠️ Technology Stack

### Backend Stack
- **FastAPI**: Modern REST API framework.
- **SQLAlchemy (Async)**: Non-blocking data pool connections.
- **PostgreSQL**: Production-grade relational database.
- **Alembic**: Database migrations management.
- **ReportLab**: PDF document builder.
- **PyJWT & Bcrypt**: Encryption-grade tokens and password hashing.
- **Pytest**: Database testing suite.

### Frontend Stack
- **React 19 & Vite**: Fast developer hot reload and compilation bundler.
- **TypeScript**: Typed interface declarations.
- **Tailwind CSS**: HSL customized light/dark theme utilities.
- **React Router (v6)**: Secured private path checks.
- **Axios**: API client containing JWT automatic interceptors.
- **TanStack Query (v5)**: Clean data caching hooks.
- **React Hook Form & Zod**: Form validation schema structures.
- **Recharts**: Responsive visual charts.
- **Lucide Icons & Framer Motion**: UI design vector icons and animations.

---

## 📁 Monorepo Folder Structure

```
HREM/
├── backend/                  # FastAPI Application
│   ├── app/
│   │   ├── api/              # API Endpoints (v1) and deps
│   │   ├── core/             # DB, Config, Security settings
│   │   ├── models/           # SQLAlchemy database tables
│   │   ├── schemas/          # Pydantic validation structures
│   │   ├── repositories/     # Data access patterns
│   │   ├── services/         # Business services (e.g. PDF payrolls)
│   │   └── main.py           # App bootstrap entry
│   ├── tests/                # Pytest suites
│   ├── requirements.txt      # Python dependencies
│   └── Dockerfile            # Backend Docker instructions
├── frontend/                 # React Vite TypeScript
│   ├── src/
│   │   ├── assets/           # Media files
│   │   ├── components/       # UI fragments
│   │   ├── contexts/         # Theme, Toast, Auth context states
│   │   ├── layouts/          # Sticky sidebar framework
│   │   ├── pages/            # View pages (Employees, Payroll, etc.)
│   │   ├── services/         # Axios interceptor config
│   │   ├── types/            # TypeScript interfaces
│   │   ├── App.tsx           # Router navigation framework
│   │   ├── index.css         # Tailwind directives and HSL variables
│   │   └── main.tsx          # Render entrypoint
│   ├── package.json          # Node dependencies
│   ├── tailwind.config.js    # Utility classes mapping
│   ├── postcss.config.js     # CSS compilation config
│   ├── index.html            # Main template page
│   └── Dockerfile            # Frontend Nginx hosting Dockerfile
├── docker-compose.yml        # Multi-container startup composer
└── README.md                 # Project handbook
```

---

## ⚡ Quick Start & Installation

### Option 1: Docker Compose (Recommended)
Spin up the entire stack (Database, Backend, Frontend) with a single command:
```bash
docker-compose up --build
```
- **React Frontend**: Navigate to `http://localhost:5173`
- **FastAPI Backend**: Run queries or view swagger at `http://localhost:8000/docs`

### Option 2: Local Manual Startup

#### 1. Start Backend FastAPI Server
Ensure you have Python 3.13+ installed.
```bash
cd backend
python -m venv venv
# On Windows powershell:
.\venv\Scripts\Activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload
```
*Note: Local startup defaults to using a local sqlite database (`hrms.db`) automatically so it is fully runnable without any database configuration.*

#### 2. Start React Frontend
Ensure you have Node.js 20+ installed.
```bash
cd frontend
npm install
npm run dev
```

---

## 💡 Demo Login Credentials

Upon startup, the database automatically creates standard departments and seeds three demo user accounts with varying permission scopes:

| Role Authority | Login Email | Login Password | Access Permissions |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@example.com` | `admin123` | Full access, user status switches, and roles elevation. |
| **HR Manager** | `hr@example.com` | `hr1234` | Edit directories, allocate departments, trigger payrolls, approve leaves. |
| **Employee** | `employee@example.com` | `employee123` | Clock-in, vacations balances logs, payslips download, edit contacts. |

---

## 🧪 Running Automated Tests

Run pytests to confirm API security and JWT login controls:
```bash
cd backend
pytest
```

---

## 🛡️ Future SaaS Enhancements
- Integrations with cloud storage (AWS S3) for employee documents.
- Active directory sync integration (SSO / SAML).
- Webhook endpoints notifying third-party chat systems (Slack/Teams).
- Multi-tenant database migrations supporting multiple corporate clients.
