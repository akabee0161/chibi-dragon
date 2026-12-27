/** ステージを選ぶ画面と、仲間を選ぶ画面の中身 */
import { type Action, type Flow, openStages } from '../flow';
import type { FriendId, Stage } from '../rules/types';
import table from './art.json';

type ArtName = keyof typeof table;

/** 下から上へのぼる順 */
const PLACES: { name: string; scene: Stage['scene']; boss: ArtName }[] = [
  { name: 'もり', scene: 'forest', boss: 'beetle' },
  { name: 'くも', scene: 'cloud', boss: 'swan' },
  { name: 'あらし', scene: 'storm', boss: 'eagle-owl' },
  { name: 'ゆきやま', scene: 'snow', boss: 'ice-eagle' },
  { name: 'ほしぞら', scene: 'star', boss: 'night-dragon' },
];

/** 折り返してよい所で分けておく */
const NAMES: Record<FriendId, string[]> = {
  bird: ['ことり'],
  ladybug: ['テントウ', 'ムシ'],
  firefly: ['ホタル'],
  dragonfly: ['トンボ'],
  hummingbird: ['ハチドリ'],
};

/** 絵の 1 コマ目。大きさは CSS の --dot（1 点の大きさ）で決まる */
function picture(name: ArtName): HTMLElement {
  const { file, w, h, frames } = table[name];
  const element = document.createElement('i');
  element.className = 'picture';
  element.style.setProperty('--w', String(w));
  element.style.setProperty('--h', String(h));
  element.style.setProperty('--frames', String(frames));
  element.style.backgroundImage = `url("${import.meta.env.BASE_URL}art/${file}")`;
  return element;
}

function buttonOf(label: string, text: string[], image: ArtName, press: () => void) {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  const caption = document.createElement('span');
  caption.append(
    ...text.flatMap((part, i) => (i ? [document.createElement('wbr'), part] : [part])),
  );
  button.append(picture(image), caption);
  button.addEventListener('click', press);
  return button;
}

/** ステージの並び。読む順は 1・2・3 で、見た目は CSS で下から積む */
export function stageList({ save }: Flow, on: (action: Action) => void): HTMLElement {
  const list = document.createElement('div');
  list.className = 'places';
  PLACES.forEach(({ name, scene, boss }, i) => {
    const stage = i + 1;
    const open = stage <= openStages(save);
    const label = open ? name : `${name} まだ いけないよ`;
    const button = buttonOf(label, [open ? name : '？'], boss, () => on({ stage }));
    button.dataset.place = scene;
    button.disabled = !open;
    if (stage <= save.cleared) button.append(picture('star'));
    list.append(button);
  });
  return list;
}

export function friendList({ save, team }: Flow, on: (action: Action) => void): HTMLElement {
  const list = document.createElement('div');
  list.className = 'friends';
  for (const friend of save.friends) {
    const name = NAMES[friend];
    const button = buttonOf(name.join(''), name, `${friend}-front`, () => on({ friend }));
    button.setAttribute('aria-pressed', String(team.includes(friend)));
    list.append(button);
  }
  return list;
}
