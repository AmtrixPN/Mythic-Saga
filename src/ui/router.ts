/**
 * Hash router: #/heroes, #/hero/<uid>, #/battle/<stageId>. Screens are functions that build a
 * root element and may return a cleanup function. Browser back works on mobile and desktop.
 */
import { motionOff } from './motion';

export interface ScreenContext { params: string[]; navigate: (path: string) => void; has: (screen: string) => boolean }
export type Screen = (ctx: ScreenContext) => { el: HTMLElement; dispose?: () => void };

export class Router {
  private screens = new Map<string, Screen>();
  private current?: { dispose?: () => void };
  private leaving?: HTMLElement;

  private clearLeaving() { this.leaving?.remove(); this.leaving = undefined; }

  constructor(private readonly root: HTMLElement, private readonly fallback: string) {
    window.addEventListener('hashchange', () => this.render());
  }

  register(name: string, screen: Screen) {
    this.screens.set(name, screen);
    return this;
  }

  navigate = (path: string) => {
    const next = `#/${path.replace(/^#?\//, '')}`;
    if (location.hash === next) this.render();
    else location.hash = next;
  };

  render() {
    const [name, ...params] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const screen = this.screens.get(name ?? '');
    if (!screen) { this.navigate(this.fallback); return; }
    this.current?.dispose?.();
    this.clearLeaving();
    const { el, dispose } = screen({ params: params.map(decodeURIComponent), navigate: this.navigate, has: (n) => this.screens.has(n) });
    const old = [...this.root.children] as HTMLElement[];
    this.root.replaceChildren(el);
    if (!motionOff()) {
      el.classList.add('screen-enter');
      el.addEventListener('animationend', () => el.classList.remove('screen-enter'), { once: true });
      // Outgoing screen lingers briefly as an inert, fixed overlay while it fades out.
      const out = old.find((o) => o.classList.contains('screen'));
      if (out) {
        out.classList.remove('screen-enter');
        out.classList.add('screen-leaving');
        out.setAttribute('inert', '');
        out.setAttribute('aria-hidden', 'true');
        this.root.append(out);
        this.leaving = out;
        const done = () => { if (this.leaving === out) this.leaving = undefined; out.remove(); };
        out.addEventListener('animationend', done, { once: true });
        setTimeout(done, 250); // safety net if animationend never fires
      }
    }
    this.root.scrollTop = 0;
    window.scrollTo(0, 0);
    this.current = { dispose };
  }
}
