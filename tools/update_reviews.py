#!/usr/bin/env python3
"""Pull the clinic's Google rating + review count and patch it into the site.

Runs daily from .github/workflows/update-reviews.yml. Edits the source files and
the built pages directly (no full build, so page dates don't churn every day).

Env:
  GOOGLE_PLACES_API_KEY  required
  GOOGLE_PLACE_ID        optional; looked up by name + address if missing
"""
import json, os, re, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILES = ["index.html", "src/home.html", "es/index.html", "src/es-home.html"]
QUERY = "Colleyville Chiropractic, 1001 Glade Rd Suite 120, Colleyville, TX 76034"
KEY = os.environ.get("GOOGLE_PLACES_API_KEY", "").strip()


def call(url, fields, body=None):
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode() if body else None,
        method="POST" if body else "GET",
        headers={"X-Goog-Api-Key": KEY, "X-Goog-FieldMask": fields,
                 "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)


def place_id():
    pid = os.environ.get("GOOGLE_PLACE_ID", "").strip()
    if pid:
        return pid
    res = call("https://places.googleapis.com/v1/places:searchText",
               "places.id,places.formattedAddress", {"textQuery": QUERY})
    for p in res.get("places", []):
        if "1001 Glade" in p.get("formattedAddress", ""):
            print(f"Place ID: {p['id']} (save as GOOGLE_PLACE_ID secret)")
            return p["id"]
    sys.exit(f"Couldn't find the clinic on Google Places: {res}")


def main():
    if not KEY:
        sys.exit("GOOGLE_PLACES_API_KEY is not set")
    d = call(f"https://places.googleapis.com/v1/places/{place_id()}",
             "rating,userRatingCount")
    count, rating = int(d.get("userRatingCount", 0)), d.get("rating")
    if count < 1 or not rating:
        sys.exit(f"Bad data from Google, not touching the site: {d}")
    r = f"{float(rating):.1f}"
    print(f"Google says {r} stars from {count} reviews")

    subs = [
        (r'data-count="\d+">\d+<', f'data-count="{count}">{count}<'),
        (r'<b>\d\.\d (<span class="mini-stars")', rf'<b>{r} \1'),
        (r'Rated \d\.\d from \d+ Google', f'Rated {r} from {count} Google'),
        (r'Calificación de \d\.\d en \d+ reseñas', f'Calificación de {r} en {count} reseñas'),
    ]
    changed = 0
    for name in FILES:
        f = ROOT / name
        text = new = f.read_text(encoding="utf-8")
        for pat, rep in subs:
            new = re.sub(pat, rep, new)
        if new != text:
            f.write_text(new, encoding="utf-8")
            changed += 1
    print(f"Updated {changed} file(s)" if changed else "Already up to date")


if __name__ == "__main__":
    main()
