# Quick Setup Guide - Young English Learners

## For New Developers Setting Up on Another Device

### Step 1: Install Prerequisites

#### macOS
```bash
# Install Homebrew (if not installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Python 3.11
brew install python@3.11

# Install Node.js
brew install node

# Install FFmpeg (for audio processing)
brew install ffmpeg

# Verify installations
python3 --version
node --version
npm --version
ffmpeg -version
```

#### Windows
1. Download and install [Python 3.11+](https://www.python.org/downloads/)
2. Download and install [Node.js 18+](https://nodejs.org/)
3. Download and install [Git](https://git-scm.com/download/win)
4. Download and install [FFmpeg](https://ffmpeg.org/download.html)

#### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install python3.11 python3-pip python3-venv nodejs npm ffmpeg git
```

---

### Step 2: Clone the Repository

```bash
git clone <your-repository-url>
cd YEL_MAIN
```

---

### Step 3: Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python3 -m venv env

# Activate virtual environment
source env/bin/activate  # macOS/Linux
# OR
env\Scripts\activate     # Windows

# Install all dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Edit .env file with your settings (use nano, vim, or any text editor)
nano .env

# Run database migrations
python manage.py migrate

# Create admin user
python manage.py createsuperuser

# Start backend server
python manage.py runserver
```

**Backend URL:** `http://127.0.0.1:8000`

---

### Step 4: Frontend Setup (New Terminal)

```bash
# Navigate to frontend (from project root)
cd frontend

# Install all dependencies
npm install

# Start development server
npm run dev
```

**Frontend URL:** `http://localhost:5173`

---

### Step 5: Verify Everything Works

1. Open browser: `http://localhost:5173`
2. Backend API: `http://127.0.0.1:8000/admin`
3. Test login and features

---

## Common Commands Reference

### Backend Commands
```bash
# Always activate virtual environment first
source backend/env/bin/activate  # macOS/Linux
backend\env\Scripts\activate     # Windows

# Start server
python manage.py runserver

# Make migrations after model changes
python manage.py makemigrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Install new package
pip install package-name
pip freeze > requirements.txt  # Update requirements
```

### Frontend Commands
```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Install new package
npm install package-name
```

---

## Troubleshooting

### "Command not found: python"
Use `python3` instead of `python`

### "Module not found"
```bash
# Reinstall dependencies
pip install -r requirements.txt
```

### "Port already in use"
```bash
# Backend - use different port
python manage.py runserver 8001

# Frontend - use different port
npm run dev -- --port 3000
```

### CORS Errors
Update `backend/auth/settings.py`:
```python
CORS_ALLOWED_ORIGINS = [
    'http://localhost:5173',  # Your frontend URL
    'http://127.0.0.1:5173',
]
```

### Audio Files Not Playing
- Ensure FFmpeg is installed: `ffmpeg -version`
- Check that audio files are in `frontend/public/` directory

---

## Project URLs

- **Frontend:** http://localhost:5173
- **Backend API:** http://127.0.0.1:8000
- **Admin Panel:** http://127.0.0.1:8000/admin

---

## Need Help?

1. Check README.md for detailed documentation
2. Review error messages carefully
3. Ensure all prerequisites are installed
4. Verify environment variables in `.env`
5. Check that both servers are running

---

## Production Deployment Checklist

- [ ] Set `DEBUG=False` in backend settings
- [ ] Update `ALLOWED_HOSTS` in backend
- [ ] Configure production database (PostgreSQL)
- [ ] Set secure `SECRET_KEY`
- [ ] Enable HTTPS
- [ ] Upload assets to CDN
- [ ] Run `python manage.py collectstatic`
- [ ] Set up environment variables on hosting platform
- [ ] Test all features in production

