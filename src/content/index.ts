import type { Chapter, TopicId } from './types';
import { hardware } from './chapters/hardware';
import { netzwerk } from './chapters/netzwerk';
import { sicherheit } from './chapters/sicherheit';
import { software } from './chapters/software';
import { wirtschaft } from './chapters/wirtschaft';
import { QUESTIONS } from './questions';
import { CARDS } from './cards';

export { TOPICS, topicById } from './topics';
export { QUESTIONS, CARDS };

export const CHAPTERS: Chapter[] = [...hardware, ...netzwerk, ...sicherheit, ...software, ...wirtschaft];

export const chapterBySlug = (slug: string) => CHAPTERS.find((c) => c.slug === slug);
export const chaptersOf = (t: TopicId) => CHAPTERS.filter((c) => c.topic === t);
export const topicOfChapter = (slug: string): TopicId => chapterBySlug(slug)!.topic;
export const questionsOf = (slug: string) => QUESTIONS.filter((q) => q.chapter === slug);
export const cardsOf = (slug: string) => CARDS.filter((c) => c.chapter === slug);
