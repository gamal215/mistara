#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build-time data fetch for the «مجاني» page.

Runs in GitHub Actions (daily). Writes free-games/data/live.json with:
  generated_at  – when this file was produced
  sources{}     – per-source status: ok / error, count, last_success, message

A source that fails keeps its previous items and its last_success date,
so the page can show "بيانات [المصدر] آخر تحديث ناجح: [التاريخ]" instead of
pretending stale data is live.

No secrets, no writes outside free-games/data/.
"""
import json
import os
import ssl
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "live.json")
UA = "free-games-build/1.0 (+https://gamal215.github.io/mistara/free-games/)"
TIMEOUT = 25


def now_iso():
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def get_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    ctx = ssl.create_default_context()
    with urllib.request.urlopen(req, timeout=TIMEOUT, context=ctx) as r:
        raw = r.read()
    if not raw or len(raw) < 20:
        raise ValueError("empty response")
    return json.loads(raw.decode("utf-8", "replace"))


def fetch_gamerpower():
    data = get_json("https://www.gamerpower.com/api/giveaways?platform=pc&sort-by=date")
    out = []
    for g in data:
        if not isinstance(g, dict):
            continue
        url = (g.get("open_giveaway_url") or "").strip()
        title = (g.get("title") or "").strip()
        if not url or not title:
            continue
        out.append({
            "title": title,
            "url": url,
            "desc": (g.get("description") or "")[:200],
            "store": (g.get("platforms") or "").strip(),
            "worth": (g.get("worth") or "").strip(),
            "end": (g.get("end_date") or "").strip(),
            "type": (g.get("type") or "").strip(),
            "image": (g.get("image") or "").strip(),
        })
    return out


def fetch_freetogame():
    data = get_json("https://www.freetogame.com/api/games")
    out = []
    for g in data[:80]:
        if not isinstance(g, dict):
            continue
        url = (g.get("game_url") or "").strip()
        if not url:
            continue
        out.append({
            "title": (g.get("title") or "").strip(),
            "url": url,
            "desc": (g.get("short_description") or "")[:200],
            "genre": (g.get("genre") or "").strip(),
            "platform": (g.get("platform") or "").strip(),
            "image": (g.get("thumbnail") or "").strip(),
        })
    return out


REPOS = [
    ("luanti-org/luanti", "Luanti"),
    ("CleverRaven/Cataclysm-DDA", "Cataclysm: DDA"),
    ("OpenTTD/OpenTTD", "OpenTTD"),
    ("microsoft/microsoft.github.io", None),
]


def fetch_releases():
    out = []
    for repo, name in REPOS:
        if not name:
            continue
        try:
            rel = get_json("https://api.github.com/repos/%s/releases/latest" % repo)
        except Exception:
            continue
        tag = rel.get("tag_name") or ""
        if not tag:
            continue
        out.append({
            "title": "%s %s" % (name, tag),
            "url": rel.get("html_url") or ("https://github.com/%s" % repo),
            "desc": (rel.get("name") or "")[:120],
            "published": (rel.get("published_at") or "")[:10],
        })
    return out


SOURCES = [
    ("gamerpower", "GamerPower", fetch_gamerpower),
    ("freetogame", "FreeToGame", fetch_freetogame),
    ("github", "GitHub releases", fetch_releases),
]


def main():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    prev = {}
    if os.path.exists(OUT):
        try:
            with open(OUT, encoding="utf-8") as f:
                prev = json.load(f)
        except Exception:
            prev = {}

    result = {"generated_at": now_iso(), "sources": {}}
    failures = 0
    for key, label, fn in SOURCES:
        old = (prev.get("sources") or {}).get(key) or {}
        try:
            items = fn()
            if not items:
                raise ValueError("no items")
            result["sources"][key] = {
                "label": label,
                "status": "ok",
                "count": len(items),
                "last_success": result["generated_at"],
                "items": items,
            }
        except Exception as e:  # keep the old data, say it is old
            failures += 1
            result["sources"][key] = {
                "label": label,
                "status": "error",
                "count": len(old.get("items") or []),
                "last_success": old.get("last_success") or "",
                "message": str(e)[:160],
                "items": old.get("items") or [],
            }
            print("[warn] %s failed: %s" % (label, e), file=sys.stderr)

    if failures == len(SOURCES):
        print("[fatal] every source failed — leaving the previous file untouched", file=sys.stderr)
        return 1

    tmp = OUT + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=1)
    os.replace(tmp, OUT)
    print("wrote %s (%d sources, %d failures)" % (OUT, len(SOURCES), failures))
    return 0


if __name__ == "__main__":
    sys.exit(main())
