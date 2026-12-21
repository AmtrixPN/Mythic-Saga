/**
 * The game stage: a fixed-width portrait canvas that is scaled as one piece to fit the screen,
 * like a game engine's design resolution. Layout is always done at STAGE_W wide, so nothing
 * stretches on tablets or desktops; extra screen space becomes a letterbox around the stage.
 */
export const STAGE_W = 420;
export const STAGE_MIN_H = 760;
export const STAGE_MAX_H = 920;

let scale = 1;

export function stageEl(): HTMLElement {
  return document.getElementById('stage') ?? document.body;
}

export function stageScale(): number {
  return scale;
}

/** Converts a pointer position (client px) to stage coordinates. */
export function toStage(clientX: number, clientY: number): { x: number; y: number } {
  const r = stageEl().getBoundingClientRect();
  return { x: (clientX - r.left) / scale, y: (clientY - r.top) / scale };
}

export function initStage() {
  const stage = stageEl();
  const fit = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    scale = Math.min(vw / STAGE_W, vh / STAGE_MIN_H);
    const height = Math.min(STAGE_MAX_H, vh / scale);
    const x = (vw - STAGE_W * scale) / 2;
    const y = (vh - height * scale) / 2;
    stage.style.height = `${height}px`;
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    stage.style.setProperty('--stage-h', `${height}px`);
    document.documentElement.classList.toggle('letterbox', x > 4);
  };
  fit();
  window.addEventListener('resize', fit);
  window.visualViewport?.addEventListener('resize', fit);
}
