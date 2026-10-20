import json

from fastapi.testclient import TestClient

from detection import app_lookup
from main import app

client = TestClient(app)

DETAIL_HTML = (
    '<html><script type="application/ld+json" nonce="x">'
    + json.dumps(
        {
            "name": "Test Flashlight",
            "author": {"@type": "Person", "name": "Test Developer"},
        }
    )
    + "</script></html>"
)
SEARCH_HTML = (
    '<a href="/store/apps/details?id=com.test.flashlight&amp;hl=en">Test</a>'
    '<a href="/store/apps/details?id=com.other.app&amp;hl=en">Other</a>'
)


def fake_get(path, params):
    if path == "/store/search":
        return SEARCH_HTML
    if path == "/store/apps/details" and params.get("id") == "com.test.flashlight":
        return DETAIL_HTML
    return None


def test_lookup_by_name_returns_play_listing(monkeypatch):
    monkeypatch.setattr(app_lookup, "_get", fake_get)
    result = app_lookup.lookup_app("test flashlight")

    assert result["mode"] == "lookup"
    assert result["app"] == {
        "name": "Test Flashlight",
        "package_name": "com.test.flashlight",
        "developer": "Test Developer",
        "source": "catalog",
    }
    assert result["sample_data"] is False
    assert result["fake_app"]["status"] == "unverified"
    assert result["fake_app"]["expected_signer_sha256"] is None
    assert [check["status"] for check in result["checks"]].count("pass") == 2


def test_lookup_by_package_requires_exact_listing(monkeypatch):
    monkeypatch.setattr(app_lookup, "_get", fake_get)
    assert app_lookup.lookup_app("com.test.flashlight")["app"]["name"] == "Test Flashlight"
    assert app_lookup.lookup_app("com.missing.app") is None


def test_lookup_rejects_irrelevant_search_results(monkeypatch):
    unrelated = (
        '<html><script type="application/ld+json">'
        '{"name": "Numbers Game", "author": {"name": "Other Dev"}}'
        "</script></html>"
    )

    def unrelated_get(path, params):
        if path == "/store/search":
            return SEARCH_HTML
        return unrelated

    monkeypatch.setattr(app_lookup, "_get", unrelated_get)
    assert app_lookup.lookup_app("zzzz unknown app") is None


def test_lookup_endpoint_returns_result(monkeypatch):
    monkeypatch.setattr(app_lookup, "_get", fake_get)
    body = client.post(
        "/api/scan-app/lookup", json={"query": "test flashlight"}
    ).json()

    assert body["app"]["package_name"] == "com.test.flashlight"
    assert body["verdict"] == "safe"


def test_lookup_endpoint_404s_for_unknown_app(monkeypatch):
    monkeypatch.setattr(app_lookup, "_get", lambda path, params: None)
    resp = client.post("/api/scan-app/lookup", json={"query": "nothing here"})

    assert resp.status_code == 404
    assert resp.json()["code"] == "APP_NOT_FOUND"


def test_lookup_endpoint_rejects_blank_query():
    resp = client.post("/api/scan-app/lookup", json={"query": "   "})

    assert resp.status_code == 422
    assert resp.json()["error"] == "invalid_input"
