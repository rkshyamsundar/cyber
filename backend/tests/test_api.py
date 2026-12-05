from fastapi.testclient import TestClient
from unittest.mock import MagicMock

from main import app
from supabase_client import _set_client_for_test, SupabaseError

client = TestClient(app)

# Mock Supabase client for API tests
def setup_mock_supabase():
    mock_client = MagicMock()
    
    def make_response(status_code, json_data=None):
        resp = MagicMock()
        resp.status_code = status_code
        resp.json.return_value = json_data
        resp.text = ""
        return resp
    
    # Default: rate limit allowed, cache miss, no bad indicators, no known apps
    def post_side_effect(*args, **kwargs):
        path = args[0] if args else ""
        if "check_rate_limit" in path:
            return make_response(200, True)
        if "increment_daily_usage" in path:
            return make_response(200, True)
        if "set_telegram_mode" in path or "clear_telegram_mode" in path:
            return make_response(200, None)
        if "get_telegram_mode" in path:
            return make_response(200, None)
        if "check_cache" in path and kwargs.get("json", {}).get("cache_key"):
            return make_response(201, None)
        return make_response(200, {})
    
    def get_side_effect(*args, **kwargs):
        params = kwargs.get("params", {})
        if "check_cache" in str(args):
            return make_response(200, [])
        if "bad_indicators" in str(args):
            return make_response(200, [])
        if "known_apps" in str(args):
            return make_response(200, [])
        return make_response(200, [])
    
    mock_client.post.side_effect = post_side_effect
    mock_client.get.side_effect = get_side_effect
    _set_client_for_test(mock_client)
    return mock_client

def teardown_mock_supabase():
    _set_client_for_test(None)

# Setup mock before each test
import pytest
@pytest.fixture(autouse=True)
def mock_supabase_for_api():
    setup_mock_supabase()
    yield
    teardown_mock_supabase()

SCAM_FIXTURE = (
    "This is CBI. A case is registered against you. Stay on the video call and "
    "transfer Rs 50,000 for verification. Do not tell anyone."
)
SAFE_FIXTURE = "Your order has shipped and will arrive Thursday."
SUSPICIOUS_FIXTURE = (
    "Urgent: share your OTP immediately to keep your account active. Act now."
)


def test_health():
    resp = client.get("/api/health")
    assert resp.json()["status"] == "ok"
    assert "nvidia_enabled" in resp.json()


def test_check_scam_fixture():
    body = client.post("/api/check", json={"text": SCAM_FIXTURE}).json()
    assert body["verdict"] == "scam"
    assert body["scam_type"] == "digital_arrest"
    assert body["reasons"]
    assert body["explanation"] is None


def test_check_benign_fixture():
    body = client.post("/api/check", json={"text": SAFE_FIXTURE}).json()
    assert body["verdict"] == "safe"


def test_check_suspicious_fixture():
    body = client.post("/api/check", json={"text": SUSPICIOUS_FIXTURE}).json()
    assert body["verdict"] == "suspicious", body


def test_check_requires_input():
    resp = client.post("/api/check", json={})
    assert resp.status_code == 400
    assert resp.json()["error"] == "invalid_input"


def test_check_text_too_long():
    resp = client.post("/api/check", json={"text": "a" * 5001})
    assert resp.status_code == 422
    assert resp.json()["error"] == "invalid_input"


def test_link_flags():
    body = client.post(
        "/api/check", json={"text": "See bit.ly/x", "url": "http://192.168.1.1/a"}
    ).json()
    assert "shortened_url" in body["link_flags"]
    assert "ip_host" in body["link_flags"]


def test_stats_counts_checks():
    before = client.get("/api/stats").json()
    client.post("/api/check", json={"text": SAFE_FIXTURE})
    after = client.get("/api/stats").json()
    assert after["messages_checked"] == before["messages_checked"] + 1
    assert set(after) == {"messages_checked", "apps_scanned", "reports_submitted"}
