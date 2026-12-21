/**
 * Hash router: #/heroes, #/hero/<uid>, #/battle/<stageId>. Screens are functions that build a
 * root element and may return a cleanup function. Browser back works on mobile and desktop.
 */
export interface ScreenContext { params: string[]; navigate: (path: string) => void }
export type Screen = (ctx: ScreenContext) => { el: HTMLElement; dispose?: () => void };

export class Router {
  private screens = new Map<string, Screen>();
  private current?: { dispose?: () => void };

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
    const { el, dispose } = screen({ params: params.map(decodeURIComponent), navigate: this.navigate });
    this.root.replaceChildren(el);
    this.root.scrollTop = 0;
    window.scrollTo(0, 0);
    this.current = { dispose };
  }
}
