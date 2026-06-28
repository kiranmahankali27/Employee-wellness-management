# Employee Wellness Management Platform

This project is a full-stack wellness portal built with:
- Frontend: Angular
- Backend: Python + Flask REST APIs
- Database: MySQL via SQLAlchemy
- Deployment: Docker Compose with Nginx

## Project Structure

- `frontend/`: Angular application for registration, login, and wellness dashboard
- `backend/`: Flask REST API with MySQL models and seeded wellness data
- `Library.py`: Existing file in workspace (left unchanged)

## Features Implemented

- Registration page with:
  - Name, email, password, confirm password
  - Real-time validation and password strength indicator
  - Password requirements text
  - Redirect to login on success
- Login page with:
  - Email and password fields
  - Validation and clear error messages
  - Forgot password link placeholder
- Wellness dashboard with:
  - Wellness program repository
  - Personalized recommendations
  - Challenges and incentives
  - Events/webinars listing
- Clean, responsive UI:
  - Focus styles, hover effects, mobile layout handling
  - Branded gradient backgrounds and modern cards

## Backend API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/programs`
- `GET /api/recommendations`
- `GET /api/challenges`
- `GET /api/events`

## Setup Instructions

### Prerequisites

1. Install Node.js 18+ (npm included)
2. Install Python 3.10+
3. Install and run MySQL 8+
4. Create database:

```sql
CREATE DATABASE employee_wellness;
```

### Backend Setup

1. Open terminal in `backend/`
2. Create venv and activate:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

3. Install dependencies:

```powershell
pip install -r requirements.txt
```

4. Configure environment variables:
- Copy `.env.example` values into your shell or preferred env setup
- Make sure `DATABASE_URL` points to your MySQL username/password

5. Run Flask API:

```powershell
python run.py
```

Backend starts at `http://127.0.0.1:5001`

### Frontend Setup

1. Open terminal in `frontend/`
2. Install dependencies:

```powershell
npm install
```

3. Run Angular app:

```powershell
npm start
```

Frontend starts at `http://localhost:4200`

## Docker Setup

1. Copy the root env template and adjust values if needed:

```powershell
copy .env.example .env
```

2. Start the full stack:

```powershell
docker compose up --build
```

3. Open the app:

```text
http://localhost:3000
```

## Notes

- Login returns a mock token for demo flow.
- Seed data is inserted automatically on first backend startup.
- CORS is enabled for local frontend-backend communication.
- Frontend Docker traffic uses the Nginx `/api` proxy so the app works on other systems without changing source URLs.
