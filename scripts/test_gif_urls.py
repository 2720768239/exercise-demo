import urllib.request

urls = [
    "https://static.exercisedb.dev/media/2gPfomN.gif",
    "https://assets.exercisedb.dev/media/2gPfomN.gif",
    "https://assets.exercisedb.dev/media/2gPfomN/360.gif",
]

headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "Referer": "https://exercisedb.dev/",
}

for u in urls:
    try:
        req = urllib.request.Request(u, headers=headers)
        with urllib.request.urlopen(req, timeout=15) as r:
            print(u, "->", r.status, r.headers.get("content-type"), r.headers.get("content-length"))
    except Exception as e:
        print(u, "->", type(e).__name__, e)
