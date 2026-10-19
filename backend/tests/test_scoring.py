import json
import pathlib

from detection.scoring import score_message

SAMPLES = json.loads(
    (pathlib.Path(__file__).parent / "samples.json").read_text(encoding="utf-8")
)


def test_scam_samples_at_least_8_of_10():
    hits = [s for s in SAMPLES["scam"] if score_message(s, None)["verdict"] == "scam"]
    print(f"\nscam samples classified as scam: {len(hits)}/10")
    for s in SAMPLES["scam"]:
        r = score_message(s, None)
        if r["verdict"] != "scam":
            print(f"  MISS [{r['verdict']} {r['score']}]: {s}")
    assert len(hits) >= 8


def test_benign_samples_at_least_8_of_10():
    hits = [s for s in SAMPLES["benign"] if score_message(s, None)["verdict"] == "safe"]
    print(f"benign samples classified as safe: {len(hits)}/10")
    for s in SAMPLES["benign"]:
        r = score_message(s, None)
        if r["verdict"] != "safe":
            print(f"  MISS [{r['verdict']} {r['score']}]: {s}")
    assert len(hits) >= 8


def test_score_is_capped_at_100():
    result = score_message(SAMPLES["scam"][0], None)
    assert result["score"] <= 100


def test_every_reason_has_code_label_evidence():
    result = score_message(SAMPLES["scam"][0], None)
    assert result["reasons"]
    for reason in result["reasons"]:
        assert set(reason) == {"code", "label", "evidence"}
        assert reason["evidence"]
