from fastapi.testclient import TestClient

from main import app

client = TestClient(app)

SCAM_FIXTURE = (
    "This is CBI. A case is registered against you. Stay on the video call and "
    "transfer Rs 50,000 for verification. Do not tell anyone."
)
SAFE_FIXTURE = "Your order has shipped and will arrive Thursday."
SUSPICIOUS_FIXTURE = (
    "Urgent: share your OTP immediately to keep your account active. Act now."
)


def test_health():
    assert client.get("/api/health").json() == {"status": "ok"}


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
