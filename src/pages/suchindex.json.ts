import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { abbreviations, areaById, formulas, glossary, tasks, topicById, topics } from '../lib/data';
import { mdxToPlainText, type SearchDoc } from '../lib/search';
import portsData from '../data/ports.json';
import { LAB_STATIONS } from '../config/labor';
import { TRAINERS } from '../config/trainer';
import { flashcards } from '../lib/cards-data';

/** Suchindex für /suche – wird beim Build als statische JSON-Datei erzeugt. */
export const GET: APIRoute = async () => {
  const lessons = await getCollection('lessons');
  const lessonByTopic = new Map<string, string>();
  for (const l of lessons) for (const t of l.data.topics) if (!lessonByTopic.has(t)) lessonByTopic.set(t, l.id);
  const strip = (s: string) => mdxToPlainText(s);
  const docs: SearchDoc[] = [
    ...lessons.map((l) => ({
      type: 'kapitel' as const,
      title: l.data.title,
      url: `/lernen/${l.id}`,
      meta: areaById(l.data.area)?.title,
      text: `${l.data.description} ${strip(l.body ?? '')}`.slice(0, 6000),
      keywords: l.data.topics.map((t) => topicById(t)?.title ?? t).join(', '),
    })),
    ...topics.map((t) => ({
      type: 'thema' as const,
      title: t.title,
      url: lessonByTopic.has(t.id) ? `/lernen/${lessonByTopic.get(t.id)}` : `/themen#${t.id}`,
      meta: `${areaById(t.area)?.title}${lessonByTopic.has(t.id) ? '' : ' · Kapitel in Vorbereitung'}`,
      text: t.summary,
    })),
    ...tasks.map((t) => ({
      type: 'aufgabe' as const,
      title: t.title,
      url: `/aufgaben?thema=${t.topics[0]}#t-${t.id}`,
      meta: t.topics.map((x) => topicById(x)?.title ?? x).join(', '),
      text: strip(`${t.scenario ?? ''} ${t.prompt}`).slice(0, 600),
    })),
    ...glossary.map((g) => ({
      type: 'glossar' as const,
      title: g.term,
      url: `/glossar#${g.term.toLowerCase().replace(/[^a-z0-9äöü]+/g, '-')}`,
      text: g.definition,
    })),
    ...abbreviations.map((a) => ({
      type: 'abkuerzung' as const,
      title: a.abbr,
      url: `/abkuerzungen?q=${encodeURIComponent(a.abbr)}`,
      meta: a.long,
      text: `${a.long}${a.de ? ' – ' + a.de : ''}`,
      keywords: a.abbr,
    })),
    ...formulas.map((f) => ({
      type: 'formel' as const,
      title: f.title,
      url: `/formelsammlung#${f.id}`,
      meta: f.group,
      text: `${f.formula} ${f.variables.map((v) => `${v.symbol} ${v.meaning}`).join(' ')} ${f.example}`,
    })),
    ...portsData.ports.map((p) => ({
      type: 'port' as const,
      title: `Port ${p.port} – ${p.dienst}`,
      url: `/ports#${p.port.split(',')[0].trim()}`,
      meta: p.transport,
      text: `${p.zweck}${p.alternative ? '. Alternative: ' + p.alternative : ''}`,
      keywords: `${p.port.replace(/,/g, ' ')} ${p.dienst}`,
    })),
    { type: 'seite', title: 'AP1-Übersicht: Aufbau, Dauer, Gewichtung, Notenschlüssel', url: '/ap1', text: 'Einrichten eines IT-gestützten Arbeitsplatzes 90 Minuten 20 Prozent Notenschlüssel IHK Prüfungskatalog WiSo Baden-Württemberg', keywords: 'ap1 prüfung notenschlüssel note' },
    { type: 'seite', title: 'Prüfungsarchiv 2000–2026', url: '/ap1/archiv', text: 'Prüfungsjahre, Zwischenprüfung alte Ausbildungsordnung, Originalprüfungen u-form', keywords: 'archiv alte prüfungen' },
    { type: 'seite', title: 'Prüfungssimulation', url: '/ap1/simulation', text: 'Übungsprüfungen mit 100 Punkten, Timer, Note und Auswertung', keywords: 'simulation probeprüfung übungsprüfung' },
    { type: 'seite', title: 'Lernmodus', url: '/training', text: 'Prüfungsmix, Schwächen, Wiederholung, markierte Kapitel trainieren', keywords: 'training lernmodus wiederholung' },
    ...TRAINERS.map((t) => ({
      type: 'seite' as const,
      title: `Rechentrainer: ${t.title}`,
      url: `/trainer/${t.slug}`,
      meta: 'Rechentrainer',
      text: `${t.kurz} ${t.features.join(' ')} ${Object.values(t.kategorien.namen).join(' ')}`,
      keywords: 'trainer rechnen üben aufgaben subnetting vlsm broadcast netz-id dateneinheiten kib mib bit byte',
    })),
    ...LAB_STATIONS.map((st) => ({
      type: 'seite' as const,
      title: `IT-Labor: ${st.title}`,
      url: `/labor/${st.slug}`,
      meta: st.gruppe,
      text: `${st.kurz} ${st.anleitung}`,
      keywords: 'labor simulation interaktiv üben',
    })),
    ...flashcards
      .filter((c) => c.quelle === 'karte')
      .map((c) => ({ type: 'seite' as const, title: `Karteikarte: ${c.front}`, url: `/karteikarten#${c.id}`, meta: 'Karteikarten', text: strip(c.back).slice(0, 400) })),
    { type: 'seite', title: 'Persönlicher Lernplan', url: '/lernplan', text: 'Prüfungsdatum eingeben, Lerntage, Lernzeit, Wiederholungen, Übungsprüfungen einplanen', keywords: 'lernplan plan zeitplan prüfungsdatum' },
    { type: 'seite', title: 'Karteikarten mit Wiederholungssystem', url: '/karteikarten', text: 'Leitner-System, fällige Karten, schwierige Karten häufiger wiederholen', keywords: 'karteikarten lernkarten wiederholen' },
    { type: 'seite', title: 'IT-Labor', url: '/labor', text: 'Netzwerk konfigurieren, Netzwerkfehler simulieren, DHCP DNS, Hardware, Schreibtischtest, Netzplan', keywords: 'labor übungen interaktiv' },
    { type: 'seite', title: 'AP1-Themen-Radar', url: '/ap1/themen-radar', text: 'Häufigkeit und Punkte der Themen in vergangenen AP1-Prüfungen, persönlicher Lernstand, Heatmap', keywords: 'radar statistik häufigkeit punkte' },
    { type: 'seite', title: 'Typische AP1-Rechenaufgaben', url: '/rechenaufgaben', text: 'Subnetting, Stromkosten, Übertragungsdauer, RAID, Kalkulation, Nutzwertanalyse, Netzplan, Verfügbarkeit üben', keywords: 'rechnen rechenaufgaben berechnung' },
  ];
  return new Response(JSON.stringify(docs), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
