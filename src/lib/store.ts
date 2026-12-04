import type { CardState } from './leitner';
import type { TopicId } from '../content/types';

/** Lernstand – nur lokal im Browser. Austauschbar (später z. B. Konto/Sync). */
export interface Attempt { a: number; c: number; last: number; lastOk: boolean }
export interface ExamResult {
  date: number;
  score: number;
  max: number;
  pct: number;
  seconds: number;
  perTopic: Partial<Record<TopicId, { a: number; c: number }>>;
}
export interface Progress {
  version: 1;
  questions: Record<string, Attempt>;
  chapters: Record<string, { readAt: number }>;
  cards: Record<string, CardState>;
  exams: ExamResult[];
  settings: { theme?: 'dark' | 'light'; examDate?: string };
}

export const KEY = 'ap1k-progress-v1';
/** Statistik der eingebetteten Trainer (eigene Schlüssel, kompatibel zur ersten PC-Version) */
export const TRAINER_KEYS = { dateneinheiten: 'ap1pc-units', subnetting: 'ap1pc-ipv4' } as const;
export type TrainerId = keyof typeof TRAINER_KEYS;

export const empty = (): Progress => ({ version: 1, questions: {}, chapters: {}, cards: {}, exams: [], settings: {} });

export interface Storage { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }

function safeStorage(): Storage {
  try {
    const t = '__ap1k';
    localStorage.setItem(t, '1');
    localStorage.removeItem(t);
    return localStorage;
  } catch {
    const m = new Map<string, string>();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
  }
}

export function normalize(raw: unknown): Progress {
  const p = empty();
  if (!raw || typeof raw !== 'object') return p;
  const r = raw as Partial<Progress>;
  const obj = (x: unknown) => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, never>) : {});
  p.questions = obj(r.questions);
  p.chapters = obj(r.chapters);
  p.cards = obj(r.cards);
  p.exams = Array.isArray(r.exams) ? r.exams.slice(-50) : [];
  p.settings = obj(r.settings);
  return p;
}

type Listener = (p: Progress) => void;

export class ProgressStore {
  private data: Progress;
  private listeners = new Set<Listener>();
  constructor(private storage: Storage = safeStorage()) {
    this.data = this.load();
  }
  private load(): Progress {
    try { return normalize(JSON.parse(this.storage.getItem(KEY) || 'null')); } catch { return empty(); }
  }
  get(): Progress { return this.data; }
  update(fn: (p: Progress) => void) {
    fn(this.data);
    try { this.storage.setItem(KEY, JSON.stringify(this.data)); } catch { /* voll/gesperrt */ }
    this.listeners.forEach((l) => l(this.data));
  }
  subscribe(l: Listener) { this.listeners.add(l); return () => this.listeners.delete(l); }

  /* ---- Aktionen ---- */
  answer(id: string, ok: boolean, now = Date.now()) {
    this.update((p) => {
      const q = p.questions[id] ?? { a: 0, c: 0, last: 0, lastOk: false };
      q.a++; if (ok) q.c++; q.last = now; q.lastOk = ok;
      p.questions[id] = q;
    });
  }
  markRead(slug: string, read = true) {
    this.update((p) => { if (read) p.chapters[slug] = { readAt: Date.now() }; else delete p.chapters[slug]; });
  }

  trainer(id: TrainerId): Record<string, any> | null {
    try { return JSON.parse(this.storage.getItem(TRAINER_KEYS[id]) || 'null'); } catch { return null; }
  }

  /* ---- Sicherung ---- */
  exportJSON(): string {
    const trainers: Record<string, unknown> = {};
    (Object.keys(TRAINER_KEYS) as TrainerId[]).forEach((t) => { trainers[t] = this.trainer(t); });
    return JSON.stringify({ app: 'ap1-pruefungskompass', version: 1, exported: new Date().toISOString(), progress: this.data, trainers }, null, 2);
  }
  importJSON(text: string): void {
    const p = JSON.parse(text);
    if (!p || p.app !== 'ap1-pruefungskompass' || !p.progress) throw new Error('Keine gültige Sicherung');
    const next = normalize(p.progress);
    (Object.keys(TRAINER_KEYS) as TrainerId[]).forEach((t) => {
      const d = p.trainers?.[t];
      if (d && typeof d === 'object') this.storage.setItem(TRAINER_KEYS[t], JSON.stringify(d));
      else this.storage.removeItem(TRAINER_KEYS[t]);
    });
    this.update((cur) => Object.assign(cur, next));
  }
  reset(keepSettings = true) {
    const settings = this.data.settings;
    (Object.values(TRAINER_KEYS)).forEach((k) => this.storage.removeItem(k));
    this.update((cur) => Object.assign(cur, empty(), keepSettings ? { settings } : {}));
  }
}

export const store = new ProgressStore();
