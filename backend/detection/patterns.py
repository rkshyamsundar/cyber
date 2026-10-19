"""Keyword/phrase rules for the scam checker. Pure data, no network calls."""

import re


def _phrase_pattern(phrase: str) -> re.Pattern:
    parts = [re.escape(w) for w in phrase.split()]
    return re.compile(r"\b" + r"\s+".join(parts) + r"\b", re.IGNORECASE)


RULES = [
    {
        "code": "URGENCY",
        "label": "Pressures you to act immediately",
        "weight": 15,
        "phrases": [
            "immediately",
            "within 24 hours",
            "last warning",
            "act now",
            "expires today",
            "act fast",
            "right away",
            "last chance",
        ],
    },
    {
        "code": "AUTHORITY_IMPERSONATION",
        "label": "Claims to be a police, government or bank official",
        "weight": 20,
        "phrases": [
            "police",
            "cbi",
            "customs",
            "court",
            "rbi",
            "cyber cell",
            "officer",
            "government",
            "govt",
            "income tax",
            "immigration",
            "state bank",
            "hdfc",
            "icici",
            "axis bank",
            "sbi",
        ],
    },
    {
        "code": "DIGITAL_ARREST",
        "label": "Uses digital-arrest scripting",
        "weight": 25,
        "phrases": [
            "digital arrest",
            "video call",
            "do not disconnect",
            "case registered",
            "arrest warrant",
            "money laundering",
            "parcel seized",
        ],
    },
    {
        "code": "SECRECY_ISOLATION",
        "label": "Tells you to keep it secret or stay on the call",
        "weight": 20,
        "phrases": [
            "do not tell anyone",
            "don't tell anyone",
            "stay on the call",
            "keep this confidential",
            "tell no one",
            "do not discuss this",
        ],
    },
    {
        "code": "PAYMENT_PRESSURE",
        "label": "Demands money, a transfer or payment details",
        "weight": 20,
        "phrases": [
            "transfer",
            "upi",
            "verification deposit",
            "gift card",
            "gift cards",
            "crypto",
            "pay fine",
            "account number",
            "bitcoin",
        ],
    },
    {
        "code": "CREDENTIAL_REQUEST",
        "label": "Asks for OTP, PIN, password or identity details",
        "weight": 20,
        "phrases": [
            "otp",
            "pin",
            "password",
            "cvv",
            "kyc update",
            "aadhaar",
            "aadhar",
            "pan number",
        ],
    },
]

# Extra weight when two specific groups appear together.
COMBOS = [
    {
        "code": "COMBINATION_AUTHORITY_PAYMENT",
        "label": "A supposed authority demanding money",
        "weight": 15,
        "needs": ["AUTHORITY_IMPERSONATION", "PAYMENT_PRESSURE"],
    },
    {
        "code": "COMBINATION_SECRECY_PAYMENT",
        "label": "Demands secrecy while asking for money",
        "weight": 15,
        "needs": ["SECRECY_ISOLATION", "PAYMENT_PRESSURE"],
    },
]

THRESHOLDS = {"safe_max": 29, "suspicious_max": 59}  # 0-29 safe, 30-59 suspicious, 60-100 scam
SCORE_CAP = 100

for _rule in RULES:
    _rule["patterns"] = [_phrase_pattern(p) for p in _rule["phrases"]]
