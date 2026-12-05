"""Tests for Telegram webhook error handling."""

import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from fastapi.testclient import TestClient

from main import app


class TestTelegramWebhookErrors:
    """Test webhook handles Supabase errors gracefully."""

    @patch("main.settings")
    @patch("main.get_telegram_mode")
    @patch("main.set_telegram_mode")
    @patch("main.clear_telegram_mode")
    @patch("main.hash_caller")
    def test_webhook_supabase_error_returns_200(
        self, mock_hash, mock_clear, mock_set, mock_get, mock_settings
    ):
        """Webhook returns 200 even when Supabase calls fail."""
        mock_settings.telegram_bot_token = "test-token"
        mock_settings.telegram_webhook_secret = "test-secret"
        mock_hash.return_value = "user_hash_123"
        mock_get.side_effect = Exception("Supabase connection failed")
        mock_set.side_effect = Exception("Supabase connection failed")
        mock_clear.side_effect = Exception("Supabase connection failed")

        client = TestClient(app)
        response = client.post(
            "/telegram/webhook",
            json={
                "message": {
                    "chat": {"id": 123, "type": "private"},
                    "from": {"id": 456},
                    "text": "/scamchecker",
                }
            },
            headers={"X-Telegram-Bot-Api-Secret-Token": "test-secret"},
        )
        assert response.status_code == 200
        assert response.json() == {"ok": True}

    @patch("main.settings")
    @patch("main.get_telegram_mode")
    @patch("main.hash_caller")
    def test_webhook_get_mode_error_returns_200(self, mock_hash, mock_get, mock_settings):
        """Webhook returns 200 when get_telegram_mode raises."""
        mock_settings.telegram_bot_token = "test-token"
        mock_settings.telegram_webhook_secret = "test-secret"
        mock_hash.return_value = "user_hash_123"
        mock_get.side_effect = Exception("Supabase connection failed")

        client = TestClient(app)
        response = client.post(
            "/telegram/webhook",
            json={
                "message": {
                    "chat": {"id": 123, "type": "private"},
                    "from": {"id": 456},
                    "text": "some message",
                }
            },
            headers={"X-Telegram-Bot-Api-Secret-Token": "test-secret"},
        )
        assert response.status_code == 200
        assert response.json() == {"ok": True}

    @patch("main.settings")
    @patch("main.hash_caller")
    def test_webhook_hash_error_returns_200(self, mock_hash, mock_settings):
        """Webhook returns 200 when hash_caller raises."""
        mock_settings.telegram_bot_token = "test-token"
        mock_settings.telegram_webhook_secret = "test-secret"
        mock_hash.side_effect = Exception("Hash failed")

        client = TestClient(app)
        response = client.post(
            "/telegram/webhook",
            json={
                "message": {
                    "chat": {"id": 123, "type": "private"},
                    "from": {"id": 456},
                    "text": "some message",
                }
            },
            headers={"X-Telegram-Bot-Api-Secret-Token": "test-secret"},
        )
        assert response.status_code == 200
        assert response.json() == {"ok": True}

    @patch("main.settings")
    @patch("main.run_check")
    @patch("main.get_telegram_mode")
    @patch("main.clear_telegram_mode")
    @patch("main.hash_caller")
    def test_webhook_run_check_error_returns_200(
        self, mock_hash, mock_clear, mock_get, mock_run, mock_settings
    ):
        """Webhook returns 200 when run_check raises."""
        mock_settings.telegram_bot_token = "test-token"
        mock_settings.telegram_webhook_secret = "test-secret"
        mock_hash.return_value = "user_hash_123"
        mock_get.return_value = "scam_check"
        mock_run.side_effect = Exception("Run check failed")
        mock_clear.return_value = None

        client = TestClient(app)
        response = client.post(
            "/telegram/webhook",
            json={
                "message": {
                    "chat": {"id": 123, "type": "private"},
                    "from": {"id": 456},
                    "text": "some message",
                }
            },
            headers={"X-Telegram-Bot-Api-Secret-Token": "test-secret"},
        )
        assert response.status_code == 200
        assert response.json() == {"ok": True}