/**
 * Persönlicher Prüfungsvorbereitungsplan.
 *
 * Der Plan wird bei jedem Aufruf aus den Einstellungen und dem aktuellen Lernstand
 * neu berechnet (ab heute). Dadurch passt er sich automatisch an: abgeschlossene
 * Kapitel fallen heraus, neue Schwächen rücken nach vorn.
 *
 * Reihenfolge der Kapitel: Priorität aus Prüfungsgewicht (55 %) und Lernbedarf (45 %),
 * siehe radar.ts – dieselbe Logik wie im Themen-Radar.
 */
import { addDays } from './flashcards';
import { priority, type PriorityInput } from './radar';

export interface PlanLesson {
  id: string;
  title: string;
  minutes: number;
  /** Prüfungsgewicht 0–1 */
  weight: number;
  ratio: number | null;
  status: PriorityInput['status'];
  flagged: boolean;
}

export interface PlanSimulation {
  id: string;
  title: string;
  done: boolean;
}

export type PlanKind = 'kapitel' | 'wiederholung' | 'karten' | 'simulation' | 'training' | 'abschluss';

export interface PlanItem {
  /** Eindeutig innerhalb eines Tages, z. B. „kapitel:raid“ */
  key: string;
  kind: PlanKind;
  title: string;
  minutes: number;
  lessonId?: string;
  simulationId?: string;
  /** Teil x von y bei aufgeteilten Kapiteln */
  part?: [number, number];
  /** Kurze Begründung */
  note?: string;
}

export interface PlanDay {
  date: string;
  items: PlanItem[];
  minutes: number;
}

export interface StudyPlan {
  days: PlanDay[];
  /** Lerntage bis zur Prüfung */
  learningDays: number;
  /** Kalendertage bis zur Prüfung */
  calendarDays: number;
  /** Kapitel, die nicht mehr in den Plan passen (nach Priorität) */
  notScheduled: PlanLesson[];
  /** Kapitel in geplanter Reihenfolge */
  order: string[];
  warnings: string[];
}

export interface PlanInput {
  today: string;
  examDate: string;
  weekdays: number[];
  minutesPerDay: number;
  lessons: PlanLesson[];
  simulations: PlanSimulation[];
}

const SIM_MINUTES = 120; // 90 Minuten Prüfung + Auswertung
const CARD_MINUTES = 15;
const REVIEW_MINUTES = 15;
const REVIEW_AFTER = 7; // Kalendertage bis zur Wiederholung eines Kapitels

function weekday(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).getDay();
}

export function learningDates(today: string, examDate: string, weekdays: number[]): string[] {
  const out: string[] = [];
  for (let d = today; d < examDate; d = addDays(d, 1)) if (weekdays.includes(weekday(d))) out.push(d);
  return out;
}

/** Restaufwand eines Kapitels in Minuten je nach Stand. */
export function remainingMinutes(l: PlanLesson): number {
  if (l.status === 'abgeschlossen') return 0;
  if (l.status === 'gelesen') return Math.max(15, Math.round((l.minutes * 0.4) / 5) * 5);
  if (l.status === 'wiederholen') return Math.max(20, Math.round((l.minutes * 0.5) / 5) * 5);
  return l.minutes;
}

