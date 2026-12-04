import sys, pathlib
from playwright.sync_api import sync_playwright
APP = pathlib.Path(sys.argv[1]).resolve().as_uri()
OUT = pathlib.Path(sys.argv[2]); OUT.mkdir(exist_ok=True)
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    pg = b.new_page(viewport={"width": 1440, "height": 900})
    pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
    pg.on("pageerror", lambda e: errs.append(str(e)))
    for h in ["", "lernen", "lernen/ipv4-subnetting", "ueben", "karten", "pruefung", "fortschritt", "trainer/subnetting", "trainer/dateneinheiten", "gibtsnicht"]:
        pg.goto(APP + "#/" + h); pg.wait_for_timeout(500)
        pg.screenshot(path=str(OUT / ((h.replace("/", "_") or "home") + ".png")))
    b.close()
print("ERRORS:", errs)
