"""Baut die beiden Rechentrainer für den IT-Prüfungskompass.

Aus den eigenständigen Originalen (scripts/trainers/original/) entstehen
public/trainer/app/dateneinheiten.html und public/trainer/app/subnetting.html.

Ergänzt wird:
- Lernstand im localStorage (kompass:trainer:dateneinheiten / kompass:trainer:subnetting)
  inkl. Statistik je Schwierigkeit bzw. Aufgabentyp und Verlauf des Prüfungsmodus
- gemeinsames Hell/Dunkel über den Schlüssel kompass:theme (auch live per storage-Event)
- Einbettung (iframe): Farben und Schrift des Prüfungskompass, eigener Kopf ausgeblendet
- Vorauswahl per URL: ?modus=easy|medium|hard|mixed|pruefung bzw. ?typ=vlsm|analyse|flsm|maske&stufe=easy|…

Aufruf (im Projektordner):  python3 scripts/trainers/patch.py
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "scripts" / "trainers" / "original"
OUT = ROOT / "public" / "trainer" / "app"
OUT.mkdir(parents=True, exist_ok=True)


def rep(s: str, old: str, new: str, count: int = 1) -> str:
    n = s.count(old)
    if n != count:
        raise SystemExit(f"Patch-Stelle {n}x statt {count}x gefunden:\n{old[:160]}")
    return s.replace(old, new)


# Gemeinsamer Kopf-Skriptblock: Einbettung erkennen, Design vor dem ersten Rendern setzen,
# Schriften (IBM Plex) aus der umgebenden Seite übernehmen.
def head_script(dark_class: str | None, light_class: str | None) -> str:
    return f"""<script>
