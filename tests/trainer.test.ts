import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { TRAINERS, trainerForLesson, readTrainerStats, exportTrainers, importTrainers, clearTrainers } from '../src/config/trainer';

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m };
};
const root = path.resolve(__dirname, '..');
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');
const coreOf = (html: string) => html.match(/<script id="core">([\s\S]*?)<\/script>/)![1];
/** Kernlogik eines Trainers wie im Browser laden (ohne DOM) */
function loadCore(file: string) {
  const mod = { exports: {} as any };
  new Function('module', coreOf(read(file)))(mod);
  return mod.exports;
}

describe('Rechentrainer: Konfiguration', () => {
  it('Dateien, Kapitel und Schlüssel passen', () => {
    const lessons = fs.readdirSync(path.join(root, 'src/content/lessons')).map((f) => f.replace(/\.mdx$/, ''));
    for (const t of TRAINERS) {
      expect(fs.existsSync(path.join(root, 'public', t.file)), t.file).toBe(true);
      t.kapitel.forEach((k) => expect(lessons, k).toContain(k));
      expect(read(path.join('public', t.file))).toContain(`'${t.storageKey}'`);
    }
    expect(new Set(TRAINERS.map((t) => t.storageKey)).size).toBe(TRAINERS.length);
    expect(trainerForLesson('subnetting-ipv4')?.slug).toBe('subnetting');
    expect(trainerForLesson('raid')).toBeUndefined();
  });
  it('Kernlogik ist gegenüber dem Original unverändert', () => {
    expect(coreOf(read('public/trainer/app/subnetting.html'))).toBe(coreOf(read('scripts/trainers/original/subnetting.html')));
    expect(coreOf(read('public/trainer/app/dateneinheiten.html'))).toBe(coreOf(read('scripts/trainers/original/dateneinheiten.html')));
  });
});

describe('Rechentrainer: Kernlogik', () => {
  it('Dateneinheiten: 300 Zufallsaufgaben – eigene Lösung wird als richtig erkannt', () => {
    const C = loadCore('public/trainer/app/dateneinheiten.html');
    for (let i = 0; i < 300; i++) {
      const t = C.generate(['easy', 'medium', 'hard', 'mixed'][i % 4]);
      const r = C.toNum(t.result);
      const answer = t.exact ? r : Number(C.fmtFixed(t.result, 2).replace(/\./g, '').replace(',', '.'));
      expect(C.check(t, answer).correct, `${C.fmt(t.value)} ${t.from.sym} → ${t.to.sym}`).toBe(true);
      expect(C.solve(t).steps.length).toBeGreaterThan(0);
    }
    expect(C.parseInput('1.048.576').value).toBe(1048576);
    expect(C.ihkGrade(92)).toContain('sehr gut');
  });
  it('Subnetting: 200 Zufallsaufgaben – Musterlösung besteht die eigene Prüfung', () => {
    const C = loadCore('public/trainer/app/subnetting.html');
    for (let i = 0; i < 200; i++) {
      const type = ['vlsm', 'analyse', 'flsm', 'maske'][i % 4];
      const t = C.generate(type, ['easy', 'medium', 'hard'][i % 3]);
      let ans: any;
      if (type === 'vlsm') ans = t.rows.map((r: any, j: number) => ({ prefix: '/' + r.p, mask: C.ipStr(C.maskInt(r.p)), net: C.ipStr(t.model[j].net), first: C.ipStr(t.model[j].first), last: C.ipStr(t.model[j].last), bcast: C.ipStr(t.model[j].bcast) }));
      else ans = Object.fromEntries(t.fields.map((f: any) => [f.key, f.kind === 'ip' ? C.ipStr(f.expect) : String(f.expect)]));
      expect(C.check(t, ans).correct, `${type} #${i}`).toBe(true);
    }
  });
});

describe('Rechentrainer: Lernstand', () => {
  it('liest Statistik robust', () => {
    const s = mem();
    const t = TRAINERS[0];
    expect(readTrainerStats(t, s).answered).toBe(0);
    s.setItem(t.storageKey, '{kaputt');
    expect(readTrainerStats(t, s).answered).toBe(0);
    s.setItem(t.storageKey, JSON.stringify({ answered: 5, correct: 4, best: 3, byType: { vlsm: { a: 2, c: 1 } } }));
    const st = readTrainerStats(t, s);
    expect(st).toMatchObject({ answered: 5, correct: 4, best: 3 });
    expect(st.kategorien.find((k) => k.key === 'vlsm')).toMatchObject({ a: 2, c: 1 });
    expect(st.kategorien.find((k) => k.key === 'maske')).toMatchObject({ a: 0, c: 0 });
  });
  it('Export, Import und Zurücksetzen', () => {
    const a = mem();
    a.setItem('kompass:trainer:subnetting', JSON.stringify({ answered: 7 }));
    a.setItem('kompass:trainer:dateneinheiten', JSON.stringify({ answered: 2, exams: [{ pct: 80 }] }));
    const exp = exportTrainers(a);
    expect(Object.keys(exp).sort()).toEqual(['dateneinheiten', 'subnetting']);
    const b = mem();
    expect(importTrainers({ ...exp, fremd: { x: 1 } }, b)).toBe(2);
    expect(readTrainerStats(TRAINERS[1], b).exams[0].pct).toBe(80);
    expect(importTrainers(null, b)).toBe(0);
    clearTrainers(b);
    expect(b.m.size).toBe(0);
  });
});
