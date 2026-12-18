/**
 * "There's more" arrows: round chevrons that bob at the top and bottom edge
 * of a scrolling box while there's more to scroll to, and fade that edge
 * (settings, the Desk, the passage list). Clicking one scrolls most of a box's height.
 * The box needs the `st-scroll` look and a positioned parent for the arrows;
 * styles are in dialog.css.
 */
import { h } from './dom';

/** A down or up chevron. */
function chevron(dir: 'up' | 'down'): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.innerHTML = `<path d="${dir === 'down' ? 'M6 9l6 6 6-6' : 'M6 15l6-6 6 6'}"/>`;
  return svg;
}

export interface ScrollArrows {
  up: HTMLElement;
  down: HTMLElement;
  /** Show or hide them for where the box is scrolled to now. */
  update(): void;
  /** Stop watching the box. */
  disconnect(): void;
}

/** Arrows for `scroller`, kept up to date as it scrolls or it (or anything in `watch`) changes size. */
export function scrollArrows(scroller: HTMLElement, watch: Iterable<Element> = []): ScrollArrows {
  const arrow = (dir: 'up' | 'down') =>
    h('div', { className: `st-more st-more-${dir}`, 'aria-hidden': 'true', onClick: () => scroller.scrollBy({ top: (dir === 'up' ? -1 : 1) * scroller.clientHeight * 0.8, behavior: 'smooth' }) }, [
      chevron(dir),
    ]);
  const up = arrow('up');
  const down = arrow('down');
  const update = () => {
    up.hidden = scroller.scrollTop <= 2;
    down.hidden = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
    // Fade the edge that has more beyond it.
    scroller.classList.toggle('st-fade-top', !up.hidden);
    scroller.classList.toggle('st-fade-bottom', !down.hidden);
  };
  scroller.addEventListener('scroll', update, { passive: true });
  const resize = new ResizeObserver(update);
  resize.observe(scroller);
  for (const el of watch) resize.observe(el);
  return { up, down, update, disconnect: () => resize.disconnect() };
}
