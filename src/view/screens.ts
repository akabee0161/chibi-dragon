/** HTML で出す物。題・ボタン・指の案内・エラーの知らせ */
import type { Action, Flow, Screen } from '../flow';

export interface Screens {
  show(flow: Flow): void;
  /** 指でなぞる絵の案内 */
  guide(visible: boolean): void;
  /** 絵の読み込みを待つ間 */
  loading(): void;
  /** 絵を読み込めなかったとき */
  fail(): void;
}

const ICONS = {
  play: '<path d="M7 4.5v15l13-7.5z"/>',
  pause: '<path d="M6 4.5h4.5v15H6zM13.5 4.5H18v15h-4.5z"/>',
  again: '<path d="M12 5V1.5L6 6.5l6 5V8a5 5 0 1 1-5 5H4a8 8 0 1 0 8-8z"/>',
  home: '<path d="M12 3 2.5 11.5H5.5V20.5H10V15h4v5.5h4.5V11.5h3z"/>',
  finger:
    '<path d="M9 2.5a2 2 0 0 1 2 2V11l6.2 1.5a2.5 2.5 0 0 1 1.9 2.7l-.6 4.3a3 3 0 0 1-3 2.5h-4.6a3 3 0 0 1-2.4-1.2L4 15.7a1.7 1.7 0 0 1 2.5-2.2L7 14V4.5a2 2 0 0 1 2-2z"/>',
} as const;
type Icon = keyof typeof ICONS;

const icon = (name: Icon) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

interface Choice {
  label: string;
  icon: Icon;
  action: Action;
  /** 絵だけを見せる */
  small?: true;
}

const HOME: Choice = { label: 'おうちへ', icon: 'home', action: 'home' };
const AGAIN: Choice = { label: 'もういちど', icon: 'again', action: 'again' };

const PAGES: Partial<Record<Screen, { heading: string; choices: Choice[] }>> = {
  title: {
    heading: 'ちびドラゴンの<br><b>そらのぼり</b>',
    choices: [{ label: 'はじめる', icon: 'play', action: 'start' }],
  },
  play: {
    heading: '',
    choices: [{ label: 'とめる', icon: 'pause', action: 'pause', small: true }],
  },
  pause: {
    heading: 'おやすみちゅう',
    choices: [{ label: 'つづける', icon: 'play', action: 'resume' }, HOME],
  },
  over: { heading: 'ざんねん！', choices: [AGAIN, HOME] },
  clear: { heading: 'やったね！', choices: [AGAIN, HOME] },
};

function buttonOf({ label, icon: name, small }: Omit<Choice, 'action'>, press: () => void) {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.innerHTML = small ? icon(name) : `${icon(name)}<span>${label}</span>`;
  button.addEventListener('click', press);
  // 遊んでいる指を置いたまま別の指で押すと、click が出ない。遊びの中のボタンは、触れたときに効かせる
  if (small) button.addEventListener('pointerdown', press);
  return button;
}

export function createScreens(root: HTMLElement, on: (action: Action) => void): Screens {
  const page = (name: string, heading: string, buttons: HTMLElement[]) => {
    root.dataset.screen = name;
    root.replaceChildren();
    if (heading) {
      const title = document.createElement('h1');
      title.innerHTML = heading;
      root.append(title);
    }
    const row = document.createElement('div');
    row.className = 'buttons';
    row.append(...buttons);
    root.append(row);
  };
  return {
    show({ screen }) {
      const { heading = '', choices = [] } = PAGES[screen] ?? {};
      page(
        screen,
        heading,
        choices.map((choice) => buttonOf(choice, () => on(choice.action))),
      );
    },
    guide(visible) {
      root.querySelector('.guide')?.remove();
      if (!visible) return;
      const guide = document.createElement('div');
      guide.className = 'guide';
      guide.innerHTML = icon('finger');
      root.append(guide);
    },
    loading() {
      page('loading', 'よみこみちゅう', []);
    },
    fail() {
      page('fail', 'よみこめませんでした', [buttonOf(AGAIN, () => location.reload())]);
    },
  };
}
