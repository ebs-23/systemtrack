# SysTrack IT — Computer Inventory Management System

An internal corporate IT asset management platform built with **Next.js (App Router)**, **Django REST Framework**, and **PostgreSQL**. Administrators can register company computers, track hardware specifications, associate systems with employees, manage assignments and returns, log maintenance & warranty dates, view live database-driven dashboard statistics, and export analytics.

---

## Project Structure

```text
computer-inventory/
├── backend/
│   ├── accounts/          # JWT authentication, staff permissions, admin user provisioning
│   ├── assignments/       # Computer-to-employee assignment lifecycle & asset returns
│   ├── config/            # Django settings, root URLs, pagination, error handling
│   ├── employees/         # Employee directory models, serializers, and REST APIs
│   ├── maintenance/       # Maintenance & warranty records with system date synchronization
│   ├── systems/           # Computer systems, dashboard aggregations, reports & API tests
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   └── .env               # Local environment variables (gitignored)
├── frontend/
│   ├── src/
│   │   ├── app/           # Next.js App Router pages (/, /login, /inventory, /systems/new, /systems/[id], /employees, /assignments, /maintenance, /reports, /settings)
│   │   ├── components/    # AppShell, SystemsTable, SystemForm, SystemDetailModal, StatCard, StatusBadge, ConfirmDialog, ToastProvider
│   │   ├── context/       # AuthContext (JWT session & automatic refresh)
│   │   └── services/      # Centralized REST API client (src/services/api.js)
│   ├── package.json
│   ├── .env.example
│   └── .env.local         # Local frontend API endpoint (gitignored)
├── .gitignore
└── README.md
```

---

## Major Components

1. **PostgreSQL Data Layer (`employees`, `systems`, `assignments`, `maintenance`)**:
   - `System`: Auto-generates unique sequential `system_id` (`SYS-0001`), enforces unique `asset_number` and `serial_number`, and stores hardware/OS specs, status (`Assigned`, `Available`, `Under Maintenance`), purchase, warranty, and last maintenance dates.
   - `Employee`: Stores unique `employee_id`, `email`, `name`, `department`, and `designation`.
   - `Assignment`: Foreign-key link between `System` and `Employee` tracking active vs. returned allocations, `assigned_date`, `returned_date`, `office_location`, and `remarks`.
   - `MaintenanceRecord`: Foreign-key link to `System` tracking service type, date, technician, cost, status, and notes, automatically synchronizing `System.last_maintenance_date`.
2. **Django REST Framework API & Security (`accounts`, `config`)**:
   - JWT authentication (`djangorestframework-simplejwt`) with refresh token rotation & blacklisting.
   - `IsStaffAdministrator` permission class protects all inventory, employee, assignment, maintenance, dashboard, and report endpoints (`401 Unauthorized` / `403 Forbidden` for unauthorized access).
   - Configured CORS (`django-cors-headers`) and environment-driven database credentials via `python-dotenv`.
3. **Next.js App Router Frontend (`frontend/src`)**:
   - Responsive corporate dashboard with sidebar navigation, KPI cards, department/OS/warranty breakdowns, and a full-featured table (search, department & status filters, sorting, pagination, quick-view modal, edit page, and confirmation-guarded deletion).
   - Unified Computer Registration Form (`SystemForm`) covering Computer, Employee, Assignment, and Maintenance sections in one atomic REST transaction.

---

## REST API Reference

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/login/` | Authenticate administrator and receive JWT tokens |
| `POST` | `/api/auth/refresh/` | Refresh JWT access token |
| `POST` | `/api/auth/logout/` | Blacklist refresh token on sign-out |
| `GET` / `PATCH` | `/api/auth/me/` | Retrieve or update current administrator profile |
| `POST` | `/api/auth/change-password/` | Rotate administrator password |
| `GET` | `/api/dashboard/` | Dynamic PostgreSQL-aggregated dashboard KPIs & breakdowns |
| `GET` | `/api/systems/` | List/search/filter/sort/paginate registered systems |
| `POST` | `/api/systems/` | Register a new system (with optional employee/assignment/maintenance) |
| `GET` | `/api/systems/{id}/` | Retrieve individual system with assignment & maintenance histories |
| `PUT` / `PATCH` | `/api/systems/{id}/` | Update system, assignment, employee, or maintenance info |
| `DELETE` | `/api/systems/{id}/` | Delete system record |
| `GET` / `POST` | `/api/employees/` | List or register employees |
| `GET` / `PUT` / `PATCH` / `DELETE` | `/api/employees/{id}/` | Manage individual employee |
| `GET` / `POST` | `/api/assignments/` | List or create system-to-employee assignments |
| `POST` | `/api/assignments/{id}/return_asset/` | Mark assignment returned and set system to Available |
| `GET` / `POST` | `/api/maintenance/` | List or log maintenance records |
| `GET` | `/api/reports/` | Aggregated manufacturer, department, warranty, and cost analytics |
| `GET` | `/api/health/` | Public health check verifying API and PostgreSQL connectivity |

---

## Ubuntu Linux Setup & Run Instructions

### 1. Install System Packages (Run in your system terminal)
```bash
sudo apt update && sudo apt install -y postgresql postgresql-contrib libpq-dev python3-venv python3-pip nodejs npm
```

### 2. Configure PostgreSQL Database and User
```bash
sudo systemctl enable --now postgresql
sudo -u postgres psql -c "CREATE USER inventory_user WITH PASSWORD 'inventory_dev_pass';"
sudo -u postgres psql -c "CREATE DATABASE computer_inventory OWNER inventory_user;"
sudo -u postgres psql -c "ALTER USER inventory_user CREATEDB;"
```

### 3. Configure & Start the Django Backend (`computer-inventory/backend/`)
```bash
cd computer-inventory/backend

# Create and activate Python virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install Python dependencies
pip install --upgrade pip
pip install -r requirements.txt

# Configure environment variables (edit credentials if customized)
cp .env.example .env

# Run PostgreSQL migrations & provision initial administrator account
python manage.py migrate
python manage.py ensure_admin

# Run automated REST API test suite against PostgreSQL
python manage.py test

# Start Django development server on http://127.0.0.1:8000
python manage.py runserver 127.0.0.1:8000
```

### 4. Configure & Start the Next.js Frontend (`computer-inventory/frontend/`)
Open a new terminal window:
```bash
cd computer-inventory/frontend

# Install Node.js dependencies
npm install

# Configure frontend API URL
cp .env.example .env.local

# Start Next.js development server on http://localhost:3000
npm run dev
```

### 5. Sign In
Open `http://localhost:3000` in your browser and sign in with the administrator credentials configured in `backend/.env` (default seeded account: username `admin`, password `Admin@Inventory2026!`). Change the default password immediately via **Settings** in production.
