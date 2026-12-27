/** HTML で出す物。題・ボタン・指の案内・エラーの知らせ */
import { type Action, type Flow, MENUS, STAGE_COUNT, type Screen } from '../flow';
import { friendList, stageList } from './pick-screens';

export interface Screens {
  show(flow: Flow): void;
  /** 指でなぞる絵の案内 */
  guide(visible: boolean): void;
  /** 最後の場面の言葉。次の画面に変わると消える */
  say(text: string): void;
  /** 絵の読み込みを待つ間 */
  loading(): void;
  /** 絵を読み込めなかったとき */
  fail(): void;
}

const ICONS = {
  play: '<path d="M7 4.5v15l13-7.5z"/>',
  pause: '<path d="M6 4.5h4.5v15H6zM13.5 4.5H18v15h-4.5z"/>',
  back: '<path d="M20 10.2H9.5V5L2.5 12l7 7v-5.2H20z"/>',
  next: '<path d="M4 10.2h10.5V5l7 7-7 7v-5.2H4z"/>',
  erase: '<path d="M9 2.5h6l1 2h4.5v3h-17v-3H8zM5 9h14l-1 12.5H6z"/>',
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

const BACK: Choice = { label: 'もどる', icon: 'back', action: 'back' };

interface Page {
  heading: string;
  choices: Choice[];
}

const PAGES: Record<Screen, Page> = {
  title: {
    heading: 'ちびドラゴンの<br><b>そらのぼり</b>',
    choices: [
      { label: 'はじめる', icon: 'play', action: 'start' },
      { label: 'はじめから', icon: 'erase', action: 'erase' },
    ],
  },
  erase: {
    heading: 'ぜんぶ けして いい？',
    choices: [
      { label: 'けす', icon: 'erase', action: 'eraseYes' },
      { label: 'やめる', icon: 'back', action: 'back' },
    ],
  },
  stages: { heading: 'どこへ いく？', choices: [BACK] },
  friends: {
    heading: 'だれと いく？',
    choices: [{ label: 'しゅっぱつ', icon: 'play', action: 'go' }, BACK],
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
  ending: {
    heading: '',
    choices: [{ label: 'とばす', icon: 'next', action: 'skip', small: true }],
  },
  clear: {
    heading: 'やったね！',
    choices: [{ label: 'つぎへ', icon: 'next', action: 'next' }, AGAIN, HOME],
  },
};

/** 今は選べないボタンを除く。消す記録がないときと、次のステージがないとき */
function choicesOf({ screen, save, stage }: Flow): Choice[] {
  const empty = save.cleared === 0 && save.fruits === 0 && save.friends.length === 0;
  return PAGES[screen].choices.filter(
    ({ action }) =>
      !(screen === 'title' && action === 'erase' && empty) &&
      !(action === 'next' && stage >= STAGE_COUNT),
  );
}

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

/** 選ぶ画面に入れ替わってから、押せるようになるまで。続けて押した 2 回目を、次の画面に効かせない */
const SETTLE_MS = 300;
/** 最後の場面は、ボスを倒した指がボタンに当たりやすいので、長めにする */
const ENDING_SETTLE_MS = 1000;

function settleOf(screen: Screen): number {
  if (screen === 'ending') return ENDING_SETTLE_MS;
  return MENUS.has(screen) ? SETTLE_MS : 0;
}

export function createScreens(root: HTMLElement, act: (action: Action) => void): Screens {
  let shown: Screen | null = null;
  let readyAt = 0;
  const on = (action: Action) => {
    if (performance.now() >= readyAt) act(action);
  };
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
    show(flow) {
      const { screen } = flow;
      if (shown && shown !== screen) {
        readyAt = performance.now() + settleOf(screen);
      }
      shown = screen;
      const focused = root.contains(document.activeElement)
        ? document.activeElement?.getAttribute('aria-label')
        : null;
      page(
        screen,
        PAGES[screen].heading,
        choicesOf(flow).map((choice) => buttonOf(choice, () => on(choice.action))),
      );
      const list =
        screen === 'stages'
          ? stageList(flow, on)
          : screen === 'friends'
            ? friendList(flow, on)
            : null;
      if (list) root.querySelector('.buttons')?.before(list);
      // 同じ画面を作り直したとき、キーボードで選んでいたボタンへ戻す
      if (focused && list) {
        [...root.querySelectorAll('button')]
          .find((button) => button.getAttribute('aria-label') === focused)
          ?.focus();
      }
    },
    guide(visible) {
      root.querySelector('.guide')?.remove();
      if (!visible) return;
      const guide = document.createElement('div');
      guide.className = 'guide';
      guide.innerHTML = icon('finger');
      root.append(guide);
    },
    say(text) {
      if (root.querySelector('.saying')) return;
      const saying = document.createElement('p');
      saying.className = 'saying';
      saying.textContent = text;
      root.append(saying);
    },
    loading() {
      page('loading', 'よみこみちゅう', []);
    },
    fail() {
      page('fail', 'よみこめませんでした', [buttonOf(AGAIN, () => location.reload())]);
    },
  };
}
