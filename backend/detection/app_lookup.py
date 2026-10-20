"""Name/package lookup against the public Google Play listing.

Only public listing metadata is read: package id, app name and developer.
The installed copy on a device cannot be inspected, so results never claim
a signer or file hash match.
"""

import json
import re

import httpx

PLAY_BASE = "https://play.google.com"
TIMEOUT_SECONDS = 8.0
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/124.0 Safari/537.36"
    ),
    "Accept-Language": "en-IN,en;q=0.9",
}
PACKAGE_RE = re.compile(r"^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z0-9_]+)+$")
PACKAGE_ID_RE = re.compile(r"/store/apps/details\?id=([A-Za-z0-9_.]+)")
LD_JSON_RE = re.compile(
    r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>', re.S
)
MAX_CANDIDATES = 3
STOPWORDS = {
    "app",
    "apps",
    "the",
    "and",
    "for",
    "with",
    "free",
    "pro",
    "android",
    "mobile",
    "best",
    "official",
}



class LookupUnavailable(RuntimeError):
    """The Play Store could not be reached."""


def _get(path, params):
    try:
        with httpx.Client(
            timeout=TIMEOUT_SECONDS, follow_redirects=True, headers=HEADERS
        ) as client:
            res = client.get(f"{PLAY_BASE}{path}", params=params)
    except httpx.HTTPError as exc:
        raise LookupUnavailable() from exc
    if res.status_code == 404:
        return None
    try:
        res.raise_for_status()
    except httpx.HTTPError as exc:
        raise LookupUnavailable() from exc
    return res.text


def _search_packages(html):
    seen = []
    for match in PACKAGE_ID_RE.finditer(html or ""):
        package = match.group(1)
        if package not in seen:
            seen.append(package)
    return seen


def _tokens(value):
    return {
        token
        for token in re.findall(r"[a-z0-9]+", str(value or "").lower())
        if len(token) >= 3 and token not in STOPWORDS
    }


def _relevant(query, name):
    return bool(_tokens(query) & _tokens(name))


def _listing(html):
    match = LD_JSON_RE.search(html or "")
    if not match:
        return None
    try:
        data = json.loads(match.group(1))
    except (json.JSONDecodeError, TypeError):
        return None
    if not isinstance(data, dict) or not data.get("name"):
        return None
    return data


def _developer(listing):
    author = listing.get("author")
    if isinstance(author, dict):
        name = author.get("name")
        if isinstance(name, str) and name.strip():
            return name.strip()
    return None


def _details(package):
    html = _get(
        "/store/apps/details", {"id": package, "hl": "en", "gl": "IN"}
    )
    if not html:
        return None
    return _listing(html)


def _result(package, listing):
    name = listing["name"].strip()
    developer = _developer(listing)
    url = f"{PLAY_BASE}/store/apps/details?id={package}"
    by = f" by {developer}" if developer else ""

    return {
        "mode": "lookup",
        "app": {
            "name": name,
            "package_name": package,
            "developer": developer,
            "source": "catalog",
        },
        "verdict": "safe",
        "score": 15,
        "summary": (
            f"Found the official Google Play listing for {name}{by}. "
            "Install only from that listing."
        ),
        "reasons": [
            {
                "code": "PLAY_LISTING_FOUND",
                "label": "Found on Google Play",
                "detail": f"{name} is listed on Google Play at {url}.",
            },
            {
                "code": "INSTALLED_COPY_UNVERIFIED",
                "label": "Installed copy not verified",
                "detail": (
                    "A lookup cannot inspect the app installed on your phone or "
                    "laptop. Compare the package name in system settings."
                ),
            },
        ],
        "permissions": [],
        "checks": [
            {
                "id": "package_match",
                "label": "Google Play listing",
                "status": "pass",
                "detail": f"Found package {package} on Google Play.",
            },
            {
                "id": "signer_match",
                "label": "Installed app signer",
                "status": "unknown",
                "detail": "A lookup cannot read the signer of the installed app.",
            },
            {
                "id": "permissions",
                "label": "Permissions",
                "status": "unknown",
                "detail": (
                    "Review the app's permissions in system settings after it is "
                    "installed."
                ),
            },
            {
                "id": "hash",
                "label": "File hash",
                "status": "unknown",
                "detail": "Upload the APK to hash a file you already have.",
            },
            {
                "id": "source",
                "label": "Listing source",
                "status": "pass",
                "detail": "Official Google Play listing.",
            },
        ],
        "fake_app": {
            "status": "unverified",
            "expected_package": package,
            "detected_package": None,
            "expected_signer_sha256": None,
            "detected_signer_sha256": None,
            "reason": (
                "Found the official Google Play listing. A lookup cannot read the "
                "signer of the app installed on your device."
            ),
        },
        "hashes": None,
        "degraded": False,
        "needs_verification": True,
        "sample_data": False,
    }


def lookup_app(query):
    """Return an AppScanResult-shaped dict, or None when not listed."""
    clean = str(query or "").strip()
    if not clean:
        return None

    if PACKAGE_RE.match(clean):
        listing = _details(clean)
        return _result(clean, listing) if listing else None

    search_html = _get(
        "/store/search", {"q": clean, "c": "apps", "hl": "en", "gl": "IN"}
    )
    for package in _search_packages(search_html)[:MAX_CANDIDATES]:
        listing = _details(package)
        if listing and _relevant(clean, listing["name"]):
            return _result(package, listing)
    return None
