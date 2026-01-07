# Young English Learners (YEL) - Educational Platform

An interactive educational platform for young English learners with AI-powered grammar checking and speech evaluation.

## 🚀 Tech Stack

### Frontend
- **React 19.1.0** - UI Framework
- **Vite 6.3.4** - Build Tool
- **React Router 7.6.3** - Navigation
- **Bootstrap 5.3.7** - UI Components
- **Material-UI 7.0.2** - Component Library
- **Axios 1.10.0** - HTTP Client
- **Framer Motion 12.23.13** - Animations

### Backend
- **Django 5.2** - Web Framework
- **Django REST Framework 3.16.0** - API
- **Knox 5.0.2** - Authentication
- **PostgreSQL/SQLite** - Database
- **Gunicorn 23.0.0** - WSGI Server
- **CORS Headers 4.7.0** - Cross-Origin Support

## 📋 Prerequisites

- **Python 3.11+**
- **Node.js 18+** and npm/yarn
- **Git**
- **FFmpeg** (for audio processing)

## 🔧 Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd YEL_MAIN
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv env

# Activate virtual environment
# On macOS/Linux:
source env/bin/activate
# On Windows:
# env\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file from example
cp .env.example .env
# Edit .env with your configuration

# Run migrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Run development server
python manage.py runserver
```

Backend will be available at: `http://127.0.0.1:8000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from project root)
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend will be available at: `http://localhost:5173`

## 🌐 Environment Variables

### Backend (.env)

Create a `.env` file in the `backend/` directory:

```env
SECRET_KEY=your-django-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database
DATABASE_URL=sqlite:///db.sqlite3

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

# API Keys (if using)
ELEVENLABS_API_KEY=your-api-key
ELEVENLABS_VOICE_ID=your-voice-id

# Email
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
```

## 📦 Project Structure

```
YEL_MAIN/
├── backend/                    # Django backend
│   ├── api/                   # API endpoints
│   ├── users/                 # User management
│   ├── speech_evaluator/      # Speech evaluation
│   ├── auth/                  # Authentication settings
│   ├── manage.py
│   └── requirements.txt
├── frontend/                   # React frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── App.jsx           # Main app component
│   │   └── main.jsx          # Entry point
│   ├── public/               # Static assets
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## 🎯 Available Scripts

### Backend

```bash
# Run development server
python manage.py runserver

# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run tests
python manage.py test

# Collect static files
python manage.py collectstatic
```

### Frontend

```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## 🚀 Deployment

### Backend (Render/Railway/Heroku)

1. Update `ALLOWED_HOSTS` in settings
2. Set `DEBUG=False`
3. Configure PostgreSQL database
4. Set environment variables
5. Run `python manage.py collectstatic`
6. Deploy using platform CLI or Git

### Frontend (Vercel/Netlify)

1. Connect your Git repository
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Add environment variables
5. Deploy

## 📚 Key Features

- ✅ Interactive grammar exercises
- ✅ Speech evaluation and feedback
- ✅ AI-powered sentence checking
- ✅ Multiple learning modules (Nouns, Verbs, Adjectives, Adverbs, etc.)
- ✅ Progress tracking
- ✅ User authentication
- ✅ Real-time feedback with animations
- ✅ Audio pronunciation support

## 🛠️ Development

### Adding a New Component

1. Create component in `frontend/src/components/`
2. Add route in `frontend/src/App.jsx`
3. Create backend API endpoint if needed
4. Update backend URLs

### Database Changes

```bash
# After modifying models
python manage.py makemigrations
python manage.py migrate
```

## 🐛 Troubleshooting

### Common Issues

**CORS Errors:**
- Ensure `CORS_ALLOWED_ORIGINS` in backend settings includes your frontend URL
- Check that `django-cors-headers` is installed and configured

**Audio Not Playing:**
- Verify FFmpeg is installed
- Check file paths in public directory
- Ensure browser autoplay policy allows audio

**Database Errors:**
- Run migrations: `python manage.py migrate`
- Check database connection settings

**Port Already in Use:**
```bash
# Backend (default 8000)
python manage.py runserver 8001

# Frontend (default 5173)
npm run dev -- --port 3000
```

## 📄 License

[Your License Here]

## 👥 Contributors

[Your Name/Team]

## 📞 Support

For issues and questions, please open an issue on GitHub.

---

Made with ❤️ for Young English Learners

