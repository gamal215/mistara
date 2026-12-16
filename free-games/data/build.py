#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build-time data fetch for the «مجاني» page.

Runs headless (daily, from our own scheduler). Writes free-games/data/live.json:

  generated_at      when this file was produced
  publishable[]     items that have an OFFICIAL store/project link (safe to show)
  leads{}           sources kept as leads only (no official link resolved yet)
  sources{}         per-source status: ok/error, count, last_success, message

Rules baked in:
  * a source that fails keeps its previous items and its last_success date
  * if every source fails, the old file is left untouched (no empty commits)
  * nothing is published unless its link is the store's or project's own page
"""
import json
import os
import re
import ssl
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "live.json")
UA = "free-games-build/1.0 (+https://gamal215.github.io/mistara/free-games/)"
TIMEOUT = 25
COUNTRY = "EG"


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


# ---------------------------------------------------------------- Epic (official)
def fetch_epic():
    """Epic's own promotions API, filtered to Egypt: official store URLs."""
    url = ("https://store-site-backend-static-ipv4.ak.epicgames.com/freeGamesPromotions"
           "?locale=ar&country=%s&allowCountries=%s" % (COUNTRY, COUNTRY))
    data = get_json(url)
    els = data["data"]["Catalog"]["searchStore"]["elements"]
    out = []
    for e in els:
        title = (e.get("title") or "").strip()
        slug = e.get("productSlug") or e.get("urlSlug") or ""
        if isinstance(slug, list):
            slug = slug[0] if slug else ""
        slug = str(slug).strip()
        if not title or not slug or slug in ("[]", "null", "None") or not re.match(r"^[A-Za-z0-9._-]+$", slug):
            continue
        promos = (e.get("promotions") or {})
        off = promos.get("promotionalOffers") or []
        ends = ""
        if off and off[0].get("promotionalOffers"):
            ends = (off[0]["promotionalOffers"][0].get("endDate") or "")[:10]
        out.append({
            "title": title,
            "store": "Epic Games Store",
            "url": "https://store.epicgames.com/ar/p/%s" % slug,
            "ends": ends,
            "free_now": bool(off),
            "region": "EG",
            "region_basis": "Epic بيدي عروضه عالميًا، والـAPI هنا مفلتر على مصر (country=EG)",
            "offer": ("مجاني مؤقتًا — عرض Epic" + (" لحد " + ends if ends else "")) if off else "مش مجاني دلوقتي",
            "desc": (e.get("description") or "")[:200],
        })
    if not out:
        raise ValueError("no items")
    return out


# ---------------------------------------------------------------- GitHub (official)
REPOS = [
    ("luanti-org/luanti", "Luanti"),
    ("CleverRaven/Cataclysm-DDA", "Cataclysm: DDA"),
    ("OpenTTD/OpenTTD", "OpenTTD"),
    ("SuperTuxKart/stk-code", "SuperTuxKart"),
]


def fetch_github():
    out = []
    for repo, name in REPOS:
        try:
            rel = get_json("https://api.github.com/repos/%s/releases/latest" % repo)
        except Exception as e:
            print("  [github] %s: %s" % (repo, e), file=sys.stderr)
            continue
        tag = rel.get("tag_name") or ""
        if not tag:
            continue
        out.append({
            "title": "%s %s" % (name, tag),
            "store": "GitHub (المشروع الرسمي)",
            "url": rel.get("html_url") or ("https://github.com/%s" % repo),
            "published": (rel.get("published_at") or "")[:10],
            "region": "global",
            "region_basis": "إصدار رسمي على GitHub — متاح للتحميل من أي مكان",
            "offer": "مجاني للأبد — تحميل من المشروع",
            "desc": (rel.get("name") or "")[:120],
        })
    if not out:
        raise ValueError("no releases")
    return out


