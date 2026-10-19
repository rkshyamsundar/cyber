"""Weighted rule scoring for the Scam Checker. Stateless, no storage, no network."""

from .patterns import COMBOS, RULES, SCORE_CAP, THRESHOLDS
from .url_checks import check_links

LINK_FLAG_WEIGHT = 15

ADVICE = {
    "safe": (
        "Nothing obvious stands out. Never share an OTP, PIN or password with anyone who "
        "calls, and if a message pressures you later, check it here first."
    ),
    "suspicious": (
        "Treat this with care. Do not click links or pay anything. Verify by calling the "
        "official number from the bank's website or app, not the number in the message."
    ),
    "scam": (
        "Do not reply, click or pay. Block the sender. If you already paid or shared "
        "details, contact your bank now and report it on the national cybercrime portal "
        "or at your police station."
    ),
}


def verdict_for(score: int) -> str:
    if score <= THRESHOLDS["safe_max"]:
        return "safe"
    if score <= THRESHOLDS["suspicious_max"]:
        return "suspicious"
    return "scam"


def _scam_type(verdict: str, codes: set[str], link_flags: list[str]) -> str:
    if verdict == "safe":
        return "unknown"
    if "DIGITAL_ARREST" in codes:
        return "digital_arrest"
    if codes & {"CREDENTIAL_REQUEST", "AUTHORITY_IMPERSONATION"} or link_flags:
        return "phishing"
    return "other"


def score_message(text: str | None, url: str | None) -> dict:
    haystack = "\n".join(part for part in (text, url) if part)
    reasons: list[dict] = []
    score = 0
    matched_codes: set[str] = set()

    for rule in RULES:
        for pattern in rule["patterns"]:
            match = pattern.search(haystack)
            if match:
                reasons.append(
                    {
                        "code": rule["code"],
                        "label": rule["label"],
                        "evidence": match.group(0).strip(),
                    }
                )
                matched_codes.add(rule["code"])
                score += rule["weight"]
                break  # one reason (with evidence) per rule group

    for combo in COMBOS:
        if set(combo["needs"]) <= matched_codes:
            reasons.append(
                {
                    "code": combo["code"],
                    "label": combo["label"],
                    "evidence": " + ".join(
                        next(
                            r["evidence"]
                            for r in reasons
                            if r["code"] == need
                        )
                        for need in combo["needs"]
                    ),
                }
            )
            score += combo["weight"]

    link_flags, link_reasons = check_links(text, url)
    reasons.extend(link_reasons)
    score += LINK_FLAG_WEIGHT * len(link_flags)

    score = min(score, SCORE_CAP)
    verdict = verdict_for(score)

    return {
        "verdict": verdict,
        "score": score,
        "scam_type": _scam_type(verdict, matched_codes, link_flags),
        "reasons": reasons,
        "link_flags": link_flags,
        "advice": ADVICE[verdict],
        "explanation": None,
    }
