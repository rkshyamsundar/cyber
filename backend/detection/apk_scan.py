"""APK scanning for college demo: in-memory parse, score, and respond."""

import hashlib
import tempfile
import os
from dataclasses import dataclass

from supabase_client import exact_lookup_known_apps


class ApkParseError(Exception):
    pass


HIGH_RISK_PERMISSIONS = {
    "android.permission.READ_SMS": 15,
    "android.permission.SEND_SMS": 15,
    "android.permission.RECEIVE_SMS": 10,
    "android.permission.BIND_ACCESSIBILITY_SERVICE": 25,
    "android.permission.SYSTEM_ALERT_WINDOW": 20,
    "android.permission.REQUEST_INSTALL_PACKAGES": 20,
    "android.permission.READ_CONTACTS": 10,
    "android.permission.BIND_DEVICE_ADMIN": 20,
}

SMS_COMBO_BONUS = 10

THRESHOLDS = {"safe_max": 29, "suspicious_max": 59}


def verdict_for(score: int) -> str:
    if score <= THRESHOLDS["safe_max"]:
        return "safe"
    if score <= THRESHOLDS["suspicious_max"]:
        return "suspicious"
    return "dangerous"


def parse_apk(apk_bytes: bytes) -> dict:
    """Parse APK in memory. Returns dict with package_name, permissions, sha256.
    Raises ApkParseError on failure."""
    try:
        from androguard.core.bytecodes.apk import APK
    except ImportError:
        raise ApkParseError("androguard not installed")

    sha256 = hashlib.sha256(apk_bytes).hexdigest()

    with tempfile.NamedTemporaryFile(suffix=".apk", delete=False) as tmp:
        tmp.write(apk_bytes)
        tmp_path = tmp.name

    try:
        apk = APK(tmp_path)
        package_name = apk.get_package()
        permissions = apk.get_permissions() or []
        return {
            "package_name": package_name,
            "permissions": permissions,
            "sha256": sha256,
        }
    except Exception as e:
        raise ApkParseError(f"Failed to parse APK: {e}")
    finally:
        try:
            os.unlink(tmp_path)
        except Exception:
            pass


