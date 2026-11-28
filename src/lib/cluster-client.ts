/**
 * Browser-side helpers shared by the two views of the cluster: the compact one in the hero
 * (components/HeroCluster.astro) and the full diagram in Research (components/ClusterDiagram.astro).
 * GSAP is registered here once, so both views share one copy of it.
 *
 * Markup convention: a cell is an element with `data-cell="<row id>:<column>"` and a
 * `data-state`, holding its text in a child marked `data-label`.
 */
import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import type { CellState, FailureEvent } from '../data/cluster';

gsap.registerPlugin(MotionPathPlugin);

export { gsap };
export type { CellState, FailureEvent };

export interface CellData {
  label: string;
  state: CellState;
}

export const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** "Step {n} of {total}" + { n: 2, total: 7 } → "Step 2 of 7" */
export const fmt = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

/** Reads the JSON a component left for its script in `<script type="application/json" data-…>`. */
export function readData<T>(root: HTMLElement, selector: string): T {
  return JSON.parse(root.querySelector(selector)?.textContent || '{}') as T;
}

/**
 * Returns a function that sets one cell's state and label. A cell that really changes
 * crossfades through a short blur (CSS `.is-changing`); setting what is already shown is a
 * no-op, so it is safe to call on every animation frame.
 */
export function cellSetter(root: HTMLElement) {
  const cells = new Map<string, HTMLElement>();
  root.querySelectorAll<HTMLElement>('[data-cell]').forEach((el) => cells.set(el.dataset.cell!, el));
  return function setCell(row: string, col: number, label: string, state: CellState) {
    const el = cells.get(`${row}:${col}`);
    if (!el) return;
    const text = el.querySelector<HTMLElement>('[data-label]');
    if (el.dataset.state === state && (!text || text.textContent === label)) return;
    el.dataset.state = state;
    if (text) text.textContent = label;
    el.classList.remove('is-changing');
    void el.offsetWidth; // restart the crossfade
    el.classList.add('is-changing');
  };
}

/** Every cell's state at `s` seconds of the fault test: the start state plus each event up to `s`. */
export function stateAt(
  rows: { id: string; cells: CellData[] }[],
  events: FailureEvent[],
  s: number,
): { cells: Map<string, CellData>; event: number } {
  const cells = new Map<string, CellData>();
  for (const row of rows) row.cells.forEach((c, col) => cells.set(`${row.id}:${col}`, c));
  let event = -1;
  events.forEach((e, i) => {
    if ((e.t ?? 0) > s) return;
    event = i;
    for (const ch of e.changes) cells.set(`${ch.row}:${ch.col}`, { label: ch.label, state: ch.state });
  });
  return { cells, event };
}
