import type { Topic, TopicId } from './types';

export const TOPICS: Topic[] = [
  { id: 'hardware', title: 'Hardware & Arbeitsplatz', short: 'Hardware', icon: 'HW', color: '#6366f1' },
  { id: 'netzwerk', title: 'Netzwerk', short: 'Netzwerk', icon: 'NW', color: '#0ea5e9' },
  { id: 'sicherheit', title: 'IT-Sicherheit & Datenschutz', short: 'Sicherheit', icon: 'IS', color: '#e11d48' },
  { id: 'software', title: 'Software & Daten', short: 'Software', icon: 'SW', color: '#16a34a' },
  { id: 'wirtschaft', title: 'Projekt & Wirtschaft', short: 'Wirtschaft', icon: '€', color: '#d97706' },
];

export const topicById = (id: TopicId) => TOPICS.find((t) => t.id === id)!;