(function () {{
  var r = document.documentElement, embed = window.parent !== window;
  if (embed) r.classList.add('embed');
  var dark = true;
  try {{ var t = localStorage.getItem('kompass:theme'); if (t) dark = t !== 'light'; }} catch (e) {{}}
  {"if (dark) r.classList.add('" + dark_class + "');" if dark_class else ""}
  {"if (!dark) r.classList.add('" + light_class + "');" if light_class else ""}
  if (embed) try {{
    var css = '';
    for (var i = 0; i < parent.document.styleSheets.length; i++) {{
      var rules; try {{ rules = parent.document.styleSheets[i].cssRules; }} catch (e) {{ continue; }}
      for (var j = 0; j < rules.length; j++) if (rules[j].type === 5) css += rules[j].cssText + '\\n';
    }}
    if (css) {{ var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); r.classList.add('plex'); }}
  }} catch (e) {{}}
}})();
</script>"""


# Farben des Prüfungskompass (src/styles/global.css)
KOMPASS_DARK = dict(bg="#0f1215", surface="#161b20", surface2="#1c2228", border="#252c33", border2="#36404a",
                    text="#e7e5df", muted="#a5acb3", faint="#7a838c", accent="#7cc4c9", accent2="#5aaeb4",
                    onaccent="#0b1416", accentsoft="rgba(124,196,201,.12)", amber="#e8b45a", red="#e5847d",
                    green="#8cc98f", blue="#93b4e6", sunken="#0b0d10")
KOMPASS_LIGHT = dict(bg="#fbfaf7", surface="#ffffff", surface2="#f6f4ef", border="#e2ded5", border2="#cfc9bd",
                     text="#1d2125", muted="#555d65", faint="#7d858c", accent="#1f7a82", accent2="#17636a",
                     onaccent="#ffffff", accentsoft="rgba(31,122,130,.08)", amber="#9a6a12", red="#b4433b",
                     green="#2f7a3a", blue="#2f5ea8", sunken="#ffffff")

FONTS = """html.embed.plex body{font-family:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
html.embed.plex{--mono:"IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}"""

# ============================================================ Dateneinheiten
u = (SRC / "dateneinheiten.html").read_text(encoding="utf-8")
u = rep(u, '<meta name="viewport" content="width=device-width, initial-scale=1">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">\n' + head_script(None, "light"))


def units_vars(c: dict) -> str:
    return (f"--bg:{c['bg']};--card:{c['surface']};--card2:{c['surface2']};--line:{c['border']};--line2:{c['border2']};"
            f"--text:{c['text']};--muted:{c['muted']};--dim:{c['faint']};--accent:{c['accent']};--accent2:{c['accent2']};"
            f"--dez:{c['blue']};--bin:{c['amber']};--ok:{c['green']};--err:{c['red']};--warn:{c['amber']};"
            f"--okbg:{'rgba(140,201,143,.10)' if c is KOMPASS_DARK else 'rgba(47,122,58,.08)'};"
            f"--errbg:{'rgba(229,132,125,.10)' if c is KOMPASS_DARK else 'rgba(180,67,59,.08)'};"
            f"--warnbg:{'rgba(232,180,90,.10)' if c is KOMPASS_DARK else 'rgba(196,140,40,.12)'};")


UNITS_CSS = f"""
/* ---------- Helles Design ---------- */
html.light{{
  --bg:#eef1f7; --card:#ffffff; --card2:#f3f5fa; --line:#e1e6ef; --line2:#c9d2e1;
  --text:#0f172a; --muted:#3f4b5f; --dim:#64748b;
  --accent:#4f46e5; --accent2:#4338ca; --dez:#0369a1; --bin:#b45309;
  --ok:#15803d; --okbg:#ecfdf3; --err:#be123c; --errbg:#fff1f2; --warn:#b45309; --warnbg:#fffbeb;
}}
html.light body{{background:var(--bg)}}
html.light .btn{{background:var(--card)}}
html.light .btn:not(.primary):hover:not(:disabled){{background:var(--card2);border-color:var(--accent)}}
html.light .stat .bar,html.light .progress{{background:var(--card2)}}
html.light .stat.streak .value{{color:#c2410c}}
html.light .input-wrap{{background:#fff}}
html.light .suffix{{background:var(--card2)}}
html.light .steps .st-expr{{background:var(--card2)}}
html.light .tip{{background:var(--card2)}}
html.light .feedback .hint{{background:rgba(15,23,42,.05)}}
html.light .feedback.ok .fb-title{{color:var(--ok)}} html.light .feedback.err .fb-title{{color:var(--err)}} html.light .feedback.warn .fb-title{{color:var(--warn)}}
html.light .badge.easy{{background:#dcfce7;color:#166534}}
html.light .badge.medium{{background:#fef3c7;color:#92400e}}
html.light .badge.hard{{background:#ffe4e6;color:#9f1239}}
html.light .ring{{background:conic-gradient(var(--c,var(--accent)) calc(var(--p)*1%),var(--card2) 0)}}
html.light .res-row{{background:var(--card2)}}
html.light .seg button.active{{background:var(--accent);color:#fff;box-shadow:none}}

/* ---------- Eingebettet im IT-Prüfungskompass ---------- */
html.embed{{{units_vars(KOMPASS_DARK)}}}
html.embed.light{{{units_vars(KOMPASS_LIGHT)}}}
html.embed,html.embed body{{background:transparent}}
html.embed{{color-scheme:dark}} html.embed.light{{color-scheme:light}}
html.embed .wrap{{padding:4px 0 24px;max-width:none}}
html.embed .brand{{display:none}}
html.embed .top{{justify-content:flex-end;margin-bottom:14px}}
html.embed .card,html.embed .stat,html.embed .seg{{box-shadow:none}}
html.embed .btn{{background:var(--card)}}
html.embed .btn:not(.primary):hover:not(:disabled){{background:var(--card2);border-color:var(--accent)}}
html.embed .btn.primary,html.embed .btn.primary:hover:not(:disabled){{background:var(--accent);color:{KOMPASS_DARK['onaccent']};box-shadow:none;filter:none}}
html.embed.light .btn.primary,html.embed.light .btn.primary:hover:not(:disabled){{color:#fff}}
html.embed .btn.primary:hover:not(:disabled){{background:var(--accent2)}}
html.embed .seg button.active{{background:var(--accent);color:{KOMPASS_DARK['onaccent']};box-shadow:none}}
html.embed.light .seg button.active{{color:#fff}}
html.embed .input-wrap,html.embed .steps .st-expr{{background:{KOMPASS_DARK['sunken']}}}
html.embed.light .input-wrap{{background:#fff}} html.embed.light .steps .st-expr{{background:var(--card2)}}
html.embed .stat .bar i,html.embed .progress i{{background:var(--accent)}}
html.embed .stat .bar,html.embed .progress{{background:var(--card2)}}
html.embed .feedback.ok .fb-title{{color:var(--ok)}} html.embed .feedback.err .fb-title{{color:var(--err)}} html.embed .feedback.warn .fb-title{{color:var(--warn)}}
html.embed .formula,html.embed .golden{{background:var(--card2);border-color:var(--line2)}}
html.embed .stat.streak .value{{color:var(--warn)}}
{FONTS}
"""
u = rep(u, "@media (prefers-reduced-motion:reduce)", UNITS_CSS + "\n@media (prefers-reduced-motion:reduce)")

u = rep(u, """              stats: { answered: 0, correct: 0, wrong: 0, streak: 0, best: 0 } };
  const PRAISE""", """              stats: null };
  /* ---------- Lernstand speichern (IT-Prüfungskompass) ---------- */
  const STORE_KEY = 'kompass:trainer:dateneinheiten';
  const freshStats = () => ({ answered: 0, correct: 0, wrong: 0, streak: 0, best: 0,
    byDiff: { easy: { a: 0, c: 0 }, medium: { a: 0, c: 0 }, hard: { a: 0, c: 0 } }, exams: [] });
  function loadSaved() {
    const f = freshStats();
    try {
      const d = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (d && typeof d === 'object') { Object.assign(f, d); f.byDiff = Object.assign(freshStats().byDiff, d.byDiff || {}); if (!Array.isArray(f.exams)) f.exams = []; }
    } catch (e) {}
    return f;
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S.stats)); } catch (e) {} }
  S.stats = loadSaved();
  const PRAISE""")
u = rep(u, """      const st = S.stats; st.answered++;
      if (res.correct)""", """      const st = S.stats; st.answered++;
      const bd = st.byDiff[S.task.diff]; if (bd) { bd.a++; if (res.correct) bd.c++; }
      if (res.correct)""")
u = rep(u, """      else { st.wrong++; st.streak = 0; renderStats(['sAnswered', 'sWrong', 'sStreak', 'sRate']); }
    }""", """      else { st.wrong++; st.streak = 0; renderStats(['sAnswered', 'sWrong', 'sStreak', 'sRate']); }
      save();
    }""")
u = rep(u, "S.stats = { answered: 0, correct: 0, wrong: 0, streak: 0, best: 0 }; renderStats(",
        "S.stats = freshStats(); save(); renderStats(")
u = rep(u, """    const pct = Math.round(pts / rows.length * 100);
""", """    const pct = Math.round(pts / rows.length * 100);
    S.stats.exams = (S.stats.exams || []).concat([{ date: Date.now(), pts, total: rows.length, pct, time }]).slice(-20); save();
""")
u = rep(u, """  renderStats();
  newTask();
})();""", """  /* ---------- Design live übernehmen + Vorauswahl per URL ---------- */
  window.addEventListener('storage', e => {
    if (e.key === 'kompass:theme') document.documentElement.classList.toggle('light', e.newValue === 'light');
    if (e.key === STORE_KEY) { S.stats = loadSaved(); renderStats(); }
  });
  const q = new URLSearchParams(location.search);
  const m0 = q.get('modus');
  if (m0 && m0 !== 'pruefung') {
    const b = document.querySelector(`#modeSeg button[data-mode="${m0}"]`);
    if (b) { S.mode = m0; [...$('modeSeg').children].forEach(x => x.classList.toggle('active', x === b)); }
  }

  renderStats();
  newTask();
  if (m0 === 'pruefung') startExam();
})();""")
(OUT / "dateneinheiten.html").write_text(u, encoding="utf-8")

# ============================================================ IPv4 & Subnetting
p = (SRC / "subnetting.html").read_text(encoding="utf-8")
p = rep(p, '<meta name="viewport" content="width=device-width, initial-scale=1">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">\n' + head_script("dark", None))
# Dunkles Design hängt jetzt am <html>-Element (kann vor dem ersten Rendern gesetzt werden)
p = rep(p, "body.dark{\n  --bg:#0a0e1a;", "html.dark body{\n  --bg:#0a0e1a;")
p = rep(p, "body.dark{background:radial-gradient", "html.dark body{background:radial-gradient")


def ipv4_vars(c: dict, dark: bool) -> str:
    return (f"--bg:{c['bg']};--card:{c['surface']};--card2:{c['surface2']};--line:{c['border']};--line2:{c['border2']};"
            f"--text:{c['text']};--muted:{c['muted']};--dim:{c['faint']};--accent:{c['accent']};--accent2:{c['accent2']};"
            f"--accentbg:{c['accentsoft']};--cyan:{c['blue']};--amber:{c['amber']};"
            f"--ok:{c['green']};--okbg:{'rgba(140,201,143,.10)' if dark else 'rgba(47,122,58,.08)'};--okline:{c['green']};"
            f"--err:{c['red']};--errbg:{'rgba(229,132,125,.10)' if dark else 'rgba(180,67,59,.08)'};--errline:{c['red']};"
            f"--warn:{c['amber']};--warnbg:{'rgba(232,180,90,.10)' if dark else 'rgba(196,140,40,.12)'};--warnline:{c['amber']};"
            f"--inbg:{c['sunken']};--codebg:{c['surface2']};--shadow:none;--onaccent:{c['onaccent']};"
            f"--b-easy:{'rgba(140,201,143,.14)' if dark else 'rgba(47,122,58,.10)'};--t-easy:{c['green']};"
            f"--b-med:{'rgba(232,180,90,.14)' if dark else 'rgba(196,140,40,.14)'};--t-med:{c['amber']};"
            f"--b-hard:{'rgba(229,132,125,.14)' if dark else 'rgba(180,67,59,.10)'};--t-hard:{c['red']};"
            f"--curbg:{c['accentsoft']};--curtx:{c['text']};--grpbg:{c['surface2']};")


IPV4_CSS = f"""
/* ---------- Eingebettet im IT-Prüfungskompass ---------- */
html.embed body{{{ipv4_vars(KOMPASS_LIGHT, False)}}}
html.embed.dark body{{{ipv4_vars(KOMPASS_DARK, True)}}}
html.embed,html.embed body,html.embed.dark body{{background:transparent}}
html.embed{{color-scheme:light}} html.embed.dark{{color-scheme:dark}}
html.embed .wrap{{padding:4px 0 24px;max-width:none}}
html.embed .brand,html.embed #btnTheme{{display:none}}
html.embed .top{{justify-content:flex-end;margin-bottom:12px}}
html.embed .btn.primary,html.embed .seg button.active,html.embed .steps li::before{{background:var(--accent);color:var(--onaccent)}}
html.embed .btn.primary:hover:not(:disabled){{background:var(--accent2)}}
html.embed .stat .bar i{{background:var(--accent)}}
html.embed .stat.streak .value{{color:var(--amber)}}
html.embed .fab{{background:var(--accent);color:var(--onaccent)}}
{FONTS}
"""
p = rep(p, "@media (max-width:1100px){", IPV4_CSS + "\n@media (max-width:1100px){")

p = rep(p, """              stats: { answered: 0, correct: 0, wrong: 0, streak: 0, best: 0 } };
  window.__ap1""", """              stats: null };
  /* ---------- Lernstand speichern (IT-Prüfungskompass) ---------- */
  const STORE_KEY = 'kompass:trainer:subnetting';
  const EMBED = window.parent !== window;
  const freshStats = () => ({ answered: 0, correct: 0, wrong: 0, streak: 0, best: 0,
    byType: { vlsm: { a: 0, c: 0 }, analyse: { a: 0, c: 0 }, flsm: { a: 0, c: 0 }, maske: { a: 0, c: 0 } } });
  function loadSaved() {
    const f = freshStats();
    try {
      const d = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (d && typeof d === 'object') { Object.assign(f, d); f.byType = Object.assign(freshStats().byType, d.byType || {}); }
    } catch (e) {}
    return f;
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S.stats)); } catch (e) {} }
  S.stats = loadSaved();
  window.__ap1""")
p = rep(p, """      const st = S.stats; st.answered++;
      if (res.correct)""", """      const st = S.stats; st.answered++;
      const bt = st.byType[t.type]; if (bt) { bt.a++; if (res.correct) bt.c++; }
      if (res.correct)""")
p = rep(p, """      else { st.wrong++; st.streak = 0; renderStats(['sAnswered', 'sWrong', 'sStreak', 'sRate']); }
    }""", """      else { st.wrong++; st.streak = 0; renderStats(['sAnswered', 'sWrong', 'sStreak', 'sRate']); }
      save();
    }""")
p = rep(p, "S.stats = { answered: 0, correct: 0, wrong: 0, streak: 0, best: 0 }; renderStats(",
        "S.stats = freshStats(); save(); renderStats(")
p = rep(p, """  function setTheme(dark) {
    document.body.classList.toggle('dark', dark);
    $('btnTheme').textContent = dark ? '☀️ Hell' : '🌙 Dunkel';
    try { localStorage.setItem('ap1-ipv4-theme', dark ? 'dark' : 'light'); } catch (e) {}
  }
  let savedDark = false;
  try { savedDark = localStorage.getItem('ap1-ipv4-theme') === 'dark'; } catch (e) {}
  setTheme(savedDark);
  $('btnTheme').addEventListener('click', () => setTheme(!document.body.classList.contains('dark')));""",
"""  function setTheme(dark, persist) {
    document.documentElement.classList.toggle('dark', dark);
    $('btnTheme').textContent = dark ? '☀️ Hell' : '🌙 Dunkel';
    if (persist) try { localStorage.setItem('kompass:theme', dark ? 'dark' : 'light'); } catch (e) {}
  }
  setTheme(document.documentElement.classList.contains('dark'), false);
  $('btnTheme').addEventListener('click', () => setTheme(!document.documentElement.classList.contains('dark'), true));
  window.addEventListener('storage', e => {
    if (e.key === 'kompass:theme') setTheme(e.newValue !== 'light', false);
    if (e.key === STORE_KEY) { S.stats = loadSaved(); renderStats(); }
  });""")
p = rep(p, """  buildAside();
  renderStats();
  newTask();
})();""", """  /* Vorauswahl per URL: ?typ=vlsm|analyse|flsm|maske&stufe=easy|medium|hard|mixed */
  const q = new URLSearchParams(location.search);
  const pick = (seg, attr, val, apply) => {
    const b = val && document.querySelector(`#${seg} button[data-${attr}="${val}"]`);
    if (b) { apply(val); [...$(seg).children].forEach(x => x.classList.toggle('active', x === b)); }
  };
  pick('typeSeg', 'type', q.get('typ'), v => { S.type = v; });
  pick('diffSeg', 'diff', q.get('stufe'), v => { S.diff = v; });
  if (EMBED && window.innerWidth > 1100) document.body.classList.toggle('aside-hidden', q.get('hilfsblatt') === 'aus');

  buildAside();
  renderStats();
  newTask();
})();""")
(OUT / "subnetting.html").write_text(p, encoding="utf-8")
print("Trainer gebaut:", ", ".join(str(x.relative_to(ROOT)) for x in sorted(OUT.glob("*.html"))))
