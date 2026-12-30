"""Refresh actor portraits from Wikipedia; run with Python 3 (no API keys)."""
import json, re, time, unicodedata, urllib.parse, urllib.request
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
def key(name):
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", name).encode("ascii", "ignore").decode().lower())
def request(params):
    url = "https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode(params)
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "VisionePersonalCatalog/1.0"}), timeout=30) as r:
        return json.load(r)
def batch(names):
    data = request(dict(action="query", format="json", formatversion=2, prop="pageimages|pageprops|pageterms", piprop="thumbnail", pithumbsize=400, wbptterms="description", redirects=1, titles="|".join(names)))
    query = data.get("query", {})
    aliases = {x["from"]: x["to"] for x in query.get("normalized", []) + query.get("redirects", [])}
    pages = {p["title"]: p for p in query.get("pages", [])}
    result = {}
    for name in names:
        title = name
        for _ in range(5):
            if title not in aliases: break
            title = aliases[title]
        page = pages.get(title, {})
        desc = (page.get("pageprops", {}).get("wikibase-shortdesc", "") + " " + " ".join(page.get("terms", {}).get("description", []))).lower()
        if "disambiguation" in page.get("pageprops", {}) or not page.get("thumbnail") or not any(word in desc for word in ["actor", "actress", "comedian", "performer", "singer", "rapper", "wrestler", "filmmaker", "model", "director"]): continue
        result[key(re.sub(r" \(.*?\)$", "", name))] = {"image": page["thumbnail"]["source"].split("?")[0], "source": "https://en.wikipedia.org/wiki/" + urllib.parse.quote(title.replace(" ", "_")), "credit": "Wikipedia / Wikimedia Commons"}
    return result
if __name__ == "__main__":
    people = {}
    for file in ["catalog.json", "series.json"]:
        for item in json.loads((ROOT / "src/data" / file).read_text(encoding="utf-8")):
            if item.get("castType") == "documentary": continue
            voices = {key(n) for n in item.get("voiceActors", [])}
            for names in item["actors"]:
                for name in names.split(","):
                    name = name.strip()
                    if key(name) == "russelcrowe": name = "Russell Crowe"
                    if name and key(name) not in voices: people[key(name)] = name
    destination = ROOT / "src/data/actor-photos.json"
    photos = json.loads(destination.read_text(encoding="utf-8")) if destination.exists() else {}
    for suffix in ["", " (actor)", " (actress)"]:
        names = [name + suffix for k, name in people.items() if k not in photos]
        chunks = [names[i:i+35] for i in range(0, len(names), 35)]
        for chunk in chunks:
            try:
                photos.update(batch(chunk))
            except Exception as e:
                print("Batch unavailable:", e, flush=True)
                if "429" in str(e): break
            time.sleep(2)
        print("Portraits:", len(photos), "/", len(people), flush=True)
    # TVmaze supplements exact-name matches from the series already in the catalog.
    for show in json.loads((ROOT / "src/data/series.json").read_text(encoding="utf-8")):
        match = re.search(r"/shows/(\d+)", show.get("sourceUrl", ""))
        if not match: continue
        try:
            with urllib.request.urlopen("https://api.tvmaze.com/shows/" + match[1] + "/cast", timeout=25) as response:
                cast = json.load(response)
            for entry in cast:
                person = entry["person"]
                k = key(person["name"])
                if k in people and k not in photos and person.get("image"):
                    photos[k] = {"image": person["image"]["medium"], "source": person["url"], "credit": "TVmaze"}
        except Exception as error:
            print("TVmaze unavailable:", show["title"], error)
        time.sleep(1)
    for photo in photos.values():
        if "wikimedia.org/" in photo["image"]:
            parts = urllib.parse.urlparse(photo["image"]).path.split("/")
            filename = parts[-2] if "/thumb/" in photo["image"] else parts[-1]
            photo["source"] = "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(urllib.parse.unquote(filename), safe="")
            photo["credit"] = "Wikimedia Commons · autore e licenza"
    destination = ROOT / "src/data/actor-photos.json"
    destination.write_text(json.dumps(dict(sorted(photos.items())), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
