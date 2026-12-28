"""Rebuilds data/places/*.json from two US government files.
Usage: python3 -I build_places.py <Census place gazetteer .txt> <USGS GNIS DomesticNames .txt> <output folder>
Not needed for normal use of the extension."""
import csv, json, os, re, sys, unicodedata
from collections import defaultdict
census, gnis, out = sys.argv[1:4]
STATES = dict(zip("Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|District of Columbia|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming|Puerto Rico".split("|"),
 "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY PR".split()))
def norm(s):  # must match normName() in filter.js
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if not unicodedata.combining(c)).lower()
    s = re.sub(r"[.'\u2019]", "", s)
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    s = re.sub(r"^(st|ste) ", lambda m: "saint " if m[1] == "st" else "sainte ", s)
    s = re.sub(r"^mt ", "mount ", s)
    return re.sub(r"^ft ", "fort ", s)
SUFFIX = re.compile(r" (city and borough|consolidated government \(balance\)|metropolitan government \(balance\)|metro government \(balance\)|unified government \(balance\)|urban county|city \(balance\)|\(balance\)|municipality|city|town|village|borough|CDP|comunidad|zona urbana|corporation|plantation|township)$")
cen, geo = defaultdict(lambda: defaultdict(list)), defaultdict(lambda: defaultdict(list))
def add(d, st, name, lat, lon):
    pts = d[st][norm(name)]
    p = [round(lat, 3), round(lon, 3)]
    if all(abs(p[0]-q[0]) > .03 or abs(p[1]-q[1]) > .03 for q in pts): pts.append(p)
with open(census, encoding="utf-8-sig") as f:
    for r in csv.DictReader(f, delimiter="|"):
        r = {k.strip(): (v or "").strip() for k, v in r.items()}
        name = SUFFIX.sub("", r["NAME"])
        add(cen, r["USPS"], name, float(r["INTPTLAT"]), float(r["INTPTLONG"]))
with open(gnis, encoding="utf-8-sig") as f:
    for r in csv.DictReader(f, delimiter="|", quoting=csv.QUOTE_NONE):
        if r["feature_class"] != "Populated Place" or r["state_name"] not in STATES: continue
        lat, lon = float(r["prim_lat_dec"] or 0), float(r["prim_long_dec"] or 0)
        if not lat: continue
        name = re.sub(r" \(historical\)$", "", r["feature_name"])
        if name != r["feature_name"]: continue
        if re.search(r"(Mobile Home|Trailer) (Park|Court)|Subdivision", name): continue
        add(geo, STATES[r["state_name"]], name, lat, lon)
os.makedirs(out, exist_ok=True); n = 0
for st in sorted(set(cen) | set(geo)):
    # Census towns win; the USGS list only fills in names the Census does not have.
    m = {**geo[st], **cen[st]}
    m.pop("", None); n += len(m)
    # flat [lat, lon, lat, lon...]; more than one pair = several places share the name
    json.dump({k: [x for p in m[k] for x in p] for k in sorted(m)}, open(f"{out}/{st}.json", "w"), separators=(",", ":"))
print(n, "names,", len(os.listdir(out)), "files")