# ---------------------------------------------------------------- Internet Archive (official)
def fetch_archive():
    q = ('https://archive.org/advancedsearch.php?q=collection%3Asoftwarelibrary_'
         'msdos_games+AND+mediatype%3Asoftware&fl%5B%5D=identifier&fl%5B%5D=title'
         '&fl%5B%5D=year&rows=15&page=1&output=json')
    data = get_json(q)
    docs = data["response"]["docs"]
    out = []
    for d in docs:
        ident = d.get("identifier")
        title = d.get("title")
        if isinstance(title, list):
            title = title[0] if title else ""
        if not ident or not title:
            continue
        out.append({
            "title": title,
            "store": "Internet Archive",
            "url": "https://archive.org/details/%s" % ident,
            "year": d.get("year") or "",
            "region": "global",
            "region_basis": "أرشيف الإنترنت الرسمي — متاح من أي مكان",
            "offer": "بيتلعب في المتصفح — مش محتاج تحميل",
            "desc": "بيتلعب في المتصفح بمشغّل المكتبة الرسمي",
        })
    if not out:
        raise ValueError("no items")
    return out


# ---------------------------------------------------------------- leads only
def fetch_gamerpower():
    """Leads: GamerPower's own redirect links are NOT official store links."""
    data = get_json("https://www.gamerpower.com/api/giveaways?platform=pc&sort-by=date")
    out = []
    for g in data:
        if not isinstance(g, dict):
            continue
        title = (g.get("title") or "").strip()
        if not title:
            continue
        out.append({
            "title": title,
            "platform": (g.get("platforms") or "").strip(),
            "ends": (g.get("end_date") or "").strip(),
            "lead_url": (g.get("open_giveaway_url") or "").strip(),
            "note": "لينك GamerPower مش لينك متجر — لازم فك التحويل قبل النشر",
        })
    if not out:
        raise ValueError("no items")
    return out


def fetch_freetogame():
    data = get_json("https://www.freetogame.com/api/games")
    out = []
    for g in data[:80]:
        if not isinstance(g, dict):
            continue
        out.append({
            "title": (g.get("title") or "").strip(),
            "genre": (g.get("genre") or "").strip(),
            "lead_url": (g.get("game_url") or "").strip(),
            "note": "لينك FreeToGame نفسه — مش صفحة اللعبة الرسمية",
        })
    if not out:
        raise ValueError("no items")
    return out



# ---------------------------------------------------------------- Steam deals (official)
def fetch_steam_deals():
    """Steam's own featured categories, priced for Egypt (cc=EG)."""
    data = get_json("https://store.steampowered.com/api/featuredcategories?cc=EG&l=ar")
    items = (data.get("specials") or {}).get("items") or []
    out = []
    for it in items:
        appid = it.get("id")
        name = (it.get("name") or "").strip()
        pct = int(it.get("discount_percent") or 0)
        if not appid or not name or pct <= 0:
            continue
        out.append({
            "title": name,
            "store": "Steam",
            "url": "https://store.steampowered.com/app/%s/" % appid,
            "kind": "deal",
            "discount": pct,
            "price_old": it.get("original_price") or 0,
            "price_new": it.get("final_price") or 0,
            "currency": it.get("currency") or "",
            "region": "EG",
            "region_basis": "أسعار Steam مسحوبة بـcc=EG (مصر) وبعملة المتجر نفسه",
            "offer": "خصم %d%%" % pct,
            "desc": "خصم على Steam — السعر والخصم من API ستيم الرسمي",
            "ends": "",
            "ends_note": "التاريخ مش معلن",
        })
    if not out:
        raise ValueError("no deals")

    # تاريخ آخر يوم: من appdetails الرسمي، للعناصر اللي عليها خصم بس
    for it in out:
        appid = it["url"].rstrip("/").split("/")[-1]
        try:
            d = get_json("https://store.steampowered.com/api/appdetails?appids=%s&cc=EG&l=ar&filters=price_overview" % appid)
            po = ((d.get(str(appid)) or {}).get("data") or {}).get("price_overview") or {}
            exp = int(po.get("discount_expiration") or 0)
            if exp:
                it["ends"] = datetime.utcfromtimestamp(exp).strftime("%Y-%m-%d")
                it["ends_note"] = ""
        except Exception as e:
            print("  [appdetails] %s: %s" % (appid, e), file=sys.stderr)
        time.sleep(0.4)
    return out


