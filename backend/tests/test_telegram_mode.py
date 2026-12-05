"""Test Telegram mode set/get roundtrip."""

import pytest
from unittest.mock import MagicMock, patch
from supabase_client import set_telegram_mode, get_telegram_mode, _set_client_for_test


class MockResponse:
    def __init__(self, status_code=200, json_data=None):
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


def test_set_and_get_telegram_mode():
    """Setting and getting a mode works with mocked Supabase."""
    client = MagicMock()
    
    # set_telegram_mode returns 200
    client.post.side_effect = [
        MockResponse(200, None),  # set_telegram_mode
        MockResponse(200, "scam_check"),  # get_telegram_mode returns scalar
    ]
    _set_client_for_test(client)
    
    try:
        # Set mode
        ok = set_telegram_mode("user_hash_123", "scam_check")
        assert ok is True
        
        # Get mode - scalar string
        mode = get_telegram_mode("user_hash_123")
        assert mode == "scam_check"
    finally:
        _set_client_for_test(None)


def test_get_telegram_mode_returns_array():
    """get_telegram_mode handles array response from Supabase."""
    client = MagicMock()
    
    # get_telegram_mode returns array ["scam_check"]
    client.post.return_value = MockResponse(200, ["scam_check"])
    _set_client_for_test(client)
    
    try:
        mode = get_telegram_mode("user_hash_123")
        assert mode == "scam_check"
    finally:
        _set_client_for_test(None)


def test_get_telegram_mode_empty_array():
    """get_telegram_mode returns None for empty array."""
    client = MagicMock()
    
    client.post.return_value = MockResponse(200, [])
    _set_client_for_test(client)
    
    try:
        mode = get_telegram_mode("user_hash_123")
        assert mode is None
    finally:
        _set_client_for_test(None)


def test_set_telegram_mode_error_returns_false():
    """set_telegram_mode returns False on error status."""
    client = MagicMock()
    client.post.return_value = MockResponse(500, {"error": "Server error"})
    _set_client_for_test(client)
    
    try:
        ok = set_telegram_mode("user_hash_123", "scam_check")
        assert ok is False
    finally:
        _set_client_for_test(None)