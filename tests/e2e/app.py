"""Browser-Test der kompletten App (PC-Version, file://).
Aufruf: python3 tests/e2e/app.py dist-pc/index.html screenshots/"""
import sys, json, pathlib
from playwright.sync_api import sync_playwright

APP = pathlib.Path(sys.argv[1]).resolve().as_uri()
SHOTS = pathlib.Path(sys.argv[2]); SHOTS.mkdir(parents=True, exist_ok=True)
fails, errors = [], []

def ok(cond, label):
    print(("PASS " if cond else "FAIL ") + label)
    if not cond: fails.append(label)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, color_scheme="light", accept_downloads=True)
    pg = ctx.new_page()
    pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
    pg.on("pageerror", lambda e: errors.append(str(e)))
    go = lambda h: (pg.goto(APP + "#/" + h), pg.wait_for_timeout(250))

    go("")
    ok(pg.locator("h1").inner_text() == "AP1 Prüfungskompass", "Startseite lädt")
    ok("0/18" in pg.locator("#nav").inner_text(), "Navigation zeigt 0/18 Kapitel")
    pg.screenshot(path=str(SHOTS / "01-start.png"))

    # Lernthemen: Filter + Suche
    go("lernen")
    ok(pg.locator(".ch-card").count() == 18, "18 Kapitelkarten")
    pg.fill("#search", "skonto"); pg.wait_for_timeout(100)
    ok(pg.locator(".ch-card").count() == 1 and "Kalkulation" in pg.locator(".ch-card").inner_text(), "Suche findet Kalkulation")
    pg.fill("#search", ""); pg.click("#topicSeg button[data-t=netzwerk]"); pg.wait_for_timeout(100)
    ok(pg.locator(".ch-card").count() == 5, "Filter Netzwerk = 5 Kapitel")

    # Kapitel lesen
    go("lernen/raid-speicher")
    pg.click("#btnRead"); pg.wait_for_timeout(100)
    ok("1/18" in pg.locator("#nav").inner_text(), "Kapitel als gelesen markiert")
    pg.screenshot(path=str(SHOTS / "02-kapitel.png"), full_page=False)

    # Übungsaufgaben zum Kapitel – immer Option A bzw. "1"
    pg.click("a[href='#/ueben?kapitel=raid-speicher']"); pg.wait_for_timeout(200)
    n = 0
    while pg.locator("#btnGo").count() and n < 30:
        if pg.locator("#qBody .opt").count(): pg.click("#qBody .opt >> nth=0")
        else: pg.fill("#qBody input", "20")
        pg.click("#btnGo"); pg.wait_for_timeout(60)
        ok(pg.locator("#fb .feedback").count() == 1, f"Rückmeldung zu Aufgabe {n+1}") if n == 0 else None
        if n == 0: pg.screenshot(path=str(SHOTS / "03-aufgabe.png"))
        pg.click("#btnGo"); pg.wait_for_timeout(60); n += 1
    ok(n == 6 and pg.locator("h1").inner_text() == "Auswertung", "Runde mit 6 RAID-Aufgaben ausgewertet")
    pg.screenshot(path=str(SHOTS / "04-auswertung.png"))

    # Karteikarten
    go("karten")
    pg.screenshot(path=str(SHOTS / "05-karten.png"))
    pg.click("a[href='#/karten?kapitel=alle']"); pg.wait_for_timeout(200)
    for i in range(3):
        pg.keyboard.press(" "); pg.wait_for_timeout(50)
        pg.keyboard.press("1" if i < 2 else "2"); pg.wait_for_timeout(50)
    st = pg.evaluate("JSON.parse(localStorage.getItem('ap1k-progress-v1')).cards")
    ok(len(st) == 3 and sorted(v["box"] for v in st.values()) == [1, 2, 2], "Leitner: 2× Fach 2, 1× Fach 1")

    # Prüfungssimulation
    go("pruefung"); pg.click("#btnStart"); pg.wait_for_timeout(200)
    ok(pg.locator(".qnav button").count() == 20, "Simulation mit 20 Aufgaben")
    pg.screenshot(path=str(SHOTS / "06-simulation.png"))
    for i in range(5):
        if pg.locator("#qBody .opt").count(): pg.click("#qBody .opt >> nth=1")
        else: pg.fill("#qBody input", "1")
        pg.click("#btnNext"); pg.wait_for_timeout(40)
    go("")  # Seitenwechsel während der Prüfung
    go("pruefung")
    ok(pg.locator(".qnav button.done").count() == 5, "Simulation läuft nach Seitenwechsel weiter")
    pg.click("#btnSubmit"); pg.click("#btnSubmit"); pg.wait_for_timeout(200)
    ok("Ergebnis" in pg.locator("h1").inner_text(), "Simulation abgegeben")
    pg.screenshot(path=str(SHOTS / "07-ergebnis.png"), full_page=False)

    # Trainer
    go("trainer/subnetting"); pg.wait_for_timeout(700)
    ok(pg.locator("#trainerHost iframe").count() == 1 and pg.locator("#view").is_hidden(), "Subnetting-Trainer eingebettet")
    fr = [f for f in pg.frames if f != pg.main_frame][0]
    fr.evaluate("window.__marker = 42")
    pg.screenshot(path=str(SHOTS / "08-trainer-subnetting.png"))
    go("lernen"); go("trainer/subnetting"); pg.wait_for_timeout(200)
    fr = [f for f in pg.frames if f != pg.main_frame and 'IPv4' in f.evaluate('document.title')][0]
    ok(fr.evaluate("window.__marker") == 42, "Trainer bleibt beim Seitenwechsel erhalten")
    pg.click("#btnTheme"); pg.wait_for_timeout(200)
    ok(fr.evaluate("document.body.classList.contains('dark')"), "Trainer folgt dunklem Design")
    go("trainer/dateneinheiten?auswahl=pruefung"); pg.wait_for_timeout(800)
    fu = [f for f in pg.frames if f != pg.main_frame and 'Dateneinheiten' in f.evaluate('document.title')][0]
    ok(fu.is_visible("#exam"), "Prüfungsmodus Dateneinheiten per Link")
    pg.screenshot(path=str(SHOTS / "09-trainer-dateneinheiten-dunkel.png"))

    # Fortschritt + Sicherung (dunkel)
    go("fortschritt")
    pg.fill("#examDate", "2027-03-03"); pg.click("#btnDate"); pg.wait_for_timeout(100)
    pg.screenshot(path=str(SHOTS / "10-fortschritt-dunkel.png"))
    with pg.expect_download() as dl: pg.click("#btnExport")
    data = json.loads(open(dl.value.path(), encoding="utf-8").read())
    ok(data["progress"]["chapters"].get("raid-speicher") and len(data["progress"]["exams"]) == 1, "Export enthält Lernstand")
    pg.click("#btnReset"); pg.click("#btnReset"); pg.wait_for_timeout(100)
    ok("0/18" in pg.locator("#nav").inner_text(), "Zurücksetzen")
    pg.set_input_files("#file", dl.value.path()); pg.wait_for_timeout(200)
    ok("1/18" in pg.locator("#nav").inner_text(), "Import stellt Lernstand her")

    # Neu laden: Daten + Design bleiben
    go(""); pg.reload(); pg.wait_for_timeout(300)
    ok(pg.evaluate("document.documentElement.classList.contains('dark')"), "Dunkles Design gespeichert")
    ok("Tage bis zur AP1" in pg.locator(".countdown").inner_text() or "Tag bis" in pg.locator(".countdown").inner_text(), "Countdown sichtbar")
    pg.screenshot(path=str(SHOTS / "11-start-dunkel.png"))

    # 404
    go("quatsch"); ok("nicht gefunden" in pg.locator("h1").inner_text(), "404-Seite")

    # Handy
    m = b.new_context(viewport={"width": 390, "height": 844}, color_scheme="light")
    mp = m.new_page(); mp.on("pageerror", lambda e: errors.append(str(e)))
    mp.goto(APP + "#/lernen/kalkulation"); mp.wait_for_timeout(300)
    mp.screenshot(path=str(SHOTS / "12-handy-kapitel.png"))
    mp.click("#btnMenu"); mp.wait_for_timeout(300)
    ok(mp.evaluate("document.body.classList.contains('menu-open')"), "Handy-Menü öffnet")
    mp.screenshot(path=str(SHOTS / "13-handy-menue.png"))
    mp.click("a.nav-item[href='#/ueben']"); mp.wait_for_timeout(300)
    ok(not mp.evaluate("document.body.classList.contains('menu-open')") and "Übungsaufgaben" in mp.locator("h1").inner_text(), "Navigation schließt Menü")
    b.close()

print("\nKonsolenfehler:", errors or "keine")
print("ERGEBNIS:", "ALLES OK" if not fails and not errors else f"{len(fails)} Fehler")
sys.exit(1 if fails or errors else 0)
