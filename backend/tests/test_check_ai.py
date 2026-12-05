"""Tests for the /api/check-ai endpoint with mocked n8n client."""

import pytest
from fastapi.testclient import TestClient
from unittest.mock import AsyncMock, patch, MagicMock

from config import Settings
from n8n_client import to_check_response, N8NUnavailable


@pytest.fixture(autouse=True)
def mock_settings(monkeypatch):
    test_settings = Settings(
        supabase_url="http://localhost:54321",
        supabase_service_key="test-key",
        nvidia_api_key=None,
        nvidia_model="meta/llama-3.1-8b-instruct",
        hash_salt="test-salt",
        cors_origins=["http://localhost:5173"],
        hourly_limit=60,
        daily_limit=500,
        global_daily_nvidia_cap=1000,
        telegram_bot_token=None,
        telegram_webhook_secret=None,
        n8n_webhook_url="https://n8n.example.com/webhook/check",
        n8n_api_key="test-n8n-key",
    )
    import config, main, supabase_client, n8n_client
    monkeypatch.setattr(config, "settings", test_settings)
    monkeypatch.setattr(main, "settings", test_settings)
    monkeypatch.setattr(supabase_client, "settings", test_settings)
    monkeypatch.setattr(n8n_client, "settings", test_settings)


@pytest.fixture
def mock_supabase_client():
    from supabase_client import _set_client_for_test
    client = MagicMock()
    _set_client_for_test(client)
    yield client
    _set_client_for_test(None)


class MockResponse:
    def __init__(self, status_code: int, json_data: any = None):
        self.status_code = status_code
        self._json_data = json_data
        if json_data is not None:
            import json as _json
            self._text = _json.dumps(json_data)
            self._content = self._text.encode()
        else:
            self._text = ""
            self._content = b""

    @property
    def text(self):
        return self._text

    @property
    def content(self):
        return self._content

    def json(self):
        if self._json_data is not None:
            return self._json_data
        if self._text in ("", "null"):
            return None
        raise ValueError("No JSON")


def make_mock_response(status_code: int, json_data: any = None):
    return MockResponse(status_code, json_data)


def test_check_ai_valid_scam_reply(mock_supabase_client):
    """Valid scam reply from n8n returns converted CheckResponse."""
    from main import app

    mock_supabase_client.post.return_value = make_mock_response(200, True)
    mock_supabase_client.post.side_effect = [
        make_mock_response(200, True),  # check_rate_limit
        make_mock_response(200, True),  # increment_daily_usage
    ]

    with patch("main.scan_with_n8n", new_callable=AsyncMock) as mock_scan:
        mock_scan.return_value = {
            "score": 85,
            "verdict": "Scam",
            "reasons": ["Impersonates bank", "Demands OTP"],
            "advice": "Do not share OTP",
            "text": "Test message",
        }

        client = TestClient(app)
        resp = client.post("/api/check-ai", json={"text": "This is a scam message"})

    assert resp.status_code == 200
    data = resp.json()
    assert data["verdict"] == "scam"
    assert data["score"] == 85
    assert data["scam_type"] == "other"
    assert len(data["reasons"]) == 2
    assert data["reasons"][0]["code"] == "AI_REASON"
    assert data["reasons"][0]["label"] == "Impersonates bank"
    assert data["advice"] == "Do not share OTP"
    assert data["degraded"] is False
    assert data["link_flags"] == []
    assert data["urls_found"] == []
    assert data["highlights"] == []


def test_check_ai_out_of_scope_returns_422(mock_supabase_client):
    """OUT_OF_SCOPE verdict returns 422."""
    from main import app

    mock_supabase_client.post.return_value = make_mock_response(200, True)
    mock_supabase_client.post.side_effect = [
        make_mock_response(200, True),  # check_rate_limit
        make_mock_response(200, True),  # increment_daily_usage
    ]

    with patch("main.scan_with_n8n", new_callable=AsyncMock) as mock_scan:
        mock_scan.return_value = {
            "score": 50,
            "verdict": "OUT_OF_SCOPE",
            "reasons": ["Not a scam message"],
            "advice": "N/A",
            "text": "Hello world",
        }

        client = TestClient(app)
        resp = client.post("/api/check-ai", json={"text": "Hello world"})

    assert resp.status_code == 422
    assert "doesn't look like a message to check" in resp.json()["message"]


