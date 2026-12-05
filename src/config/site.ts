/** Zentrale Website-Konfiguration. Name und Texte hier ändern – nicht in den Komponenten. */
export const site = {
  name: 'IT-Prüfungskompass',
  shortName: 'Prüfungskompass',
  tagline: 'Kostenlos lernen für die AP1 der IT-Berufe',
  description:
    'Kostenlose Lernplattform für die IHK-Abschlussprüfung Teil 1 (AP1) der IT-Berufe: ausführliche Lernkapitel, interaktive Visualisierungen, Übungsprüfungen und Prüfungsarchiv.',
  locale: 'de_DE',
  lang: 'de',
  /** Stand der fachlichen Prüfung der Inhalte. */
  contentReviewed: '2026-12-01',
  repository: '',
};

/** Hauptnavigation, gegliedert nach Absicht: lernen – üben – Prüfung – nachschlagen. */
export const nav = [
  { href: '/themen', label: 'Themen', icon: 'library' },
  { href: '/training', label: 'Lernmodus', icon: 'target' },
  { href: '/aufgaben', label: 'Aufgaben', icon: 'list-checks' },
  { href: '/ap1/simulation', label: 'Simulation', icon: 'timer' },
];

export const navGroups = [
  {
    label: 'Trainieren',
    items: [
      { href: '/lernplan', label: 'Lernplan', icon: 'calendar-days' },
      { href: '/karteikarten', label: 'Karteikarten', icon: 'layers-3' },
      { href: '/trainer', label: 'Rechentrainer', icon: 'binary' },
      { href: '/labor', label: 'IT-Labor', icon: 'flask-conical' },
      { href: '/fortschritt', label: 'Dein Lernstand', icon: 'gauge' },
    ],
  },
  {
    label: 'AP1',
    items: [
      { href: '/ap1', label: 'AP1-Übersicht', icon: 'compass' },
      { href: '/ap1/archiv', label: 'Prüfungsarchiv', icon: 'archive' },
      { href: '/ap1/themen-radar', label: 'Themen-Radar', icon: 'radar' },
      { href: '/ap1/statistik', label: 'Themengewichtung', icon: 'chart-column' },
    ],
  },
  {
    label: 'Nachschlagen',
    items: [
      { href: '/glossar', label: 'Glossar', icon: 'book-a' },
      { href: '/formelsammlung', label: 'Formelsammlung', icon: 'sigma' },
      { href: '/rechenaufgaben', label: 'Rechenaufgaben', icon: 'calculator' },
      { href: '/ports', label: 'Ports und Protokolle', icon: 'network' },
      { href: '/abkuerzungen', label: 'Abkürzungen', icon: 'text-quote' },
    ],
  },
];

/** Für Footer und ältere Verweise */
export const navReference = navGroups.find((g) => g.label === 'Nachschlagen')!.items;