def score_apk(parsed: dict, known_app: dict | None) -> dict:
    """Score the parsed APK. Returns dict with score, verdict, reasons, checks, etc."""
    score = 0
    reasons: list[dict] = []
    checks: list[dict] = []

    permissions = parsed.get("permissions", [])
    perm_set = set(permissions)

    # Check high-risk permissions
    for perm, weight in HIGH_RISK_PERMISSIONS.items():
        if perm in perm_set:
            score += weight
            reasons.append({
                "code": "HIGH_RISK_PERMISSION",
                "label": f"High-risk permission: {perm}",
                "detail": f"The app requests {perm}, which can be abused."
            })
            checks.append({
                "id": "permission_" + perm.split(".")[-1].lower(),
                "label": f"Permission: {perm}",
                "status": "warn",
                "detail": "High-risk permission detected"
            })

    # SMS read + send combo
    if "android.permission.READ_SMS" in perm_set and "android.permission.SEND_SMS" in perm_set:
        score += SMS_COMBO_BONUS
        reasons.append({
            "code": "SMS_COMBO",
            "label": "Can both read and send SMS",
            "detail": "The app can intercept OTPs and send messages silently."
        })
        checks.append({
            "id": "sms_combo",
            "label": "SMS read + send combo",
            "status": "fail",
            "detail": "Can intercept OTPs and send messages without user action"
        })

    # Known apps lookup
    package_name = parsed.get("package_name")
    fake_app = None
    if package_name and known_app:
        expected_pkg = known_app.get("package_name")
        expected_signer = known_app.get("official_signer_sha256")
        is_official = known_app.get("is_official", False)

        if expected_pkg == package_name:
            if is_official:
                fake_app = {
                    "status": "match",
                    "expected_package": expected_pkg,
                    "detected_package": package_name,
                    "expected_signer_sha256": expected_signer,
                    "detected_signer_sha256": "not_available",
                    "reason": "Package name matches official listing. Signer verification not available from uploaded file."
                }
            else:
                fake_app = {
                    "status": "mismatch",
                    "expected_package": expected_pkg,
                    "detected_package": package_name,
                    "expected_signer_sha256": expected_signer,
                    "detected_signer_sha256": "not_available",
                    "reason": "Package name matches known app but it's not marked as official."
                }
        else:
            fake_app = {
                "status": "mismatch",
                "expected_package": expected_pkg,
                "detected_package": package_name,
                "expected_signer_sha256": expected_signer,
                "detected_signer_sha256": "not_available",
                "reason": "Package name does not match the official listing for this app name."
            }
        checks.append({
            "id": "fake_app",
            "label": "Official app check",
            "status": "pass" if fake_app and fake_app["status"] == "match" else "fail",
            "detail": fake_app["reason"] if fake_app else "No known app entry for comparison"
        })
    elif package_name:
        fake_app = {
            "status": "unverified",
            "expected_package": "unknown",
            "detected_package": package_name,
            "expected_signer_sha256": None,
            "detected_signer_sha256": None,
            "reason": "No known app entry found for comparison. Cannot verify authenticity."
        }
        checks.append({
            "id": "fake_app",
            "label": "Official app check",
            "status": "unknown",
            "detail": fake_app["reason"]
        })

    # Hash check
    sha256 = parsed.get("sha256")
    hashes = {
        "sha256": sha256,
        "known_malware": False,
        "status": "unknown",
        "source": "local"
    }
    checks.append({
        "id": "hash_check",
        "label": "SHA-256 hash",
        "status": "unknown",
        "detail": f"SHA-256: {sha256}" if sha256 else "Hash not available"
    })

    # Cap score
    score = min(score, 100)
    verdict = verdict_for(score)

    # Summary
    summary = "A clean result is not a guarantee of safety. This is a risk estimate."

    return {
        "score": score,
        "verdict": verdict,
        "reasons": reasons,
        "checks": checks,
        "fake_app": fake_app,
        "hashes": hashes,
        "summary": summary,
    }


async def scan_apk_bytes(apk_bytes: bytes, caller_hash: str) -> dict:
    """Main entry point: parse, score, and return result dict matching frontend expectations."""
    # Parse APK
    try:
        parsed = parse_apk(apk_bytes)
        degraded = False
    except ApkParseError as e:
        # Return degraded result on parse failure
        return {
            "mode": "apk",
            "app": {
                "name": "Unknown",
                "package_name": None,
                "developer": None,
                "source": "upload",
            },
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
            "hashes": {
                "sha256": hashlib.sha256(apk_bytes).hexdigest() if apk_bytes else None,
                "known_malware": False,
                "status": "unknown",
                "source": "local"
            },
            "degraded": True,
            "needs_verification": True,
            "sample_data": False,
        }

    # Look up known app if package name found
    package_name = parsed.get("package_name")
    known_app = None
    if package_name:
        known_app = exact_lookup_known_apps(package_name)

    # Score
    scored = score_apk(parsed, known_app)

    # Build permissions list for frontend
    perms_output = []
    for perm in parsed.get("permissions", []):
        level = "high" if perm in HIGH_RISK_PERMISSIONS else "medium" if perm.startswith("android.permission.") else "low"
        if level in ("high", "medium"):
            perms_output.append({"id": perm, "level": level})

    return {
        "mode": "apk",
        "app": {
            "name": "Uploaded APK",
            "package_name": package_name,
            "developer": None,
            "source": "upload",
        },
        "verdict": scored["verdict"],
        "score": scored["score"],
        "summary": scored["summary"],
        "reasons": scored["reasons"],
        "permissions": perms_output,
        "checks": scored["checks"],
        "fake_app": scored["fake_app"],
        "hashes": scored["hashes"],
        "degraded": False,
        "needs_verification": True,
        "sample_data": False,
    }