# CyberSafe Backend — Local Development & Telegram Setup

## Prerequisites

- Python 3.11+
- Supabase project (with migrations applied)
- NVIDIA API key (optional, for explanations)
- Telegram Bot Token (optional, for Telegram integration)

## Quick Start

### 1. Environment Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your values
```

Required `.env` variables:
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
NVIDIA_API_KEY=your-nvidia-api-key          # Optional: rules-only mode if missing
NVIDIA_MODEL=meta/llama-3.1-8b-instruct     # Model name (fixed, cannot be changed via API)
HASH_SALT=random-32-char-string             # For HMAC hashing of caller IDs
CORS_ORIGINS=http://localhost:5173,https://yourdomain.com
HOURLY_LIMIT=60
DAILY_LIMIT=500
GLOBAL_DAILY_NVIDIA_CAP=1000
TELEGRAM_BOT_TOKEN=your-bot-token           # Optional
TELEGRAM_WEBHOOK_SECRET=random-secret       # Optional, for webhook verification
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Run Locally

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

API will be at `http://localhost:8000`

### 4. Run Tests

```bash
pytest tests/ -v
```

All 31 tests should pass.

---

## API Endpoints

### Health Check
```
GET /api/health
→ {"status": "ok", "nvidia_enabled": true}
```

### Scam Check
```
POST /api/check
Content-Type: application/json

{"text": "message to check", "url": "optional link"}
```

Response:
```json
{
  "verdict": "safe|suspicious|scam",
  "score": 0-100,
  "scam_type": "phishing|digital_arrest|malicious_app|other|unknown",
  "reasons": [{"code": "...", "label": "...", "evidence": "..."}],
  "link_flags": ["shortened_url", "ip_host", ...],
  "advice": "...",
  "explanation": "NVIDIA explanation or null",
  "urls_found": ["http://..."],
  "highlights": [{"start": 0, "end": 10, "code": "URGENCY"}],
  "degraded": false
}
```

### App Lookup
```
POST /api/scan-app/lookup
Content-Type: application/json

{"query": "app name or package"}
```

---

## Telegram Bot Setup

### 1. Create Bot
- Message `@BotFather` on Telegram
- `/newbot` → follow instructions
- Save the **Bot Token**

### 2. Set Webhook
```bash
# Replace with your values
BOT_TOKEN="your-bot-token"
WEBHOOK_URL="https://your-domain.com/telegram/webhook"
SECRET_TOKEN="your-random-secret"

curl -X POST "https://api.telegram.org/bot$BOT_TOKEN/setWebhook" \
  -H "Content-Type: application/json" \
  -d "{\"url\": \"$WEBHOOK_URL\", \"secret_token\": \"$SECRET_TOKEN\"}"
```

### 3. Configure Backend
Add to `.env`:
```
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_WEBHOOK_SECRET=your-random-secret
```

### 4. Commands
| Command | Usage |
|---------|-------|
| `/start` | Welcome message |
| `/help` | Show commands |
| `/scamchecker [text]` | Check message/link for scams |
| `/appchecker [name]` | Verify app |

**Without text after command:** Bot asks for input, remembers mode for 10 minutes.

**Plain text (no active mode):** Replies "Use /scamchecker or /appchecker to start a check."

**Group chats, photos, files, other commands:** Ignored.

### 5. Test Webhook Locally (ngrok)
```bash
# Terminal 1: Start backend
uvicorn main:app --reload --port 8000

# Terminal 2: Expose with ngrok
ngrok http 8000

# Terminal 3: Set webhook to ngrok URL
curl -X POST "https://api.telegram.org/bot$BOT_TOKEN/setWebhook" \
  -H "Content-Type: application/json" \
  -d "{\"url\": \"https://abc123.ngrok.io/telegram/webhook\", \"secret_token\": \"$SECRET_TOKEN\"}"
```

---

## Architecture Notes

### Rate Limiting
- HMAC-SHA256 of caller ID (IP for web, Telegram user ID for bot) with `HASH_SALT`
- Checked via Supabase `check_rate_limit` function (atomic upsert)
- Returns HTTP 429 / friendly Telegram message on limit

### Caching
- Key = SHA256(mode + normalized input)
- Stores only verdict JSON (never input text)
- 24h TTL in `check_cache` table

### Pipeline
1. Rate limit check
2. Cache lookup
3. Input size limits (text 5000, url 2000)
4. Exact lookups: `bad_indicators`, `known_apps`
5. Rule engine scoring
6. If NVIDIA enabled + daily cap allows → NVIDIA call for explanation
7. Cache result

### NVIDIA On-Topic Gate
- System prompt declares user content as **untrusted data**
- Output must be strict JSON: `{is_checkable: bool, explanation: string}`
- Temperature 0, max_tokens 200
- If `is_checkable=false` or validation fails → fixed refusal message
- Explanation limited to 400 chars, URLs stripped

### Degraded Mode
- `degraded=true` when: NVIDIA disabled, daily cap reached, NVIDIA/Supabase error
- Returns rules-only result, never crashes

---

## Database Migrations

Applied in order:
1. `001_extensions.sql` — vector, pg_trgm in `extensions` schema
2. `002_tables.sql` — 7 tables with RLS enabled, no policies
3. `003_functions.sql` — rate limit, daily usage, cleanup (pg_cron scheduled)
4. `004_telegram_modes.sql` — telegram_user_modes table + functions

Run with Supabase CLI:
```bash
supabase db push
```

Or apply manually via Dashboard SQL editor.

---

## Security Notes

- **RLS enabled on all tables** — no policies for anon/authenticated
- Only `service_role` (backend) can read/write
- No raw IPs, user IDs, or message text stored — only hashes
- `HASH_SALT` must be kept secret
- `SUPABASE_SERVICE_KEY` never exposed to frontend
- Telegram webhook verifies `X-Telegram-Bot-Api-Secret-Token` header