PUBLISH = [("epic", "Epic Games Store (رسمي)", fetch_epic),
           ("steam", "Steam (خصومات رسمية)", fetch_steam_deals),
           ("github", "GitHub releases (رسمي)", fetch_github),
           ("archive", "Internet Archive (رسمي)", fetch_archive)]
LEADS = [("gamerpower", "GamerPower (لينكات تحويل)", fetch_gamerpower),
         ("freetogame", "FreeToGame (لينكات داخلية)", fetch_freetogame)]


def main():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    prev = {}
    if os.path.exists(OUT):
        try:
            with open(OUT, encoding="utf-8") as f:
                prev = json.load(f)
        except Exception:
            prev = {}

    result = {"generated_at": now_iso(), "country": COUNTRY, "publishable": [],
              "leads": {}, "sources": {}}
    failures = 0

    for key, label, fn in PUBLISH:
        old = (prev.get("sources") or {}).get(key) or {}
        try:
            items = fn()
            result["sources"][key] = {"label": label, "status": "ok", "count": len(items),
                                      "publishable": True,
                                      "last_success": result["generated_at"], "items": items}
            result["publishable"].extend(items)
            print("  [ok]   %-34s %3d عنصر" % (label, len(items)))
        except Exception as e:
            failures += 1
            kept = old.get("items") or []
            result["sources"][key] = {"label": label, "status": "error", "count": len(kept),
                                      "publishable": True,
                                      "last_success": old.get("last_success") or "",
                                      "message": str(e)[:160], "items": kept}
            result["publishable"].extend(kept)
            print("  [fail] %-34s %s (احتفظنا بـ%d من قبل)" % (label, e, len(kept)))

    for key, label, fn in LEADS:
        old = (prev.get("sources") or {}).get(key) or {}
        try:
            items = fn()
            result["leads"][key] = items
            result["sources"][key] = {"label": label, "status": "ok", "count": len(items),
                                      "publishable": False,
                                      "last_success": result["generated_at"], "items": []}
            print("  [lead] %-34s %3d عنصر (مش منشور)" % (label, len(items)))
        except Exception as e:
            failures += 1
            kept = old.get("items") or []
            result["leads"][key] = prev.get("leads", {}).get(key) or []
            result["sources"][key] = {"label": label, "status": "error", "count": len(kept),
                                      "publishable": False,
                                      "last_success": old.get("last_success") or "",
                                      "message": str(e)[:160], "items": []}
            print("  [fail] %-34s %s" % (label, e))

    if failures >= len(PUBLISH) + len(LEADS):
        print("[fatal] كل المصادر فشلت — الملف القديم زي ما هو، مفيش كتابة.")
        return 1
    if not result["publishable"]:
        print("[fatal] مفيش ولا عنصر بلينك رسمي — مش هكتب ملف فاضي.")
        return 1

    changed = True
    old_pub = prev.get("publishable") or []
    if old_pub and [(i.get("url"), i.get("title")) for i in old_pub] == \
            [(i.get("url"), i.get("title")) for i in result["publishable"]]:
        changed = False

    tmp = OUT + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=1)
    os.replace(tmp, OUT)

    print("")
    print("publishable: %d | leads: %d | failures: %d | changed: %s"
          % (len(result["publishable"]),
             sum(len(v) for v in result["leads"].values()), failures,
             "yes" if changed else "no"))
    print("wrote %s" % OUT)
    return 0


if __name__ == "__main__":
    sys.exit(main())
