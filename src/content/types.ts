export type TopicId = 'hardware' | 'netzwerk' | 'sicherheit' | 'software' | 'wirtschaft';

export interface Topic {
  id: TopicId;
  title: string;
  short: string;
  icon: string;
  color: string;
}

export interface Chapter {
  slug: string;
  topic: TopicId;
  title: string;
  /** Ein Satz für Übersicht und Suche */
  summary: string;
  minutes: number;
  /** Lerninhalt als HTML (eigene Texte) */
  body: string;
  /** Verweis auf einen interaktiven Trainer */
  trainer?: 'dateneinheiten' | 'subnetting';
}

interface QuestionBase {
  id: string;
  chapter: string;
  prompt: string;
  explanation: string;
}
export interface McQuestion extends QuestionBase {
  kind: 'mc';
  options: string[];
  /** Index der richtigen Option */
  answer: number;
}
export interface NumQuestion extends QuestionBase {
  kind: 'num';
  answer: number;
  /** erlaubte absolute Abweichung */
  tolerance?: number;
  unit?: string;
}
export type Question = McQuestion | NumQuestion;

export interface Card {
  id: string;
  chapter: string;
  front: string;
  back: string;
}
