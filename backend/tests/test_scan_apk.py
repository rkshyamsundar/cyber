"""Tests for the /api/scan-app/apk endpoint with mocked androguard."""

import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch, MagicMock, AsyncMock
from config import Settings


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


class MockUploadFile:
    def __init__(self, filename: str, content: bytes):
        self.filename = filename
        self._content = content
        self._pos = 0

    async def read(self, size: int = -1):
        if self._pos >= len(self._content):
            return b""
        if size == -1:
            chunk = self._content[self._pos:]
            self._pos = len(self._content)
        else:
            chunk = self._content[self._pos:self._pos + size]
            self._pos += len(chunk)
        return chunk

    async def close(self):
        pass


def test_apk_upload_wrong_extension(mock_supabase_client):
    """Non-.apk file returns 422."""
    from main import app

    mock_supabase_client.post.return_value = MockResponse(200, True)

    async def mock_file_factory(*args, **kwargs):
        return MockUploadFile("test.txt", b"not an apk")

    with patch("main.UploadFile", side_effect=mock_file_factory):
        client = TestClient(app)
        files = {"file": ("test.txt", b"not an apk", "text/plain")}
        resp = client.post("/api/scan-app/apk", files=files)

    assert resp.status_code == 422
    assert "must be an .apk" in resp.json()["message"]


def test_apk_upload_empty_file(mock_supabase_client):
    """Empty file returns 422."""
    from main import app

    mock_supabase_client.post.return_value = MockResponse(200, True)

    async def mock_file_factory(*args, **kwargs):
        return MockUploadFile("test.apk", b"")

    with patch("main.UploadFile", side_effect=mock_file_factory):
        client = TestClient(app)
        files = {"file": ("test.apk", b"", "application/vnd.android.package-archive")}
        resp = client.post("/api/scan-app/apk", files=files)

    assert resp.status_code == 422
    assert "Empty file" in resp.json()["message"]


def test_apk_upload_oversize(mock_supabase_client):
    """File over 50 MB returns 422."""
    from main import app

    mock_supabase_client.post.return_value = MockResponse(200, True)

    large_content = b"x" * (51 * 1024 * 1024)

    async def mock_file_factory(*args, **kwargs):
        return MockUploadFile("test.apk", large_content)

    with patch("main.UploadFile", side_effect=mock_file_factory):
        client = TestClient(app)
        files = {"file": ("test.apk", large_content, "application/vnd.android.package-archive")}
        resp = client.post("/api/scan-app/apk", files=files)

    assert resp.status_code == 422
    assert "too large" in resp.json()["message"].lower()


def test_apk_upload_parse_failure_returns_degraded(mock_supabase_client):
    """Parse failure returns degraded result instead of error."""
    from main import app

    mock_supabase_client.post.return_value = MockResponse(200, True)

    async def mock_file_factory(*args, **kwargs):
        return MockUploadFile("test.apk", b"invalid apk content")

    with patch("main.UploadFile", side_effect=mock_file_factory):
        with patch("main.scan_apk_bytes", new_callable=AsyncMock) as mock_scan:
            mock_scan.return_value = {
                "mode": "apk",
                "app": {"name": "Unknown", "package_name": None, "developer": None, "source": "upload"},
                "verdict": "suspicious",
                "score": 0,
                "summary": "A clean result is not a guarantee of safety. This is a risk estimate.",
                "reasons": [],
                "permissions": [],
                "checks": [],
                "fake_app": {
                    "status": "unverified",
                    "expected_package": None,
                    "detected_package": None,
                    "expected_signer_sha256": None,
                    "detected_signer_sha256": None,
                    "reason": "Could not parse APK to extract package name."
                },
                "hashes": {"sha256": "fake_sha", "known_malware": False, "status": "unknown", "source": "local"},
                "degraded": True,
                "needs_verification": True,
                "sample_data": False,
            }
            client = TestClient(app)
            files = {"file": ("test.apk", b"invalid apk content", "application/vnd.android.package-archive")}
            resp = client.post("/api/scan-app/apk", files=files)

    assert resp.status_code == 200
    data = resp.json()
    assert data["degraded"] is True
    assert data["needs_verification"] is True
    assert "A clean result is not a guarantee of safety" in data["summary"]