def test_check_ai_empty_text_returns_422(mock_supabase_client):
    """Empty text returns 422."""
    from main import app

    client = TestClient(app)
    resp = client.post("/api/check-ai", json={"text": ""})

    assert resp.status_code == 422
    assert "Provide a message" in resp.json()["message"]


def test_check_ai_text_too_long_returns_422(mock_supabase_client):
    """Text > 2000 chars returns 422."""
    from main import app

    client = TestClient(app)
    resp = client.post("/api/check-ai", json={"text": "x" * 2001})

    assert resp.status_code == 422
    assert "2000 characters" in resp.json()["message"]


def test_check_ai_n8n_unavailable_returns_502(mock_supabase_client):
    """N8NUnavailable returns 502."""
    from main import app

    mock_supabase_client.post.return_value = make_mock_response(200, True)
    mock_supabase_client.post.side_effect = [
        make_mock_response(200, True),  # check_rate_limit
        make_mock_response(200, True),  # increment_daily_usage
    ]

    with patch("main.scan_with_n8n", new_callable=AsyncMock) as mock_scan:
        mock_scan.side_effect = N8NUnavailable("n8n not configured")

        client = TestClient(app)
        resp = client.post("/api/check-ai", json={"text": "Test message"})

    assert resp.status_code == 502
    assert "AI check is unavailable" in resp.json()["message"]


def test_check_ai_rate_limit_returns_429(mock_supabase_client):
    """Rate limit hit returns 429."""
    from main import app

    mock_supabase_client.post.return_value = make_mock_response(200, False)  # rate limited

    client = TestClient(app)
    resp = client.post("/api/check-ai", json={"text": "Test message"})

    assert resp.status_code == 429


def test_check_ai_daily_cap_returns_429(mock_supabase_client):
    """Daily NVIDIA cap hit returns 429."""
    from main import app

    mock_supabase_client.post.return_value = make_mock_response(200, True)
    mock_supabase_client.post.side_effect = [
        make_mock_response(200, True),   # check_rate_limit
        make_mock_response(200, False),  # increment_daily_usage returns False (cap reached)
    ]

    client = TestClient(app)
    resp = client.post("/api/check-ai", json={"text": "Test message"})

    assert resp.status_code == 429
    assert "Daily AI check limit reached" in resp.json()["message"]


def test_to_check_response_clamping_and_mapping():
    """to_check_response clamps score and maps fields correctly."""
    # Test score clamping
    result = to_check_response({
        "score": 150,
        "verdict": "Scam",
        "reasons": ["Reason 1"],
        "advice": "Advice",
        "text": "Test",
    })
    assert result["score"] == 100

    result = to_check_response({
        "score": -10,
        "verdict": "Safe",
        "reasons": ["Reason 1"],
        "advice": "Advice",
        "text": "Test",
    })
    assert result["score"] == 0

    # Test max 5 reasons
    result = to_check_response({
        "score": 50,
        "verdict": "Suspicious",
        "reasons": [f"Reason {i}" for i in range(10)],
        "advice": "Advice",
        "text": "Test",
    })
    assert len(result["reasons"]) == 5

    # Test label truncation at 200 chars
    long_reason = "x" * 250
    result = to_check_response({
        "score": 50,
        "verdict": "Suspicious",
        "reasons": [long_reason],
        "advice": "Advice",
        "text": "Test",
    })
    assert len(result["reasons"][0]["label"]) == 200

    # Test scam_type mapping
    result = to_check_response({
        "score": 10,
        "verdict": "Safe",
        "reasons": [],
        "advice": "Advice",
        "text": "Test",
    })
    assert result["scam_type"] == "unknown"

    result = to_check_response({
        "score": 50,
        "verdict": "Suspicious",
        "reasons": [],
        "advice": "Advice",
        "text": "Test",
    })
    assert result["scam_type"] == "other"

    result = to_check_response({
        "score": 80,
        "verdict": "Scam",
        "reasons": [],
        "advice": "Advice",
        "text": "Test",
    })
    assert result["scam_type"] == "other"

    # Test None for invalid verdict
    assert to_check_response({"score": 50, "verdict": "OUT_OF_SCOPE", "reasons": [], "advice": "", "text": ""}) is None
    assert to_check_response({"score": 50, "verdict": "INVALID", "reasons": [], "advice": "", "text": ""}) is None
    assert to_check_response({}) is None
    assert to_check_response(None) is None