"""Test config loads from .env file."""

import os
import tempfile
from pathlib import Path
import importlib
import sys

import pytest


def test_config_loads_from_dotenv(monkeypatch):
    # Clear any pre-existing env vars
    for key in ("SUPABASE_URL", "SUPABASE_SERVICE_KEY", "NVIDIA_API_KEY", "NVIDIA_MODEL", 
                "HASH_SALT", "TELEGRAM_BOT_TOKEN", "TELEGRAM_WEBHOOK_SECRET"):
        monkeypatch.delenv(key, raising=False)

    with tempfile.TemporaryDirectory() as tmpdir:
        env_path = Path(tmpdir) / ".env"
        env_path.write_text(
            "SUPABASE_URL=https://test.supabase.co\n"
            "SUPABASE_SERVICE_KEY=service-key\n"
            "NVIDIA_API_KEY=nvidia-key\n"
            "NVIDIA_MODEL=custom-model\n"
            "HASH_SALT=salty\n"
            "TELEGRAM_BOT_TOKEN=bot-token\n"
            "TELEGRAM_WEBHOOK_SECRET=webhook-secret\n"
        )

        from config import Settings

        settings = Settings.from_env(dotenv_path=env_path, override=True)
        assert settings.supabase_url == "https://test.supabase.co"
        assert settings.supabase_service_key == "service-key"
        assert settings.nvidia_api_key == "nvidia-key"
        assert settings.nvidia_model == "custom-model"
        assert settings.hash_salt == "salty"
        assert settings.telegram_bot_token == "bot-token"
        assert settings.telegram_webhook_secret == "webhook-secret"
        assert settings.nvidia_enabled is True
        assert settings.supabase_configured is True


def test_config_warns_when_supabase_missing(monkeypatch, capsys):
    # Clear any pre-existing env vars
    for key in ("SUPABASE_URL", "SUPABASE_SERVICE_KEY", "NVIDIA_API_KEY", "NVIDIA_MODEL", 
                "HASH_SALT", "TELEGRAM_BOT_TOKEN", "TELEGRAM_WEBHOOK_SECRET"):
        monkeypatch.delenv(key, raising=False)

    with tempfile.TemporaryDirectory() as tmpdir:
        env_path = Path(tmpdir) / ".env"
        env_path.write_text(
            "NVIDIA_API_KEY=nvidia-key\n"
            "HASH_SALT=salty\n"
        )

        from config import Settings

        settings = Settings.from_env(dotenv_path=env_path, override=True)
        captured = capsys.readouterr()
        assert "WARNING: SUPABASE_URL, SUPABASE_SERVICE_KEY missing" in captured.out
        assert settings.supabase_configured is False