export function buildStudyPlan(input: PlanInput): StudyPlan {
  const { today, examDate, weekdays, minutesPerDay } = input;
  const warnings: string[] = [];
  const calendarDays = Math.max(0, Math.round((Date.parse(examDate) - Date.parse(today)) / 86400000));
  const dates = learningDates(today, examDate, weekdays);
  const empty: StudyPlan = { days: [], learningDays: dates.length, calendarDays, notScheduled: [], order: [], warnings };
  if (examDate <= today) {
    warnings.push('Das Prüfungsdatum liegt nicht in der Zukunft.');
    return empty;
  }
  if (!dates.length) {
    warnings.push('Bis zur Prüfung gibt es keinen Lerntag. Wähle weitere Wochentage aus.');
    return empty;
  }
  const days: PlanDay[] = dates.map((date) => ({ date, items: [], minutes: 0 }));
  const cap = Math.max(30, minutesPerDay);
  const free = (d: PlanDay) => cap - d.minutes;
  const add = (d: PlanDay, item: PlanItem) => {
    d.items.push(item);
    d.minutes += item.minutes;
  };

  // 1) Letzter Lerntag: Abschluss ohne neuen Stoff
  const last = days[days.length - 1];
  if (days.length >= 3)
    add(last, { key: 'abschluss', kind: 'abschluss', title: 'Abschluss: Formelsammlung, fällige Karteikarten, Prüfungsablauf – früh schlafen', minutes: Math.min(cap, 45) });

  // 2) Übungsprüfungen bei ca. 50 %, 75 % und am vorletzten Lerntag
  const sims = [...input.simulations].sort((a, b) => Number(a.done) - Number(b.done));
  const simSlots = days.length >= 14 ? [0.5, 0.75, 1] : days.length >= 7 ? [0.6, 1] : days.length >= 3 ? [1] : [];
  const usedSimDays = new Set<number>();
  simSlots.slice(0, sims.length).forEach((f, i) => {
    let idx = f === 1 ? days.length - 2 : Math.min(days.length - 2, Math.round((days.length - 1) * f));
    while (usedSimDays.has(idx) && idx > 0) idx--;
    usedSimDays.add(idx);
    const s = sims[i];
    add(days[idx], {
      key: `simulation:${s.id}`,
      kind: 'simulation',
      title: `${s.title} unter Prüfungsbedingungen (90 min) und Auswertung`,
      minutes: SIM_MINUTES,
      simulationId: s.id,
      note: s.done ? 'schon einmal bearbeitet – zur Kontrolle wiederholen' : undefined,
    });
  });
  if (input.simulations.length && cap < SIM_MINUTES)
    warnings.push(`An Tagen mit Übungsprüfung brauchst du rund ${SIM_MINUTES} Minuten statt ${cap}.`);

  // 3) Tägliche Karteikarten-Wiederholung (kurz), wenn die Lernzeit es zulässt
  if (cap >= 45) for (const d of days) if (d !== last && !d.items.some((i) => i.kind === 'simulation')) add(d, { key: 'karten', kind: 'karten', title: 'Fällige Karteikarten wiederholen', minutes: CARD_MINUTES });

  // 4) Kapitel nach Priorität verteilen, Wiederholung nach etwa einer Woche
  const todo = input.lessons
    .filter((l) => remainingMinutes(l) > 0)
    .map((l) => ({ l, score: priority({ lesson: l.id, weight: l.weight, ratio: l.ratio, status: l.status, flagged: l.flagged }) }))
    .sort((a, b) => b.score - a.score || a.l.title.localeCompare(b.l.title, 'de'))
    .map((x) => x.l);
  const order: string[] = [];
  const notScheduled: PlanLesson[] = [];
  const lastLearningIdx = days.length >= 3 ? days.length - 1 : days.length; // letzter Tag bleibt frei
  let di = 0;
  for (const l of todo) {
    let rest = remainingMinutes(l);
    const parts: { day: number; minutes: number }[] = [];
    let j = di;
    // einen Tag mit genug Platz für mindestens 20 Minuten (bzw. den Rest) suchen
    while (rest > 0 && j < lastLearningIdx) {
      const d = days[j];
      const room = free(d);
      if (room >= Math.min(20, rest)) {
        const m = Math.min(room, rest);
        parts.push({ day: j, minutes: m });
        rest -= m;
      }
      if (rest > 0) j++;
    }
    if (rest > 0) {
      notScheduled.push(l);
      continue;
    }
    parts.forEach((p, i) =>
      add(days[p.day], {
        key: `kapitel:${l.id}`,
        kind: 'kapitel',
        title: l.status === 'offen' ? l.title : `${l.title} – Lücken schließen und Wissensabfrage`,
        minutes: p.minutes,
        lessonId: l.id,
        part: parts.length > 1 ? [i + 1, parts.length] : undefined,
      }),
    );
    order.push(l.id);
    di = parts[parts.length - 1].day;
    if (free(days[di]) < 20) di++;
    // Wiederholung etwa eine Woche später auf einem Lerntag vor dem Abschlusstag
    const endDate = days[parts[parts.length - 1].day].date;
    const target = days.findIndex((d, k) => k < lastLearningIdx && d.date >= addDays(endDate, REVIEW_AFTER));
    if (target !== -1) add(days[target], { key: `wiederholung:${l.id}`, kind: 'wiederholung', title: `Wiederholen: ${l.title}`, minutes: REVIEW_MINUTES, lessonId: l.id, note: 'Wissensabfrage erneut lösen, Karteikarten des Kapitels' });
  }
  if (notScheduled.length) {
    const need = todo.reduce((x, l) => x + remainingMinutes(l) + REVIEW_MINUTES, 0) + days.length * CARD_MINUTES + simSlots.length * SIM_MINUTES + 45;
    const perDay = Math.ceil(need / days.length / 15) * 15;
    warnings.push(
      `${notScheduled.length} Kapitel passen nicht mehr in die verfügbare Zeit. Für alle Kapitel bräuchtest du etwa ${perDay} Minuten pro Lerntag oder mehr Lerntage – die wichtigsten Kapitel sind bereits zuerst eingeplant.`,
    );
  }

  // 5) Freie Zeit nach dem Stoff: gemischte Prüfungsaufgaben (Schwächen zuerst)
  for (let k = 0; k < lastLearningIdx; k++) {
    const d = days[k];
    const room = free(d);
    if (room >= 20 && !d.items.some((i) => i.kind === 'simulation'))
      add(d, { key: 'training', kind: 'training', title: 'Prüfungsmix im Lernmodus: gemischte Aufgaben, Schwächen zuerst', minutes: Math.floor(room / 5) * 5 });
  }

  for (const d of days) d.items.sort((a, b) => kindOrder(a.kind) - kindOrder(b.kind));
  return { days, learningDays: dates.length, calendarDays, notScheduled, order, warnings };
}

function kindOrder(k: PlanKind): number {
  return { simulation: 0, wiederholung: 1, kapitel: 2, training: 3, karten: 4, abschluss: 5 }[k];
}

/** Summe der geplanten Minuten */
export const plannedMinutes = (p: StudyPlan) => p.days.reduce((s, d) => s + d.minutes, 0);
