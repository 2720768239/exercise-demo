#!/usr/bin/env python3
"""Download ExerciseDB GIFs to local assets/gifs/ folder."""

import json
import os
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "data" / "exercises.json"
GIF_DIR = ROOT / "assets" / "gifs"
CDN_BASE = "https://static.exercisedb.dev/media/{media_id}.gif"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "Referer": "https://exercisedb.dev/",
}
WORKERS = 8
RETRIES = 3


def download_one(media_id: str) -> tuple[str, bool, str]:
    dest = GIF_DIR / f"{media_id}.gif"
    if dest.exists() and dest.stat().st_size > 1000:
        return media_id, True, "exists"

    url = CDN_BASE.format(media_id=media_id)
    for attempt in range(1, RETRIES + 1):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = resp.read()
            if len(data) < 500:
                raise ValueError(f"file too small ({len(data)} bytes)")
            dest.write_bytes(data)
            return media_id, True, "ok"
        except Exception as exc:
            if attempt == RETRIES:
                return media_id, False, str(exc)
            time.sleep(attempt * 0.8)
    return media_id, False, "unknown"


def update_json(exercises: list) -> None:
    for ex in exercises:
        mid = ex.get("media_id")
        if mid:
            ex["gif_url"] = f"assets/gifs/{mid}.gif"
            ex["image"] = ex["gif_url"]
    DATA_FILE.write_text(json.dumps(exercises, ensure_ascii=False, indent=2), encoding="utf-8")


def main() -> int:
    GIF_DIR.mkdir(parents=True, exist_ok=True)

    with DATA_FILE.open(encoding="utf-8") as f:
        exercises = json.load(f)

    media_ids = sorted({ex["media_id"] for ex in exercises if ex.get("media_id")})
    print(f"Total exercises: {len(exercises)}")
    print(f"Unique GIFs: {len(media_ids)}")

    ok = fail = 0
    failed_ids: list[str] = []

    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        futures = {pool.submit(download_one, mid): mid for mid in media_ids}
        done = 0
        for fut in as_completed(futures):
            mid, success, msg = fut.result()
            done += 1
            if success:
                ok += 1
            else:
                fail += 1
                failed_ids.append(mid)
                print(f"FAIL {mid}: {msg}")
            if done % 50 == 0 or done == len(media_ids):
                print(f"Progress: {done}/{len(media_ids)} (ok={ok}, fail={fail})")

    update_json(exercises)
    print(f"\nDone. Downloaded/existing: {ok}, failed: {fail}")

    if failed_ids:
        fail_file = ROOT / "scripts" / "failed_gifs.txt"
        fail_file.write_text("\n".join(failed_ids), encoding="utf-8")
        print(f"Failed IDs saved to {fail_file}")

    return 1 if fail else 0


if __name__ == "__main__":
    sys.exit(main())