def test_apk_upload_risky_permissions_scored_high(mock_supabase_client):
    """APK with high-risk permissions gets suspicious/dangerous verdict."""
    from main import app

    mock_supabase_client.post.return_value = MockResponse(200, True)

    async def mock_file_factory(*args, **kwargs):
        return MockUploadFile("test.apk", b"fake apk")

    mock_parsed = {
        "package_name": "com.test.risky",
        "permissions": [
            "android.permission.READ_SMS",
            "android.permission.SEND_SMS",
            "android.permission.BIND_ACCESSIBILITY_SERVICE",
        ],
        "sha256": "fake_sha256",
    }

    with patch("main.UploadFile", side_effect=mock_file_factory):
        with patch("detection.apk_scan.parse_apk", return_value=mock_parsed):
            with patch("detection.apk_scan.exact_lookup_known_apps", return_value=None):
                client = TestClient(app)
                files = {"file": ("test.apk", b"fake apk", "application/vnd.android.package-archive")}
                resp = client.post("/api/scan-app/apk", files=files)

    assert resp.status_code == 200
    data = resp.json()
    assert data["verdict"] in ("suspicious", "dangerous")
    assert data["score"] > 30
    reason_labels = [r["label"] for r in data["reasons"]]
    assert any("READ_SMS" in label for label in reason_labels)
    assert any("SEND_SMS" in label for label in reason_labels)
    assert any("BIND_ACCESSIBILITY_SERVICE" in label for label in reason_labels)
    assert "A clean result is not a guarantee of safety" in data["summary"]


def test_apk_upload_known_app_match(mock_supabase_client):
    """APK matching known_apps shows fake_app match."""
    from main import app

    mock_supabase_client.post.return_value = MockResponse(200, True)

    async def mock_file_factory(*args, **kwargs):
        return MockUploadFile("test.apk", b"fake apk")

    mock_parsed = {
        "package_name": "com.sbi.official",
        "permissions": [],
        "sha256": "fake_sha256",
    }

    mock_known_app = {
        "package_name": "com.sbi.official",
        "official_signer_sha256": "known_signer",
        "is_official": True,
    }

    with patch("main.UploadFile", side_effect=mock_file_factory):
        with patch("detection.apk_scan.parse_apk", return_value=mock_parsed):
            with patch("detection.apk_scan.exact_lookup_known_apps", return_value=mock_known_app):
                client = TestClient(app)
                files = {"file": ("test.apk", b"fake apk", "application/vnd.android.package-archive")}
                resp = client.post("/api/scan-app/apk", files=files)

    assert resp.status_code == 200
    data = resp.json()
    assert data["fake_app"] is not None
    assert data["fake_app"]["status"] == "match"
    assert data["fake_app"]["expected_package"] == "com.sbi.official"
    assert data["fake_app"]["detected_package"] == "com.sbi.official"


def test_apk_upload_known_app_mismatch(mock_supabase_client):
    """APK with different package than known_apps shows fake_app mismatch."""
    from main import app

    mock_supabase_client.post.return_value = MockResponse(200, True)

    async def mock_file_factory(*args, **kwargs):
        return MockUploadFile("test.apk", b"fake apk")

    mock_parsed = {
        "package_name": "com.fake.sbi",
        "permissions": [],
        "sha256": "fake_sha256",
    }

    mock_known_app = {
        "package_name": "com.sbi.official",
        "official_signer_sha256": "known_signer",
        "is_official": True,
    }

    with patch("main.UploadFile", side_effect=mock_file_factory):
        with patch("detection.apk_scan.parse_apk", return_value=mock_parsed):
            with patch("detection.apk_scan.exact_lookup_known_apps", return_value=mock_known_app):
                client = TestClient(app)
                files = {"file": ("test.apk", b"fake apk", "application/vnd.android.package-archive")}
                resp = client.post("/api/scan-app/apk", files=files)

    assert resp.status_code == 200
    data = resp.json()
    assert data["fake_app"] is not None
    assert data["fake_app"]["status"] == "mismatch"
    assert data["fake_app"]["expected_package"] == "com.sbi.official"
    assert data["fake_app"]["detected_package"] == "com.fake.sbi"


def test_apk_upload_rate_limit(mock_supabase_client):
    """Rate limit returns 429."""
    from main import app

    mock_supabase_client.post.return_value = MockResponse(200, False)

    async def mock_file_factory(*args, **kwargs):
        return MockUploadFile("test.apk", b"fake apk")

    with patch("main.UploadFile", side_effect=mock_file_factory):
        with patch("main.scan_apk_bytes", new_callable=AsyncMock) as mock_scan:
            mock_scan.return_value = {
                "mode": "apk",
                "app": {"name": "Unknown", "package_name": None, "developer": None, "source": "upload"},
                "verdict": "safe",
                "score": 0,
                "summary": "A clean result is not a guarantee of safety. This is a risk estimate.",
                "reasons": [],
                "permissions": [],
                "checks": [],
                "fake_app": {"status": "unverified", "expected_package": None, "detected_package": None, "expected_signer_sha256": None, "detected_signer_sha256": None, "reason": "No known app entry found for comparison."},
                "hashes": {"sha256": "fake_sha", "known_malware": False, "status": "unknown", "source": "local"},
                "degraded": False,
                "needs_verification": True,
                "sample_data": False,
            }
            client = TestClient(app)
            files = {"file": ("test.apk", b"fake apk", "application/vnd.android.package-archive")}
            resp = client.post("/api/scan-app/apk", files=files)

    assert resp.status_code == 429