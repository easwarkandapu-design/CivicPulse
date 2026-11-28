# CivicPulse – Smart Civic Issue Management System

A full-stack civic issue management platform built with React, Django REST Framework and PostgreSQL.

## Stack
- React 18 + Vite + React Router + Framer Motion + Recharts
- Django 5 + Django REST Framework + SimpleJWT
- PostgreSQL 16, Docker Compose

## Quick start

### 1. Start PostgreSQL
```bash
docker compose up -d db
```

### 2. Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py makemigrations accounts civic
python manage.py migrate
python manage.py seed_workspaces
python manage.py createsuperuser
python manage.py runserver
```
API: http://localhost:8000/api/  | Admin: http://localhost:8000/admin/

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Frontend: http://localhost:5173

## Demo flow
Register a citizen account, log in, select a workspace and submit a complaint. Admin users can use Django admin or the admin API to assign departments and update status. The dashboard uses the authenticated API and gracefully displays an empty state until data exists.

## Roles
- `CITIZEN`: submit and view own complaints.
- `STAFF`: view complaints assigned to their department and update progress.
- `ADMIN`: manage all complaints, departments and workspaces.

## Quality and production notes
- JWT access/refresh authentication; refresh token rotation and blacklist enabled.
- Object-level queryset filtering prevents citizens from reading other citizens' complaints.
- Status changes are recorded in an audit trail.
- API pagination, filtering, search, validation and permission checks are enabled.
- For production: set strong secrets, HTTPS, secure cookies, allowed hosts, CORS origins, object storage, email/SMS provider, Redis-backed Channels, backups, monitoring and CI/CD. The included notification feed is persisted/in-app polling; external push delivery requires provider credentials.

### Seed standard cities and departments
After migrations run:
```bash
python manage.py seed_workspaces
```
This creates Hyderabad, Bangalore, Delhi and Mumbai, with starter departments. The citizen registration endpoint intentionally does not allow self-assignment of privileged roles.
