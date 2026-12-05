import { describe, expect, it } from 'vitest';
import { checkField, ihkNote, parseNumber, scoreTask, scoresByTopic, toHundred } from '../src/lib/grading';
import type { Task } from '../src/lib/schemas';

describe('IHK-Notenschlüssel', () => {
  it('bildet die Notengrenzen korrekt ab', () => {
    expect(ihkNote(100).note).toBe(1);
    expect(ihkNote(92).note).toBe(1);
    expect(ihkNote(91.9).note).toBe(2);
    expect(ihkNote(81).note).toBe(2);
    expect(ihkNote(80.9).note).toBe(3);
    expect(ihkNote(67).note).toBe(3);
    expect(ihkNote(66.9).note).toBe(4);
    expect(ihkNote(50).note).toBe(4);
    expect(ihkNote(49.9).note).toBe(5);
    expect(ihkNote(30).note).toBe(5);
    expect(ihkNote(29.9).note).toBe(6);
    expect(ihkNote(0).label).toBe('ungenügend');
  });
  it('rechnet auf 100 Punkte um', () => {
    expect(toHundred(45, 90)).toBe(50);
    expect(toHundred(0, 0)).toBe(0);
  });
});

describe('Zahlen und Felder', () => {
  it('liest deutsche und englische Zahlen', () => {
    expect(parseNumber('12,5')).toBe(12.5);
    expect(parseNumber('12.5')).toBe(12.5);
    expect(parseNumber('1.234,56')).toBe(1234.56);
    expect(parseNumber('1,234.56')).toBe(1234.56);
    expect(parseNumber('1.024')).toBe(1.024);
    expect(parseNumber('0.375')).toBe(0.375);
    expect(parseNumber('17.179.869.184')).toBe(17179869184);
    expect(parseNumber('1,234,567')).toBe(1234567);
    expect(parseNumber('54,53 €')).toBe(54.53);
    expect(parseNumber('')).toBeNull();
  });
  it('prüft Felder mit Toleranz, IPv6-Normalisierung und Alternativen', () => {
    expect(checkField({ id: 'a', label: '', kind: 'number', answer: 391.3, tolerance: 0.05 }, '391,30')).toBe(true);
    expect(checkField({ id: 'a', label: '', kind: 'number', answer: 391.3, tolerance: 0.05 }, '331,2')).toBe(false);
    expect(checkField({ id: 'a', label: '', kind: 'ipv6', answer: 'fe80::1' }, 'FE80:0:0:0:0:0:0:1')).toBe(true);
    expect(checkField({ id: 'a', label: '', kind: 'text', answer: ['/26', '26'] }, ' 26 ')).toBe(true);
    expect(checkField({ id: 'a', label: '', kind: 'ip', answer: '10.0.0.1' }, '10.0.0.1 ')).toBe(true);
  });
});

const multi: Task = {
  id: 'm', title: 'Test', topics: ['ipv4'], points: 4, difficulty: 1, origin: 'eigen', prompt: 'Frage?', explanation: 'Erklärung.',
  type: 'multi',
  options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }, { id: 'c', text: 'C' }, { id: 'd', text: 'D' }],
  correct: ['a', 'b'],
};

describe('Aufgabenbewertung', () => {
  it('bewertet Mehrfachauswahl mit Abzug für falsche Antworten', () => {
    expect(scoreTask(multi, { type: 'multi', choices: ['a', 'b'] }).score).toBe(4);
    expect(scoreTask(multi, { type: 'multi', choices: ['a'] }).score).toBe(2);
    expect(scoreTask(multi, { type: 'multi', choices: ['a', 'c'] }).score).toBe(0);
    expect(scoreTask(multi, { type: 'multi', choices: ['c', 'd'] }).score).toBe(0);
  });

  it('gewichtet Felder nach Feldpunkten', () => {
    const t: Task = {
      id: 'f', title: 'Test', topics: ['ipv4'], points: 9, difficulty: 1, origin: 'eigen', prompt: 'Frage?', explanation: 'Erklärung.',
      type: 'fields',
      fields: [
        { id: 'x', label: 'x', kind: 'number', answer: 1, points: 2 },
        { id: 'y', label: 'y', kind: 'number', answer: 2, points: 1 },
      ],
    };
    expect(scoreTask(t, { type: 'fields', values: { x: '1', y: '0' } }).score).toBe(6);
  });

  it('bewertet Freitext über Selbsteinschätzung und kennzeichnet sie', () => {
    const t: Task = {
      id: 't', title: 'Test', topics: ['ipv4'], points: 4, difficulty: 1, origin: 'eigen', prompt: 'Frage?', explanation: 'Erklärung.',
      type: 'text', modelAnswer: 'Musterlösung hier.', expected: ['a'], typicalErrors: ['b'],
      criteria: [{ text: 'a', points: 1.5, keywords: ['aa'] }, { text: 'b', points: 2.5, keywords: ['bb'] }],
    };
    const r = scoreTask(t, { type: 'text', text: 'x', criteria: ['1'] });
    expect(r.score).toBe(2.5);
    expect(r.selfAssessed).toBe(true);
  });

  it('verteilt Punkte bei der Schwächenanalyse auf Themen', () => {
    const t2 = { ...multi, id: 'm2', topics: ['ipv4', 'subnetting'] } as Task;
    const res = scoresByTopic([multi, t2], [
      { taskId: 'm', score: 4, max: 4, details: {}, selfAssessed: false },
      { taskId: 'm2', score: 0, max: 4, details: {}, selfAssessed: false },
    ]);
    const ipv4 = res.find((r) => r.topic === 'ipv4')!;
    const sub = res.find((r) => r.topic === 'subnetting')!;
    expect(ipv4.max).toBe(6);
    expect(ipv4.score).toBe(4);
    expect(sub.ratio).toBe(0);
    expect(res[0].topic).toBe('subnetting');
  });
});
