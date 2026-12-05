"""Tests for supabase_client safe response handling."""

import pytest
from unittest.mock import MagicMock, patch
import httpx

from supabase_client import (
    check_rate_limit,
    increment_daily_usage,
    get_cache,
    set_cache,
    exact_lookup_bad_indicators,
    exact_lookup_known_apps,
    set_telegram_mode,
    get_telegram_mode,
    clear_telegram_mode,
    _is_empty_response,
    _safe_json,
    RateLimitResult,
)


class MockResponse:
    def __init__(self, status_code=200, json_data=None, text="", content=None):
        self.status_code = status_code
        self._json_data = json_data
        if content is not None:
            self._content = content
        elif text:
            self._content = text.encode()
        elif json_data is not None:
            import json
            self._content = json.dumps(json_data).encode()
        else:
            self._content = b""
        self._text = text if text else (self._content.decode() if self._content else "")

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


def test_is_empty_response():
    """Test _is_empty_response helper."""
    # 204 No Content
    assert _is_empty_response(MockResponse(status_code=204)) is True
    # Empty body
    assert _is_empty_response(MockResponse(status_code=200, text="", content=b"")) is True
    # Null body
    assert _is_empty_response(MockResponse(status_code=200, text="null", content=b"null")) is True
    # Whitespace only
    assert _is_empty_response(MockResponse(status_code=200, text="  ", content=b"  ")) is True
    # Valid content
    assert _is_empty_response(MockResponse(status_code=200, text='{"a":1}')) is False


def test_safe_json():
    """Test _safe_json helper."""
    # Valid JSON
    assert _safe_json(MockResponse(status_code=200, json_data={"a": 1})) == {"a": 1}
    # Invalid JSON
    assert _safe_json(MockResponse(status_code=200, text="not json")) is None
    # Empty
    assert _safe_json(MockResponse(status_code=200, text="")) is None


def test_check_rate_limit_empty_response():
    """check_rate_limit should allow on empty response."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.post.return_value = MockResponse(status_code=204)
        mock_get_client.return_value = mock_client

        result = check_rate_limit("test_hash")
        assert result.allowed is True


def test_check_rate_limit_error_status():
    """check_rate_limit should allow on error status."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.post.return_value = MockResponse(status_code=500, text="Server Error")
        mock_get_client.return_value = mock_client

        result = check_rate_limit("test_hash")
        assert result.allowed is True


def test_check_rate_limit_valid_false():
    """check_rate_limit should return false when Supabase returns false."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.post.return_value = MockResponse(status_code=200, json_data=False)
        mock_get_client.return_value = mock_client

        result = check_rate_limit("test_hash")
        assert result.allowed is False


def test_check_rate_limit_valid_true():
    """check_rate_limit should return true when Supabase returns true."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.post.return_value = MockResponse(status_code=200, json_data=True)
        mock_get_client.return_value = mock_client

        result = check_rate_limit("test_hash")
        assert result.allowed is True


def test_check_rate_limit_http_error():
    """check_rate_limit should allow on HTTP error."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.post.side_effect = httpx.ConnectError("Connection failed")
        mock_get_client.return_value = mock_client

        result = check_rate_limit("test_hash")
        assert result.allowed is True


def test_increment_daily_usage_empty_response():
    """increment_daily_usage should return False on empty response."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.post.return_value = MockResponse(status_code=204)
        mock_get_client.return_value = mock_client

        result = increment_daily_usage("nvidia")
        assert result is False


def test_increment_daily_usage_error_status():
    """increment_daily_usage should return False on error status."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.post.return_value = MockResponse(status_code=400, text="Bad Request")
        mock_get_client.return_value = mock_client

        result = increment_daily_usage("nvidia")
        assert result is False


def test_get_cache_empty_response():
    """get_cache should return None on empty response."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.get.return_value = MockResponse(status_code=204)
        mock_get_client.return_value = mock_client

        result = get_cache("test_key")
        assert result is None


def test_get_cache_error_status():
    """get_cache should return None on error status."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.get.return_value = MockResponse(status_code=500, text="Server Error")
        mock_get_client.return_value = mock_client

        result = get_cache("test_key")
        assert result is None


def test_get_cache_valid_miss():
    """get_cache should return None on empty array."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.get.return_value = MockResponse(status_code=200, json_data=[])
        mock_get_client.return_value = mock_client

        result = get_cache("test_key")
        assert result is None


def test_get_cache_valid_hit():
    """get_cache should return cached result on hit."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.get.return_value = MockResponse(status_code=200, json_data=[{"result": {"verdict": "safe"}}])
        mock_get_client.return_value = mock_client

        result = get_cache("test_key")
        assert result == {"verdict": "safe"}


def test_set_cache_error_status():
    """set_cache should not raise on error status."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.post.return_value = MockResponse(status_code=500, text="Server Error")
        mock_get_client.return_value = mock_client

        # Should not raise
        set_cache("test_key", "scam_check", {"verdict": "safe"})


def test_exact_lookup_bad_indicators_empty():
    """exact_lookup_bad_indicators should return None on empty."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.get.return_value = MockResponse(status_code=200, json_data=[])
        mock_get_client.return_value = mock_client

        result = exact_lookup_bad_indicators("scam", "test")
        assert result is None


def test_exact_lookup_known_apps_empty():
    """exact_lookup_known_apps should return None on empty."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.get.return_value = MockResponse(status_code=200, json_data=[])
        mock_get_client.return_value = mock_client

        result = exact_lookup_known_apps("com.test.app")
        assert result is None


def test_get_telegram_mode_empty_response():
    """get_telegram_mode should return None on empty response."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.post.return_value = MockResponse(status_code=204)
        mock_get_client.return_value = mock_client

        result = get_telegram_mode("user_hash")
        assert result is None


def test_get_telegram_mode_null_response():
    """get_telegram_mode should return None on null response."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.post.return_value = MockResponse(status_code=200, text="null", content=b"null")
        mock_get_client.return_value = mock_client

        result = get_telegram_mode("user_hash")
        assert result is None


def test_get_telegram_mode_error_status():
    """get_telegram_mode should return None on error status."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.post.return_value = MockResponse(status_code=404, text="Not Found")
        mock_get_client.return_value = mock_client

        result = get_telegram_mode("user_hash")
        assert result is None


def test_get_telegram_mode_valid_mode():
    """get_telegram_mode should return mode when found."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.post.return_value = MockResponse(status_code=200, json_data="scam_check")
        mock_get_client.return_value = mock_client

        result = get_telegram_mode("user_hash")
        assert result == "scam_check"


def test_get_telegram_mode_http_error():
    """get_telegram_mode should return None on HTTP error."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.post.side_effect = httpx.ConnectError("Connection failed")
        mock_get_client.return_value = mock_client

        result = get_telegram_mode("user_hash")
        assert result is None


def test_set_telegram_mode_error_status():
    """set_telegram_mode should not raise on error status."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.post.return_value = MockResponse(status_code=500, text="Server Error")
        mock_get_client.return_value = mock_client

        # Should not raise
        set_telegram_mode("user_hash", "scam_check")


def test_clear_telegram_mode_error_status():
    """clear_telegram_mode should not raise on error status."""
    with patch("supabase_client._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.post.return_value = MockResponse(status_code=500, text="Server Error")
        mock_get_client.return_value = mock_client

        # Should not raise
        clear_telegram_mode("user_hash")