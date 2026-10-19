"""Pattern-based link reputation. No external network calls, ever."""

import re
from urllib.parse import urlparse

SHORTENERS = (
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "goo.gl",
    "is.gd",
    "cutt.ly",
    "rb.gy",
    "shorturl.at",
    "ow.ly",
    "rebrand.ly",
    "s.id",
    "bl.ink",
    "lnkd.in",
)

KNOWN_TLDS = (
    "com", "in", "net", "org", "gov", "co", "io", "edu", "mil", "info", "biz",
    "top", "xyz", "click", "buzz", "loan", "monster", "rest", "ru", "cn",
    "tk", "ml", "cf", "gq", "zip", "mov", "me", "online", "site", "shop",
    # shortener and country endings seen on real scam links
    "ly", "gl", "gd", "gy", "at", "id", "to", "cc", "pw", "link",
)

SUSPICIOUS_TLDS = (
    "top", "xyz", "click", "buzz", "loan", "monster", "rest",
    "ru", "cn", "tk", "ml", "cf", "gq", "zip", "mov", "online", "site", "shop",
)

# brand token -> official domains that are allowed to carry it
BRANDS = {
    "hdfc": ("hdfcbank.com", "hdfc.com", "hdfcsec.com"),
    "icici": ("icicibank.com", "icici.com", "icicilombard.com"),
    "sbi": ("sbi.co.in", "onlinesbi.sbi", "sbi.in"),
    "axisbank": ("axisbank.co.in",),
    "paytm": ("paytm.com",),
    "phonepe": ("phonepe.com",),
    "paypal": ("paypal.com", "paypal.in"),
    "amazon": ("amazon.in", "amazon.com"),
    "flipkart": ("flipkart.com",),
    "rbi": ("rbi.org.in", "rbidraft.rbi.org.in"),
}

_URL_RE = re.compile(
    r"(?:https?://|www\.)[^\s<>\"']+"
    r"|\b[a-z0-9][a-z0-9-]{0,62}(?:\.[a-z0-9-]+)+(?::\d+)?(?:/[^\s<>\"']*)?",
    re.IGNORECASE,
)
_IPV4_RE = re.compile(r"^\d{1,3}(?:\.\d{1,3}){3}$")

FLAG_LABELS = {
    "shortened_url": "Uses a link shortener that hides the real destination",
    "ip_host": "The link points at a raw number address, not a real website name",
    "no_https": "The link is not secure (no https)",
    "lookalike_domain": "The website name imitates a well-known brand",
    "suspicious_tld": "The website ends in a domain often used for spam",
    "punycode": "The link contains hidden characters that disguise its name",
    "excessive_subdomains": "The link has an unusual number of sub-parts",
    "at_symbol_in_url": "The link uses @ in a way that can hide the real address",
}


def _clean(token: str) -> str:
    return token.strip().strip(".,;:!?)]}\"")


def extract_urls(text: str | None, url: str | None) -> list[str]:
    found: list[str] = []
    for source in (text or "", url or ""):
        for match in _URL_RE.finditer(source):
            token = _clean(match.group(0))
            if not token:
                continue
            is_scheme = bool(re.match(r"^(https?://|www\.)", token, re.IGNORECASE))
            host_part = token.split("://", 1)[-1].split("/", 1)[0].lower()
            tld = host_part.rsplit(".", 1)[-1] if "." in host_part else ""
            if not is_scheme and tld not in KNOWN_TLDS:
                continue
            if token not in found:
                found.append(token)
    if url:
        u = _clean(url.strip())
        if u and re.match(r"^(https?://|www\.)", u, re.IGNORECASE) and u not in found:
            found.append(u)
    return found


def _host(raw: str) -> str:
    candidate = raw if "://" in raw else "http://" + raw
    try:
        return (urlparse(candidate).hostname or "").lower()
    except ValueError:
        return ""


def check_links(text: str | None, url: str | None) -> tuple[list[str], list[dict]]:
    """Return (flags, reasons). One entry per flag found; no network I/O."""
    flags: list[str] = []
    reasons: list[dict] = []

    def add(flag: str, evidence: str) -> None:
        if flag in flags:
            return
        flags.append(flag)
        reasons.append(
            {
                "code": flag.upper(),
                "label": FLAG_LABELS[flag],
                "evidence": evidence,
            }
        )

    for raw in extract_urls(text, url):
        host = _host(raw)
        if not host:
            continue
        if any(host == s or host.endswith("." + s) for s in SHORTENERS):
            add("shortened_url", raw)
        if _IPV4_RE.match(host):
            add("ip_host", raw)
        if not raw.lower().startswith("https://"):
            add("no_https", raw)
        bare = host[4:] if host.startswith("www.") else host
        for brand, official in BRANDS.items():
            if brand in bare and not any(bare == d or bare.endswith("." + d) for d in official):
                add("lookalike_domain", raw)
                break
        tld = bare.rsplit(".", 1)[-1]
        if tld in SUSPICIOUS_TLDS:
            add("suspicious_tld", raw)
        if "xn--" in host or any(ord(ch) > 127 for ch in host):
            add("punycode", raw)
        if host.count(".") >= 4:
            add("excessive_subdomains", raw)
        if "@" in raw:
            add("at_symbol_in_url", raw)

    return flags, reasons
