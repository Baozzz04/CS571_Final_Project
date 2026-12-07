"""Build data/data.json for the NYC Air Quality & Asthma dashboard.

Downloads five indicators from the NYC Environment & Health Data Portal's public
data repository (github.com/nychealth/EHDP-data) plus the UHF42 neighborhood
boundaries (github.com/nycehs/NYC_geography), and writes one compact JSON file:

    {"rows":      [{id, name, borough, year, pm25, no2, ed_child, ed_adult, poverty}, ...],
     "city":      {"2019": {pm25, no2, ed_child, ed_adult, poverty}, ...},
     "geo":       GeoJSON FeatureCollection of the 42 UHF neighborhoods,
     "neighbors": {"107": [104, 105, ...], ...}}

Usage (Python 3.9+, standard library only), from the repo root:
    python3 scripts/build_data.py                      # download raw files to raw/, write data/uhf42.json
    python3 scripts/build_data.py --embed index.html   # ...and also refresh the data embedded in index.html
    python3 scripts/build_data.py --offline            # reuse files already in raw/

index.html is self-contained: it carries this JSON inline as `window.__DATA=...`, so it opens
directly from disk or GitHub Pages. --embed swaps that inline copy for the freshly built one.
"""
import argparse
import collections
import json
import os
import re
import urllib.request

EHDP = "https://raw.githubusercontent.com/nychealth/EHDP-data/production/indicators"
GEO_URL = "https://raw.githubusercontent.com/nycehs/NYC_geography/master/UHF42.geo.json"

# portal IndicatorID -> {MeasureID: field name in our data}
INDICATORS = {
    2023: {1425: "pm25"},      # Fine particles (PM2.5), annual mean, ug/m3        (NYCCAS)
    2025: {1431: "no2"},       # Nitrogen dioxide, annual mean, ppb                (NYCCAS)
    2379: {1196: "ed_child"},  # Asthma ED visits age 5-17, rate per 10,000        (SPARCS)
    2380: {1199: "ed_adult"},  # Asthma ED visits adults, age-adjusted per 10,000  (SPARCS)
    103:  {221: "poverty"},    # Neighborhood poverty, percent                     (ACS 5-year)
}


def fetch(url, path, offline):
    if not (offline and os.path.exists(path)):
        print("downloading", url)
        urllib.request.urlretrieve(url, path)
    with open(path) as f:
        return json.load(f)


def period_to_year(label):
    """'2019' -> 2019, 'Annual Average 2019' -> 2019, '2019-23' (ACS 5-year) -> 2023 (end year)."""
    m = re.search(r"(\d{4})-(\d{2,4})$", label)
    if m:
        end = m.group(2)
        return int(m.group(1)[:2] + end) if len(end) == 2 else int(end)
    m = re.search(r"\d{4}", label)
    return int(m.group(0)) if m else None


def ring_area(ring):
    return sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(ring, ring[1:]))


def polygons(geom):
    return geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]


def round_coords(c):
    if isinstance(c[0], (int, float)):
        return [round(c[0], 5), round(c[1], 5)]
    return [round_coords(x) for x in c]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw", default="raw")
    ap.add_argument("--out", default="data/uhf42.json")
    ap.add_argument("--embed", metavar="HTML", help="also replace the window.__DATA=... block inside this HTML file")
    ap.add_argument("--offline", action="store_true")
    a = ap.parse_args()
    os.makedirs(a.raw, exist_ok=True)
    os.makedirs(os.path.dirname(a.out), exist_ok=True)

    periods = {t["TimePeriodID"]: t["TimePeriod"]
               for t in fetch(f"{EHDP}/metadata/TimePeriods.json", f"{a.raw}/TimePeriods.json", a.offline)}

    recs = collections.defaultdict(dict)   # (uhf_id, year) -> {field: value}
    city = collections.defaultdict(dict)   # year -> {field: value}
    for ind, measures in INDICATORS.items():
        d = fetch(f"{EHDP}/data/{ind}.json", f"{a.raw}/ind_{ind}.json", a.offline)
        for m, gtype, gid, t, v in zip(d["MeasureID"], d["GeoType"], d["GeoID"], d["TimePeriodID"], d["Value"]):
            if m not in measures or v in (None, ""):
                continue
            year = period_to_year(periods[t])
            if year is None:
                continue
            if gtype == "UHF42":
                recs[(gid, year)][measures[m]] = round(float(v), 2)
            elif gtype == "Citywide":
                city[year][measures[m]] = round(float(v), 2)

    geo = fetch(GEO_URL, f"{a.raw}/UHF42.geo.json", a.offline)
    names = {f["properties"]["GEOCODE"]: (f["properties"]["GEONAME"], f["properties"]["BOROUGH"])
             for f in geo["features"]}
    rows = [{"id": gid, "name": names[gid][0], "borough": names[gid][1], "year": y, **fields}
            for (gid, y), fields in sorted(recs.items()) if gid in names]
    keep = {r["id"] for r in rows}
    geo["features"] = [f for f in geo["features"] if f["properties"]["GEOCODE"] in keep]

    # Adjacency: two neighborhoods are neighbors if their boundaries share >= 2 vertices.
    verts = {f["properties"]["GEOCODE"]: {(round(x, 4), round(y, 4))
                                          for p in polygons(f["geometry"]) for ring in p for x, y in ring}
             for f in geo["features"]}
    neighbors = {str(i): sorted(j for j in verts if j != i and len(verts[i] & verts[j]) >= 2) for i in verts}

    # D3 expects exterior rings clockwise and holes counter-clockwise; also trim precision.
    for f in geo["features"]:
        for p in polygons(f["geometry"]):
            for k, ring in enumerate(p):
                if (ring_area(ring) < 0) != (k == 0):
                    ring.reverse()
        f["geometry"]["coordinates"] = round_coords(f["geometry"]["coordinates"])

    out = {"rows": rows, "city": {str(k): v for k, v in sorted(city.items())}, "geo": geo, "neighbors": neighbors}
    with open(a.out, "w") as f:
        json.dump(out, f, separators=(",", ":"))

    print(f"wrote {a.out}: {len(rows)} neighborhood-year rows, {len(geo['features'])} neighborhoods")
    if a.embed:
        html = open(a.embed, encoding="utf-8").read()
        payload = json.dumps(out, separators=(",", ":")).replace("</", "<\\/")
        new, n = re.subn(r"window\.__DATA=.*?;</script>", lambda m: "window.__DATA=" + payload + ";</script>", html, count=1, flags=re.S)
        if n != 1:
            raise SystemExit(f"no window.__DATA=...;</script> block found in {a.embed}")
        open(a.embed, "w", encoding="utf-8").write(new)
        print(f"embedded fresh data into {a.embed}")
    for k in ("pm25", "no2", "ed_child", "ed_adult", "poverty"):
        ys = sorted({r["year"] for r in rows if k in r})
        print(f"  {k:9s} {ys[0]}-{ys[-1]}")


if __name__ == "__main__":
    main()
