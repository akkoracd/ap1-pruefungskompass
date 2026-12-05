/**
 * Client-Logik für Aufgaben (Übungsmodus und Prüfungssimulation).
 * Liest die eingebettete Aufgabe, sammelt die Antwort, bewertet sie mit
 * src/lib/grading.ts und speichert das Ergebnis im Lernfortschritt.
 */
import { scoreTask, type TaskResponse, type TaskResult } from '../lib/grading';
import type { Task } from '../lib/schemas';
import { recordTask } from '../lib/progress';
import { analyzeAnswer, MIN_WORDS } from '../lib/freetext';

export interface TaskController {
  task: Task;
  el: HTMLElement;
  collect(): TaskResponse;
  grade(opts?: { record?: boolean }): TaskResult;
  showSolution(): void;
  reset(): void;
  lock(): void;
}

function readTask(el: HTMLElement): Task {
  const json = el.querySelector<HTMLScriptElement>('script.task-data')?.textContent ?? '{}';
  return JSON.parse(json) as Task;
}

export function createController(el: HTMLElement): TaskController {
  const task = readTask(el);
  const form = el.querySelector<HTMLFormElement>('form.task-body')!;
  const solution = el.querySelector<HTMLElement>('.solution')!;
  const output = el.querySelector<HTMLOutputElement>('.task-result')!;

  function collect(): TaskResponse {
    switch (task.type) {
      case 'single': {
        const c = form.querySelector<HTMLInputElement>('input[type=radio]:checked');
        return { type: 'single', choice: c ? c.value : null };
      }
      case 'multi':
        return {
          type: 'multi',
          choices: [...form.querySelectorAll<HTMLInputElement>('input[type=checkbox]:checked')].map((i) => i.value),
        };
      case 'fields':
      case 'match': {
        const values: Record<string, string> = {};
        form.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[name]').forEach((i) => (values[i.name] = i.value));
        return { type: task.type, values } as TaskResponse;
      }
      case 'text':
        return {
          type: 'text',
          text: form.querySelector<HTMLTextAreaElement>('textarea')?.value ?? '',
          criteria: [...form.querySelectorAll<HTMLInputElement>('input[name=criteria]:checked')].map((i) => i.value),
        };
    }
  }

  function paint(result: TaskResult) {
    if (task.type === 'single' || task.type === 'multi') {
      const correct = new Set(task.type === 'single' ? [task.correct] : task.correct);
      form.querySelectorAll<HTMLElement>('.choice[data-option]').forEach((label) => {
        const id = label.dataset.option!;
        const checked = label.querySelector('input')!.checked;
        label.classList.toggle('is-correct', correct.has(id));
        label.classList.toggle('is-wrong', checked && !correct.has(id));
      });
    }
    if (task.type === 'fields' || task.type === 'match') {
      form.querySelectorAll<HTMLElement>('.field-row').forEach((row) => {
        const ok = result.details[row.dataset.field!];
        row.classList.toggle('is-correct', ok === true);
        row.classList.toggle('is-wrong', ok === false);
      });
    }
    const ratio = result.max ? result.score / result.max : 0;
    output.className = 'task-result ' + (ratio >= 0.8 ? 'good' : ratio >= 0.5 ? 'mid' : 'bad');
    const fmt = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 2 });
    output.textContent = `${fmt(result.score)} / ${fmt(result.max)} Punkte${result.selfAssessed ? ' (selbst bewertet)' : ''}`;
  }

  function grade(opts: { record?: boolean } = {}): TaskResult {
    const result = scoreTask(task, collect());
    paint(result);
    showSolution();
    if (opts.record !== false) {
      recordTask(task.id, { score: result.score, max: result.max, at: new Date().toISOString(), selfAssessed: result.selfAssessed });
    }
    el.dispatchEvent(new CustomEvent('task:graded', { bubbles: true, detail: result }));
    return result;
  }

  /** Freitext: eigene Antwort neben die Musterlösung stellen und Begriffshinweise anzeigen. */
  function paintFreetext() {
    if (task.type !== 'text') return;
    const text = form.querySelector<HTMLTextAreaElement>('textarea')?.value ?? '';
    const echo = el.querySelector<HTMLElement>('[data-echo]');
    if (echo) echo.textContent = text.trim() || '(keine Antwort eingegeben)';
    const a = analyzeAnswer(text, task.criteria);
    el.querySelectorAll<HTMLElement>('[data-hint]').forEach((h) => {
      const hint = a.hints[Number(h.dataset.hint)];
      h.classList.toggle('hit', Boolean(hint?.hit));
      h.textContent = a.tooShort ? '' : hint?.hit ? `Begriff gefunden: ${hint.found.slice(0, 3).join(', ')}` : 'kein passender Begriff gefunden – prüfe selbst';
    });
    const fmt = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 1 });
    const note = el.querySelector<HTMLElement>('[data-auto-text]');
    const apply = el.querySelector<HTMLElement>('.act-apply-hints');
    if (note)
      note.textContent = a.tooShort
        ? `Automatischer Hinweis: Die Antwort ist zu kurz (unter ${MIN_WORDS} Wörtern) für einen Begriffsabgleich.`
        : `Automatischer Hinweis (nur Orientierung): Zu ${a.hints.filter((h) => h.hit).length} von ${a.hints.length} Kriterien kommt ein passender Begriff vor – das entspräche etwa ${fmt(a.orientation)} von ${fmt(a.max)} Punkten. Die Bewertung triffst du.`;
    if (apply) apply.hidden = a.tooShort || !a.hints.some((h) => h.hit);
  }

  function showSolution() {
    solution.hidden = false;
    const criteria = el.querySelector<HTMLElement>('.criteria');
    if (criteria) criteria.hidden = false;
    paintFreetext();
  }

  function reset() {
    form.reset();
    solution.hidden = true;
    output.textContent = '';
    output.className = 'task-result';
    el.querySelectorAll('.is-correct, .is-wrong').forEach((n) => n.classList.remove('is-correct', 'is-wrong'));
    const criteria = el.querySelector<HTMLElement>('.criteria');
    if (criteria) criteria.hidden = true;
    el.querySelectorAll<HTMLElement>('[data-hint]').forEach((h) => {
      h.textContent = '';
      h.classList.remove('hit');
    });
    const check = el.querySelector<HTMLElement>('.act-check');
    if (check && task.type === 'text') check.hidden = true;
  }

  function lock() {
    form.querySelectorAll<HTMLInputElement>('input:not([name=criteria]), select, textarea').forEach((i) => (i.disabled = true));
  }

  // Freitext: Vorschlag aus den Begriffshinweisen übernehmen (änderbar)
  el.querySelector('.act-apply-hints')?.addEventListener('click', () => {
    if (task.type !== 'text') return;
    const a = analyzeAnswer(form.querySelector<HTMLTextAreaElement>('textarea')?.value ?? '', task.criteria);
    form.querySelectorAll<HTMLInputElement>('input[name=criteria]').forEach((box) => {
      box.checked = Boolean(a.hints[Number(box.value)]?.hit);
      box.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });
  form.querySelector('textarea')?.addEventListener('input', () => {
    if (!el.querySelector<HTMLElement>('.criteria')?.hidden) paintFreetext();
  });

  // Übungsmodus: Buttons verdrahten
  el.querySelector('.act-check')?.addEventListener('click', () => grade());
  el.querySelector('.act-reset')?.addEventListener('click', reset);
  el.querySelector('.act-reveal')?.addEventListener('click', () => {
    showSolution();
    const check = el.querySelector<HTMLElement>('.act-check');
    if (check) check.hidden = false;
  });
  // Enter in Eingabefeldern = Prüfen (nur Übungsmodus)
  if (el.dataset.mode === 'practice') {
    form.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') {
        e.preventDefault();
        grade();
      }
    });
  }

  return { task, el, collect, grade, showSolution, reset, lock };
}

export function initTasks(root: ParentNode = document): TaskController[] {
  return [...root.querySelectorAll<HTMLElement>('article.task')].map(createController);
}
