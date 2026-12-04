import type { Question } from '../content/types';
import { esc } from './dom';
import { correctText, isCorrect } from './grading';

const KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];

/** HTML für eine Aufgabe. given: gewählter Index (mc) oder Eingabetext (num). reveal: Lösung zeigen */
export function questionBody(q: Question, given: number | string | null, reveal: boolean): string {
  if (q.kind === 'mc') {
    return `<div class="opts" role="radiogroup" aria-label="Antwortmöglichkeiten">${q.options.map((o, i) => {
      let cls = given === i ? ' sel' : '';
      if (reveal) cls = i === q.answer ? ' right' : given === i ? ' wrong' : '';
      return `<button type="button" class="opt${cls}" data-i="${i}" role="radio" aria-checked="${given === i}" ${reveal ? 'disabled' : ''}><span class="k">${KEYS[i]}</span><span>${esc(o)}</span></button>`;
    }).join('')}</div>`;
  }
  const state = reveal ? (isCorrect(q, given) ? ' right' : ' wrong') : '';
  return `<label class="num-wrap${state}"><span class="sr">Antwort</span><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="Deine Antwort" value="${esc(given ?? '')}" ${reveal ? 'disabled' : ''}>${q.unit ? `<span>${esc(q.unit)}</span>` : ''}</label>
    <p class="small dim" style="margin:8px 0 0">Komma als Dezimaltrennzeichen, z. B. 2,5 oder 1.048.576</p>`;
}

export function feedbackHTML(q: Question, given: number | string | null): string {
  const ok = isCorrect(q, given);
  return `<div class="feedback ${ok ? 'ok' : 'err'}" role="status"><div class="t">${ok ? '✓ Richtig!' : '✗ Leider falsch.'}</div>
    ${ok ? '' : `<p>Richtig ist: <b>${esc(correctText(q))}</b></p>`}<p>${esc(q.explanation)}</p></div>`;
}

/** Verdrahtet Klicks/Eingaben; onChange liefert den aktuellen Wert */
export function wireQuestion(root: HTMLElement, q: Question, onChange: (v: number | string | null) => void) {
  if (q.kind === 'mc') {
    root.querySelectorAll<HTMLButtonElement>('.opt').forEach((b) => b.addEventListener('click', () => {
      root.querySelectorAll('.opt').forEach((x) => { x.classList.toggle('sel', x === b); x.setAttribute('aria-checked', String(x === b)); });
      onChange(Number(b.dataset.i));
    }));
  } else {
    const inp = root.querySelector<HTMLInputElement>('input');
    inp?.addEventListener('input', () => onChange(inp.value));
  }
}

/** Tastatur: 1–4 bzw. A–D wählt eine Option */
export function optionFromKey(q: Question, key: string): number | null {
  if (q.kind !== 'mc') return null;
  const k = key.toUpperCase();
  let i = KEYS.indexOf(k);
  if (i < 0 && /^[1-6]$/.test(k)) i = Number(k) - 1;
  return i >= 0 && i < q.options.length ? i : null;
}
