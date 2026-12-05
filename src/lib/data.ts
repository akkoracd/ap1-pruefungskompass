/**
 * Zentraler Datenzugriff. Alle Inhalte liegen als JSON in src/data und werden
 * hier geladen, mit Zod validiert und quervalidiert (unbekannte Themen,
 * doppelte IDs, Punktsummen der Simulationen). Fehler brechen den Build ab.
 */
import topicsRaw from '../data/topics.json';
import tracksRaw from '../data/tracks.json';
import archiveRaw from '../data/archive/years.json';
import glossaryRaw from '../data/glossary.json';
import abbreviationsRaw from '../data/abbreviations.json';
import formulasRaw from '../data/formulas.json';
import externalRaw from '../data/extern/ap1-themenauswertung.json';
import {
  AbbreviationSchema,
  ExamMetaSchema,
  ExternalStatsSchema,
  FormulaSchema,
  GlossarySchema,
  SimulationSchema,
  TaskSchema,
  TopicCatalogSchema,
  type ExamMeta,
  type Simulation,
  type Task,
} from './schemas';

const taskFiles = import.meta.glob('../data/tasks/*.json', { eager: true, import: 'default' });
const simFiles = import.meta.glob('../data/simulations/*.json', { eager: true, import: 'default' });
// Dateien mit führendem Unterstrich (Vorlagen) werden ignoriert.
const examFiles = import.meta.glob(['../data/archive/exams/*.json', '!../data/archive/exams/_*'], {
  eager: true,
  import: 'default',
});

export const catalog = TopicCatalogSchema.parse(topicsRaw);
export const areas = catalog.areas;
export const topics = catalog.topics;
export const tracks = tracksRaw.tracks;
export const berufe = tracksRaw.berufe;
export const archiveYears = archiveRaw.years;

export const tasks: Task[] = Object.entries(taskFiles).flatMap(([file, content]) => {
  const list = Array.isArray(content) ? content : [content];
  return list.map((t, i) => {
    const r = TaskSchema.safeParse(t);
    if (!r.success) throw new Error(`Aufgabe ${i} in ${file} ungültig: ${r.error.message}`);
    return r.data;
  });
});

export const simulations: Simulation[] = Object.entries(simFiles).map(([file, content]) => {
  const r = SimulationSchema.safeParse(content);
  if (!r.success) throw new Error(`Simulation ${file} ungültig: ${r.error.message}`);
  return r.data;
});

export const exams: ExamMeta[] = Object.entries(examFiles).map(([file, content]) => {
  const r = ExamMetaSchema.safeParse(content);
  if (!r.success) throw new Error(`Prüfungsmetadaten ${file} ungültig: ${r.error.message}`);
  return r.data;
});

export const glossary = GlossarySchema.parse(glossaryRaw).sort((a, b) => a.term.localeCompare(b.term, 'de'));
export const abbreviations = AbbreviationSchema.parse(abbreviationsRaw).sort((a, b) =>
  a.abbr.localeCompare(b.abbr, 'de'),
);
export const formulas = FormulaSchema.parse(formulasRaw);
/** Externe, nicht-amtliche Auswertung vergangener AP1-Prüfungen (siehe Themen-Radar). */
export const externalStats = ExternalStatsSchema.parse(externalRaw);

/* ------------------------------- Quervalidierung ------------------------------ */

export function validateReferences(): string[] {
  const errors: string[] = [];
  const topicIds = new Set(topics.map((t) => t.id));
  const areaIds = new Set(areas.map((a) => a.id));
  for (const t of topics) if (!areaIds.has(t.area)) errors.push(`Thema ${t.id}: unbekannter Bereich ${t.area}`);

  const taskIds = new Set<string>();
  for (const t of tasks) {
    if (taskIds.has(t.id)) errors.push(`Doppelte Aufgaben-ID: ${t.id}`);
    taskIds.add(t.id);
    for (const tp of t.topics) if (!topicIds.has(tp)) errors.push(`Aufgabe ${t.id}: unbekanntes Thema ${tp}`);
    if (t.type === 'single' && !t.options.some((o) => o.id === t.correct))
      errors.push(`Aufgabe ${t.id}: richtige Option fehlt`);
    if (t.type === 'multi' && !t.correct.every((c) => t.options.some((o) => o.id === c)))
      errors.push(`Aufgabe ${t.id}: richtige Option fehlt`);
    if (t.type === 'text') {
      const sum = t.criteria.reduce((s, c) => s + c.points, 0);
      if (Math.abs(sum - t.points) > 0.001) errors.push(`Aufgabe ${t.id}: Kriterienpunkte (${sum}) ≠ Punkte (${t.points})`);
    }
  }

  const sessionIds = new Set(archiveYears.flatMap((y) => y.sessions.map((s) => s.id)));
  for (const e of exams) {
    if (!sessionIds.has(e.sessionId)) errors.push(`Prüfung ${e.id}: unbekannte sessionId ${e.sessionId}`);
    for (const a of e.aufgaben)
      for (const th of a.themen) if (!topicIds.has(th)) errors.push(`Prüfung ${e.id}/${a.nr}: unbekanntes Thema ${th}`);
  }

  for (const s of simulations) {
    let sum = 0;
    for (const sec of s.sections)
      for (const id of sec.tasks) {
        const t = tasks.find((x) => x.id === id);
        if (!t) errors.push(`Simulation ${s.id}: Aufgabe ${id} fehlt`);
        else sum += t.points;
      }
    if (sum !== 100) errors.push(`Simulation ${s.id}: Punktsumme ${sum} statt 100`);
  }
  const n = externalStats.pruefungen.length;
  for (const row of [...externalStats.cluster, ...externalStats.themen]) {
    if (row.pruefungen > n) errors.push(`Externe Auswertung ${row.name}: ${row.pruefungen} > ${n} Prüfungen`);
    for (const tp of row.topics) if (!topicIds.has(tp)) errors.push(`Externe Auswertung ${row.name}: unbekanntes Thema ${tp}`);
  }
  return errors;
}

const referenceErrors = validateReferences();
if (referenceErrors.length) {
  throw new Error('Datenfehler:\n- ' + referenceErrors.join('\n- '));
}

/* ---------------------------------- Helfer ---------------------------------- */

export const topicById = (id: string) => topics.find((t) => t.id === id);
export const areaById = (id: string) => areas.find((a) => a.id === id);
export const tasksForTopic = (id: string) => tasks.filter((t) => t.topics.includes(id));
export const tasksForTopics = (ids: string[]) => tasks.filter((t) => t.topics.some((x) => ids.includes(x)));
export const examsForSession = (sessionId: string) => exams.filter((e) => e.sessionId === sessionId);
export const activeTracks = tracks.filter((t) => t.active);
