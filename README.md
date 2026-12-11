# Scam Checker Pro

A full-stack application for detecting scams via AI-powered analysis of text, URLs, and applications. The system combines a FastAPI backend with Supabase integration, n8n workflow automation, and a modern React frontend with 3D visualizations.

## Overview

Scam Checker Pro provides real-time scam detection through multiple channels: website input, URL analysis, and APK file scanning. The platform leverages NVIDIA AI models for content analysis, Supabase for backend services, and n8n for workflow automation of investigation tasks.

## Key Features

- **AI-Powered Scam Detection**: NVIDIA model-based analysis of text and URLs
- **APK File Scanning**: Detect malicious applications via backend scanning pipeline
- **n8n Workflow Automation**: Automated investigation tasks via n8n webhooks
- **Supabase Integration**: Authentication, database, and storage services
- **Telegram Bot Integration**: Receive scam alerts and results via Telegram
- **Real-time Reporting**: Submit and view scam reports with API keys
- **3D Visualizations**: Interactive Three.js displays in the frontend
- **Responsive Design**: Mobile-friendly interface with TailwindCSS

## Tech Stack

### Frontend

- **React 19** with React Router DOM
- **Vite** build tool with HMR
- **TailwindCSS 4** for styling
- **Three.js** for 3D graphics and visualizations
- **GSAP** for animations
- **React Spring** for physics-based animations
- **styled-components** / CSS modules for component styling

### Backend

- **FastAPI** (Python 3.11+) for API endpoints
- **Supabase** Postgres database and authentication
- **SQLCipher / Postgres extensions** for data security
- **n8n** integration via webhooks for workflow automation
- **Pydantic** for request validation and settings management
- **Cryptography** for hashing and secure storage

### Infrastructure

- **Docker** (optional) for containerized deployment
- **Ngrok** for local webhook tunneling
- **Git** for version control

## Prerequisites & Local Setup

1. **Clone the repository**

   ```bash
   git clone <repo-url>
   cd comm
   ```

2. **Install dependencies**

   ```bash
   # Frontend
   cd frontend
   npm install

   # Backend
   cd ../backend
   pip install -r requirements.txt
   ```

3. **Configure environment variables**

   Copy the example environment files and fill in the required keys:

   ```bash
   # Backend - copy and edit
   cp backend/.env.example backend/.env
   # Edit backend/.env with your values:
   #   SUPABASE_URL=your-supabase-project-url
   #   SUPABASE_SERVICE_KEY=your-supabase-service-key
   #   N8N_WEBHOOK_URL=your-n8n-webhook-url
   #   N8N_API_KEY=your-n8n-api-key
   #   NVIDIA_API_KEY=your-nvidia-api-key
   #   HASH_SALT=your-random-salt-value
   #   CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   #   HOURLY_LIMIT=30
   #   DAILY_LIMIT=100
   #   GLOBAL_DAILY_NVIDIA_CAP=300
   #   REPORT_API_KEY=your-report-api-key

   # Frontend - copy and edit
   cp frontend/.env.example frontend/.env
   # Edit frontend/.env with your values:
   #   VITE_API_BASE_URL=http://localhost:8000
   #   VITE_TELEGRAM_BOT_URL=https://t.me/YourBot
   ```

4. **Start the development servers**

   ```bash
   # From the root directory
   npm run dev  # or: cd frontend && npm run dev
   
   # Backend separately
   cd backend
   uvicorn main:app --reload --port 8000
   ```

5. **Optional: ngrok for webhooks**

   If using n8n webhooks, start ngrok to expose the backend:

   ```bash
   ngrok http 8000
   # Use the forwarding URL to set N8N_WEBHOOK_URL in backend/.env
   ```

## Project Structure

```
comm/
├── .gitignore              # Git ignore rules (env files, node_modules, builds)
├── README.md               # This file
├── architecture-diagram.html  # System architecture diagram
├── backend/                # FastAPI backend
│   ├── .env               # REAL SECRETS - never committed (gitignored)
│   ├── .env.example       # Placeholder variables for new setup
│   ├── main.py            # Entry point and FastAPI app
│   ├── config.py          # Configuration and settings
│   ├── supabase_client.py # Supabase DB/client integration
│   ├── n8n_client.py      # n8n workflow API client
│   ├── core.py            # Core logic (hashing, validation)
│   ├── requirements.txt   # Python dependencies
│   ├── schemas/           # SQLAlchemy models and Pydantic schemas
│   ├── migrations/        # Supabase database migrations
│   ├── tests/             # Test suite
│   └── detection/         # APK scanning module
├── frontend/               # React Vite frontend
│   ├── .env               # Client-side env (API URLs, feature flags)
│   ├── .env.example       # Placeholder variables for new setup
│   ├── package.json       # Dependencies and scripts
│   ├── vite.config.ts     # Vite configuration
│   ├── src/
│   │   ├── main.tsx       # Application entry point
│   │   ├── app.tsx        # Root component
│   │   ├── pages/         # Page components
│   │   ├── components/    # UI components
│   │   ├── libs/          # Utility libraries
│   │   ├── hooks/         # Custom React hooks
│   │   └── styles/        # Global styles and CSS
│   └── .next/             # Build output (gitignored)
└── .supabase/              # Supabase configuration
    └── migrations/          # Database schema migrations
```

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `SUPABASE_URL` | Supabase project URL | `https://xyz.supabase.co` |
| `SUPABASE_SERVICE_KEY` | Service role JWT key (backend only) | `eyJhbGci...` |
| `N8N_WEBHOOK_URL` | n8n webhook endpoint | `https://abc.ngrok.io/webhook/scan` |
| `N8N_API_KEY` | n8n API authentication | `your-key-here` |
| `NVIDIA_API_KEY` | NVIDIA AI API key | `nvapi-...` |
| `HASH_SALT` | Salt for password/hash encoding | `random-salt-string` |
| `CORS_ORIGINS` | Allowed CORS origins (comma-separated) | `http://localhost:5173,http://127.0.0.1:5173` |
| `HOURLY_LIMIT` | Rate limit per hour | `30` |
| `DAILY_LIMIT` | Rate limit per day | `100` |
| `GLOBAL_DAILY_NVIDIA_CAP` | Global NVIDIA API daily cap | `300` |
| `REPORT_API_KEY` | API key for report submission | `your-key-here` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:8000` |
| `VITE_TELEGRAM_BOT_URL` | Telegram bot URL | `https://t.me/YourBot` |
| `VITE_USE_MOCK` | Use mock data mode | `false` or `true` |
| `VITE_REDESIGN` | Enable redesign flag | `true` |
| `VITE_FF_HINDI` | Feature flag for Hindi language support | `false` or `true` |
| `VITE_FF_QR` | Feature flag for QR code scanning | `false` or `true` |
| `VITE_FF_HISTORY` | Feature flag for history view | `true` |

## Security Notes

- **Never commit `backend/.env`** - it is covered by `.gitignore`
- All secrets are loaded via `os.getenv()` - never hardcoded
- The `SUPABASE_SERVICE_KEY` is backend-only and should never reach the frontend
- n8n webhook URLs and API keys are configured via environment variables
- Generate a strong random `HASH_SALT` value for production use

## Development

- Run tests: `cd backend && pytest` or `cd frontend && npm run test`
- Lint: `cd frontend && npm run lint` (oxlint)
- Build frontend: `cd frontend && npm run build`
- API documentation: Visit `http://localhost:8000/docs` for auto-generated FastAPI docs