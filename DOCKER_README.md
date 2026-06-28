# Employee Wellness Management - Docker Setup Guide

## Prerequisites

- **Docker** (https://www.docker.com/products/docker-desktop)
- **Docker Compose** (included with Docker Desktop)
- **Git** (optional, for cloning)

---

## Quick Start (After Cloning)

### 1. Navigate to Project Root

```bash
cd 26SUB0721_U30
```

### 2. Build and Run Everything

```bash
cp .env.example .env
docker compose up --build
```

This will:
- Create and start MySQL database (port 3306)
- Build and start Flask backend (port 5001)
- Build and start Angular frontend via nginx (port 3000)
- Automatically seed the database with sample data
- Use values from the root `.env` file when you need to override ports, admin login, or SMTP settings

### 3. Access the Application

| Component | URL | Credentials |
|-----------|-----|-------------|
| **Frontend** | http://localhost:3000 | Register or use existing account |
| **Admin Login** | http://localhost:3000/admin-login | Email: `admin@pulsepointwellness.local` / Password: `Admin@12345` |
| **Backend API** | http://localhost:5001 | (used by frontend) |
| **MySQL Database** | localhost:3306 | User: `wellness_user` / Password: `wellness_password` / DB: `wellness_db` |

---

## View the Database

### Option 1: Using MySQL Client (Command Line)

```bash
mysql -h 127.0.0.1 -P 3306 -u wellness_user -p wellness_db
# When prompted, enter password: wellness_password

# Inside MySQL:
SHOW TABLES;
SELECT * FROM user;
SELECT * FROM wellness_event;
SELECT * FROM event_registration;
SELECT * FROM wellness_program;
```

### Option 2: Using MySQL GUI Client (Recommended)

Download and install **MySQL Workbench** or **DBeaver**:

**Connection Details:**
- Host: `127.0.0.1`
- Port: `3306`
- User: `wellness_user`
- Password: `wellness_password`
- Database: `wellness_db`

You'll see all tables and data with a nice UI.

---

## Database Tables (Auto-Created & Seeded)

| Table | Purpose |
|-------|---------|
| `user` | Employee accounts (name, email, password hash) |
| `user_preference` | Preferred wellness categories per user |
| `wellness_program` | Fitness programs (Yoga, Nutrition, etc.) |
| `wellness_challenge` | Challenges with progress tracking |
| `wellness_event` | Events (Online/In-Person) |
| `event_registration` | User registrations to events |
| `password_reset_token` | Password reset tokens with expiration |

---

## Important Configuration

Runtime defaults are in **docker-compose.yml**, and optional overrides can be placed in the root `.env` file:

```yaml
MySQL:
  - User: wellness_user
  - Password: wellness_password
  - Database: wellness_db

Backend:
  - Admin Email: admin@pulsepointwellness.local
  - Admin Password: Admin@12345
  - SMTP values are optional; if omitted, the app still works but emails are skipped
  - Frontend URL: http://localhost:3000

Frontend:
  - Runs on port 3000 (nginx reverse proxy to backend)
  - Automatically routes /api requests to backend
```

---

## Common Commands

### Stop all containers

```bash
docker compose down
```

### Stop and remove data (database reset)

```bash
docker compose down -v
```

### View logs

```bash
docker compose logs -f backend
docker compose logs -f mysql
```

### Rebuild after code changes

```bash
docker compose up --build
```

### Access backend shell

```bash
docker compose exec backend sh
```

### Access MySQL shell

```bash
docker compose exec mysql mysql -u wellness_user -p wellness_db
# Password: wellness_password
```

---

## Troubleshooting

### Ports Already in Use

If ports 3000, 5001, or 3306 are already in use:

Edit **docker-compose.yml** and change:

```yaml
ports:
  - "3000:80"    # Change to "3001:80" for frontend
  - "5001:5001"  # Change to "5002:5001" for backend
  - "3306:3306"  # Change to "3307:3306" for MySQL
```

### Database Not Seeding

Check backend logs:

```bash
docker-compose logs backend
```

The seed data loads automatically on app startup if tables are empty.

### Frontend Can't Connect to Backend

- Ensure backend is running: `docker compose ps`
- Check backend logs: `docker compose logs backend`
- Clear browser cache and refresh

---

## For Development (Without Docker)

If you want to run locally without Docker:

```bash
# Terminal 1 - Backend
cd backend
python app.py

# Terminal 2 - Frontend
cd frontend
npm start
```

Access at http://localhost:4200

(Note: Requires local MySQL installation for database)

---

## Uploading to GitLab

1. Initialize git repo (if not already):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```

2. Add GitLab remote:
   ```bash
   git remote add origin https://gitlab.com/your-username/project-name.git
   git branch -M main
   git push -u origin main
   ```

3. On another system, clone and run:
   ```bash
   git clone https://gitlab.com/your-username/project-name.git
   cd project-name
  docker compose up --build
   ```

---

## Features Included

✅ Real-time password reset with email delivery  
✅ Welcome email on registration  
✅ Contact form sending to company email  
✅ Admin dashboard with user & event registration reports  
✅ Separate admin and employee login portals  
✅ Wellness programs, events, and challenges  
✅ Event registration with email confirmation  
✅ Automatic database seeding with sample data  
✅ MySQL persistent database  
✅ Proper CORS configuration  
✅ Production-ready nginx reverse proxy  

---

## Next Steps

1. Review and customize credentials in `docker-compose.yml`
2. Run `docker compose up --build`
3. Open http://localhost:3000
4. Test with admin login credentials
5. Check MySQL database to see tables and data

---

## Support

For issues:
- Check logs: `docker-compose logs -f`
- Ensure Docker & Docker Compose are installed
- Verify ports 3000, 5001, 3306 are available
- Clear Docker cache: `docker compose down -v && docker system prune`

