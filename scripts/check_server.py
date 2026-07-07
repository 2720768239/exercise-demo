import urllib.request

urls = [
    "http://localhost:8080/",
    "http://localhost:8080/data/exercises.json",
    "http://localhost:8080/js/app.js",
]

for url in urls:
    try:
        with urllib.request.urlopen(url, timeout=10) as r:
            data = r.read(200)
            print(url, "OK", r.status, "preview:", data[:80])
    except Exception as e:
        print(url, "FAIL", e)
