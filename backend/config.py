"""Configuration loaded from environment variables only."""

import os
from pathlib import Path

from dotenv import load_dotenv
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    @classmethod
    def _load_env(cls, dotenv_path: Path | None = None, override: bool = False) -> None:
        if dotenv_path is None:
            dotenv_path = Path(__file__).parent / ".env"
        load_dotenv(dotenv_path=dotenv_path, override=override)
        for key in (
            "SUPABASE_URL",
            "SUPABASE_SERVICE_KEY",
            "NVIDIA_API_KEY",
            "NVIDIA_MODEL",
            "HASH_SALT",
            "TELEGRAM_BOT_TOKEN",
            "TELEGRAM_WEBHOOK_SECRET",
            "N8N_WEBHOOK_URL",
            "N8N_API_KEY",
        ):
            print(f"[config] {key}={'set' if os.getenv(key) else 'not set'}")
        missing = [k for k in ("SUPABASE_URL", "SUPABASE_SERVICE_KEY", "HASH_SALT") if not os.getenv(k)]
        if missing:
            print(f"[config] WARNING: {', '.join(missing)} missing — rate limiting and caching disabled")

    supabase_url: str
    supabase_service_key: str
    nvidia_api_key: str | None
    nvidia_model: str
    hash_salt: str
    cors_origins: list[str]
    hourly_limit: int
    daily_limit: int
    global_daily_nvidia_cap: int
    telegram_bot_token: str | None
    telegram_webhook_secret: str | None
    n8n_webhook_url: str | None
    n8n_api_key: str | None

    @property
    def nvidia_enabled(self) -> bool:
        return bool(self.nvidia_api_key)

    @property
    def supabase_configured(self) -> bool:
        return bool(self.supabase_url and self.supabase_service_key)

    @classmethod
    def from_env(cls, dotenv_path: Path | None = None, override: bool = False) -> "Settings":
        cls._load_env(dotenv_path, override)
        cors_raw = os.getenv("CORS_ORIGINS", "")
        cors = [o.strip() for o in cors_raw.split(",") if o.strip()]

        nvidia_key = os.getenv("NVIDIA_API_KEY")
        nvidia_model = os.getenv("NVIDIA_MODEL", "meta/llama-3.1-8b-instruct")

        if not nvidia_key:
            print(
                "[config] NVIDIA_API_KEY not set — running in rules-only mode "
                "(explanation will be null)"
            )

        n8n_webhook_url = os.getenv("N8N_WEBHOOK_URL")
        n8n_api_key = os.getenv("N8N_API_KEY")

        if not n8n_webhook_url or not n8n_api_key:
            print(
                "[config] N8N_WEBHOOK_URL or N8N_API_KEY not set — AI check endpoint will return 502"
            )

        return cls(
            supabase_url=os.getenv("SUPABASE_URL", ""),
            supabase_service_key=os.getenv("SUPABASE_SERVICE_KEY", ""),
            nvidia_api_key=nvidia_key,
            nvidia_model=nvidia_model,
            hash_salt=os.getenv("HASH_SALT", ""),
            cors_origins=cors,
            hourly_limit=int(os.getenv("HOURLY_LIMIT", "60")),
            daily_limit=int(os.getenv("DAILY_LIMIT", "500")),
            global_daily_nvidia_cap=int(os.getenv("GLOBAL_DAILY_NVIDIA_CAP", "1000")),
            telegram_bot_token=os.getenv("TELEGRAM_BOT_TOKEN"),
            telegram_webhook_secret=os.getenv("TELEGRAM_WEBHOOK_SECRET"),
            n8n_webhook_url=n8n_webhook_url,
            n8n_api_key=n8n_api_key,
        )


settings = Settings.from_env()