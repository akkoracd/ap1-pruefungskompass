/**
 * Netzplanberechnung (Vorgangsknoten-Netzplan, Normalfolge Ende–Anfang, Start bei 0).
 * FAZ/FEZ per Vorwärts-, SAZ/SEZ per Rückwärtsrechnung, Gesamt- und freier Puffer.
 */

export interface Vorgang {
  id: string;
  name?: string;
  dauer: number;
  vorgaenger: string[];
}

export interface Knoten extends Vorgang {
  faz: number;
  fez: number;
  saz: number;
  sez: number;
  gp: number;
  fp: number;
  kritisch: boolean;
  nachfolger: string[];
}

export interface NetzplanErgebnis {
  knoten: Knoten[];
  dauer: number;
  /** Ein kritischer Pfad als Folge von IDs (bei mehreren: der erste in Eingabereihenfolge). */
  kritischerPfad: string[];
}

export class NetzplanFehler extends Error {}

/** Topologische Sortierung; wirft bei unbekannten Vorgängern oder Zyklen. */
function sortiere(vorgaenge: Vorgang[]): Vorgang[] {
  const ids = new Set(vorgaenge.map((v) => v.id));
  if (ids.size !== vorgaenge.length) throw new NetzplanFehler('Jeder Vorgang braucht eine eindeutige Bezeichnung.');
  for (const v of vorgaenge) {
    if (!Number.isFinite(v.dauer) || v.dauer < 0) throw new NetzplanFehler(`Vorgang ${v.id}: Die Dauer muss eine Zahl ≥ 0 sein.`);
    for (const p of v.vorgaenger) {
      if (!ids.has(p)) throw new NetzplanFehler(`Vorgang ${v.id}: Vorgänger „${p}“ gibt es nicht.`);
      if (p === v.id) throw new NetzplanFehler(`Vorgang ${v.id} kann nicht sein eigener Vorgänger sein.`);
    }
  }
  const result: Vorgang[] = [];
  const done = new Set<string>();
  let rest = [...vorgaenge];
  while (rest.length) {
    const ready = rest.filter((v) => v.vorgaenger.every((p) => done.has(p)));
    if (!ready.length) throw new NetzplanFehler('Die Abhängigkeiten enthalten einen Kreis – ein Vorgang wartet indirekt auf sich selbst.');
    for (const v of ready) {
      result.push(v);
      done.add(v.id);
    }
    rest = rest.filter((v) => !done.has(v.id));
  }
  return result;
}

export function berechneNetzplan(vorgaenge: Vorgang[]): NetzplanErgebnis {
  if (!vorgaenge.length) throw new NetzplanFehler('Es sind keine Vorgänge angegeben.');
  const order = sortiere(vorgaenge);
  const map = new Map<string, Knoten>();
  for (const v of vorgaenge) map.set(v.id, { ...v, faz: 0, fez: 0, saz: 0, sez: 0, gp: 0, fp: 0, kritisch: false, nachfolger: [] });
  for (const v of vorgaenge) for (const p of v.vorgaenger) map.get(p)!.nachfolger.push(v.id);

  for (const v of order) {
    const k = map.get(v.id)!;
    k.faz = k.vorgaenger.length ? Math.max(...k.vorgaenger.map((p) => map.get(p)!.fez)) : 0;
    k.fez = k.faz + k.dauer;
  }
  const dauer = Math.max(...[...map.values()].map((k) => k.fez));
  for (const v of [...order].reverse()) {
    const k = map.get(v.id)!;
    k.sez = k.nachfolger.length ? Math.min(...k.nachfolger.map((n) => map.get(n)!.saz)) : dauer;
    k.saz = k.sez - k.dauer;
  }
  for (const k of map.values()) {
    k.gp = k.saz - k.faz;
    k.fp = (k.nachfolger.length ? Math.min(...k.nachfolger.map((n) => map.get(n)!.faz)) : dauer) - k.fez;
    k.kritisch = k.gp === 0;
  }

  // Einen kritischen Pfad vom Start zum Ende verfolgen
  const pfad: string[] = [];
  let cur = vorgaenge.map((v) => map.get(v.id)!).find((k) => k.kritisch && k.vorgaenger.length === 0);
  while (cur) {
    pfad.push(cur.id);
    const c = cur;
    cur = c.nachfolger.map((n) => map.get(n)!).find((n) => n.kritisch && n.faz === c.fez);
  }

  return { knoten: vorgaenge.map((v) => map.get(v.id)!), dauer, kritischerPfad: pfad };
}

/** Zeilenformat „A; 3; -“ bzw. „E; 4; B,D“ (Bezeichnung; Dauer; Vorgänger), optional mit Name als 4. Feld. */
export function parseVorgaenge(text: string): Vorgang[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
    .map((l, i) => {
      const [id, dauer, vor = '', name] = l.split(';').map((x) => x.trim());
      if (!id || dauer === undefined) throw new NetzplanFehler(`Zeile ${i + 1}: Format „Vorgang; Dauer; Vorgänger“ erwartet.`);
      const d = Number(dauer.replace(',', '.'));
      if (!Number.isFinite(d)) throw new NetzplanFehler(`Zeile ${i + 1}: Dauer „${dauer}“ ist keine Zahl.`);
      const vorgaenger = vor === '-' || vor === '–' || vor === '' ? [] : vor.split(/[,\s]+/).filter(Boolean);
      return { id, dauer: d, vorgaenger, name: name || undefined };
    });
}

export const BEISPIEL_NETZPLAN = `A; 2; -; Bestandsaufnahme
B; 5; A; Hardware bestellen und liefern
C; 3; A; Konzept erstellen
D; 1; C; Netzwerk vorbereiten
E; 4; B,D; Installation
F; 1; E; Schulung`;
