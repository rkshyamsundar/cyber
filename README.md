<div align="center">

# Scam Checker Pro

**Full-stack AI-powered scam detection platform for text, URLs, and APK files.**

![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Python_3.11%2B-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![n8n](https://img.shields.io/badge/n8n-Workflows-EA4B71?style=for-the-badge&logo=n8n&logoColor=white)

*Combines a FastAPI backend, Supabase database & auth, n8n webhook automation, NVIDIA AI models, and a React frontend.*

</div>

---

## ✨ Key Features

- **AI-Powered Scam Detection** — NVIDIA model-based analysis of suspicious text and URLs.
- **APK File Scanning** — Static scanning pipeline in the backend to detect malicious Android apps.
- **n8n Workflow Automation** — Automated investigation tasks triggered via n8n webhooks.
- **Supabase Integration** — Authentication, Postgres database, and storage services.
- **Telegram Bot Integration** — Receive scam alerts and analysis results directly via Telegram.
- **Real-Time Reporting** — Submit and view scam reports secured with API keys.
- **Interactive Visualizations** — Built with Three.js, GSAP, and TailwindCSS 4.
- **Responsive Design** — Mobile-friendly interface across desktop and phone screens.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19 · React Router DOM · Vite · TailwindCSS 4 · Three.js · GSAP · React Spring |
| **Backend** | FastAPI (Python 3.11+) · Pydantic · Cryptography |
| **Data & Auth** | Supabase (Postgres & Auth) · SQLCipher / Postgres extensions |
| **Automation & AI** | n8n Webhooks · NVIDIA AI Models · Telegram Bot |
| **Infrastructure** | Docker (optional) · ngrok (local webhook tunneling) · Git |

---

## 🚀 Prerequisites & Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/rkshyamsundar/cyber.git
cd cyber
```

### 2. Install dependencies

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
pip install -r requirements.txt
```

### 3. Configure environment variables

Copy the example `.env` files and fill in your keys:

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

**Backend (`backend/.env`):**
```env
SUPABASE_URL=your-supabase-project-url
SUPABASE_SERVICE_KEY=your-supabase-service-key
N8N_WEBHOOK_URL=your-n8n-webhook-url
N8N_API_KEY=your-n8n-api-key
NVIDIA_API_KEY=your-nvidia-api-key
HASH_SALT=your-random-salt-value
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
HOURLY_LIMIT=30
DAILY_LIMIT=100
GLOBAL_DAILY_NVIDIA_CAP=300
REPORT_API_KEY=your-report-api-key
```

**Frontend (`frontend/.env`):**
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_TELEGRAM_BOT_URL=https://t.me/YourBot
```

### 4. Start the development servers

```bash
# Terminal 1 — Frontend
cd frontend
npm run dev

# Terminal 2 — Backend
cd backend
uvicorn main:app --reload --port 8000
```

### 5. Optional: Expose webhooks with ngrok

If you are using n8n webhooks locally:

```bash
ngrok http 8000
# Copy the forwarding URL into N8N_WEBHOOK_URL in backend/.env
```

---

## 📂 Project Structure

```text
cyber/
├── backend/                 # FastAPI backend
│   ├── .env                 # Real secrets (gitignored)
│   ├── .env.example         # Environment variable template
│   ├── main.py              # Entry point and FastAPI app
│   ├── config.py            # Configuration and settings
│   ├── supabase_client.py   # Supabase DB/client integration
│   ├── n8n_client.py        # n8n workflow API client
│   ├── core.py              # Core logic (hashing, validation)
│   ├── requirements.txt     # Python dependencies
│   ├── schemas/             # Pydantic schemas and models
│   ├── migrations/          # Database migrations
│   ├── tests/               # Test suite
│   └── detection/           # APK scanning module
├── frontend/                # React + Vite frontend
│   ├── .env                 # Client-side env vars (gitignored)
│   ├── .env.example         # Environment variable template
│   ├── package.json         # Dependencies and scripts
│   ├── vite.config.ts       # Vite configuration
│   └── src/                 # Pages, components, hooks, styles
├── docs/                    # Project documentation
├── scripts/                 # Helper scripts
├── supabase/migrations/     # Supabase schema migrations
├── .gitignore               # Git ignore rules
└── README.md                # This file
```

---

## 🧪 Development

- **Run tests:** `cd backend && pytest` or `cd frontend && npm run test`
- **Lint frontend:** `cd frontend && npm run lint` (`oxlint`)
- **Build frontend:** `cd frontend && npm run build`
- **API docs:** Visit `http://localhost:8000/docs` while the backend is running for auto-generated FastAPI Swagger docs.

---

<div align="center">
<sub>Built by <a href="[https://github.com/rkshyamsundar](https://github.com/rkshyamsundar)">Shyam Sundar Kumar Raju (RK Shyam)</a></sub>
</div>
