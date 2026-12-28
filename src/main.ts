import 'pixi.js/unsafe-eval';
import { Application } from 'pixi.js';
import { EFFECTS, type EffectId } from './audio/songs';
import { createSound } from './audio/sound';
import { stepSeconds } from './clock';
import { type Action, type Flow, MENUS, next, start } from './flow';
import { createInput } from './input';
import { HEIGHT, WIDTH } from './rules/foes';
import type { GameEvent, World } from './rules/types';
import { createWorld, step } from './rules/world';
import { loadSave, savedText, writeSave } from './save';
import { STAGES } from './stages';
import './style.css';
import { loadArt } from './view/assets';
import { createFinale } from './view/finale';
import { createPainter } from './view/painter';
import { createScreens } from './view/screens';
import { createStageView } from './view/stage-view';

/** 指の案内は、これだけ動かしたら消す */
const GUIDE_MOVE = 20;
/** 読み込みを待つ長さ */
const LOADING_LIMIT_MS = 20_000;

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('#app がありません');
const stage = document.createElement('div');
stage.className = 'stage';
const overlay = document.createElement('div');
overlay.className = 'screens';
stage.append(overlay);
root.append(stage);

const sound = createSound();
const screens = createScreens(overlay, (action) => {
  // 音の準備は、ボタンを押した操作の中でしか始められない
  void sound.unlock();
  act(action);
});
const storage = () => localStorage;
let flow: Flow = start(loadSave(storage));
/** このタブが最後に読んだか書いた記録 */
let known = savedText(storage);
let world: World | null = null;
/** 押すと動くことが分かるまでの残り。0 になったら案内を出さない */
let guideLeft = GUIDE_MOVE;
let act: (action: Action) => void = () => {};

async function boot(home: HTMLElement): Promise<void> {
  const app = new Application();
  const [art] = await Promise.all([
    loadArt(),
    app.init({
      width: WIDTH,
      height: HEIGHT,
      background: 0x8fb08a,
      preference: 'webgl',
      autoStart: false,
      sharedTicker: false,
      antialias: false,
      roundPixels: true,
    }),
  ]);
  stage.prepend(app.canvas);
  const paint = createPainter();
  app.stage.addChild(paint.layer);
  const view = createStageView(paint, art);
  const finale = createFinale(paint, art);
  const input = createInput(home, () => app.canvas.clientWidth / WIDTH || 1);

  act = (action) => {
    const before = flow;
    flow = next(flow, action, world ?? undefined);
    if (flow === before) return;
    if (flow.save !== before.save) {
      writeSave(storage, flow.save);
      known = savedText(storage);
    }
    input.reset();
    if (MENUS.has(flow.screen)) world = null;
    // 再開のときだけは、前の世界の続きから
    if (flow.screen === 'play' && before.screen !== 'pause') {
      world = createWorld(STAGES[flow.stage - 1] ?? STAGES[0], flow.save, flow.team);
      view.clear();
    }
    if (flow.screen === 'ending') finale.reset();
    showScreen();
    playMusic();
  };

  const showScreen = () => {
    screens.show(flow);
    if (flow.screen === 'play') screens.guide(guideLeft > 0);
    // 画面の外の余った所を、背景の色にそろえる
    document.documentElement.dataset.scene =
      world?.stage.scene ?? (flow.screen === 'friends' ? STAGES[flow.stage - 1]?.scene : 'forest');
  };

  /** 今の画面に合う曲を流す。止めている間は、曲もそのまま止める */
  const playMusic = () => {
    if (flow.screen === 'pause') return sound.pause();
    if (MENUS.has(flow.screen) || flow.screen === 'ending') sound.bgm('title');
    else if (flow.screen === 'clear') sound.bgm('clear');
    else if (flow.screen === 'over' || !world || world.beaten !== null) sound.bgm(null);
    else sound.bgm(world.phase === 'boss' ? 'boss' : world.stage.scene);
    sound.resume();
  };

  const listen = (events: GameEvent[]) => {
    for (const { type } of events) if (type in EFFECTS) sound.effect(type as EffectId);
    if (events.some(({ type }) => type === 'boss' || type === 'pop')) playMusic();
  };

  /** 遊びを seconds 秒進める */
  const play = (now: World, seconds: number) => {
    const move = input.take();
    if (guideLeft > 0) {
      guideLeft -= Math.hypot(move.dx, move.dy);
      if (guideLeft <= 0) screens.guide(false);
    }
    const events = step(now, move, seconds);
    view.react(events);
    listen(events);
    if (now.phase === 'lost') act('lost');
    else if (now.phase === 'won') act('won');
  };

  const drawEnding = (seconds: number) => {
    finale.draw(flow, seconds);
    const saying = finale.saying();
    if (saying) screens.say(saying);
    if (finale.done()) act('skip');
  };

  const draw = (seconds: number) => {
    if (flow.screen === 'ending') drawEnding(seconds);
    else if (world) view.draw(world, flow.screen === 'pause' ? 0 : seconds);
    else view.drawMenu(flow, seconds);
  };

  let held = false;
  let last = performance.now();
  const loop = (now: number) => {
    requestAnimationFrame(loop);
    const seconds = stepSeconds(now, last);
    last = now;
    if (held) return;
    if (world && flow.screen === 'play') play(world, seconds);
    draw(seconds);
    app.render();
  };

  /** 別のタブが記録を変えていたら、読み直して題へ戻る。古い記録で上書きしないため */
  const catchUp = () => {
    const text = savedText(storage);
    if (text === known) return;
    known = text;
    flow = start(loadSave(storage));
    world = null;
    input.reset();
    showScreen();
    playMusic();
  };
  window.addEventListener('storage', catchUp);

  // 裏に回ったら止める。戻っても、自分では再開しない
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) act('pause');
    else catchUp();
  });

  if (new URLSearchParams(location.search).has('debug')) {
    Object.assign(window, {
      game: {
        flow: () => flow,
        world: () => world,
        act,
        hold(on: boolean) {
          held = on;
        },
        /** 1/60 秒ずつ進める。each は毎コマの前に世界を受け取り、false を返すと終わる */
        advance(seconds: number, each?: (now: World) => unknown) {
          for (let i = 0; i < Math.round(seconds * 60); i++) {
            if (world && flow.screen === 'play') {
              if (each?.(world) === false) break;
              play(world, 1 / 60);
            }
            draw(1 / 60);
          }
          app.render();
        },
      },
    });
  }

  showScreen();
  requestAnimationFrame(loop);
}

screens.loading();
// 読み込みが返ってこないときも、押せるボタンを出す。後から届けば、そのまま題の画面へ進む
const waiting = setTimeout(() => screens.fail(), LOADING_LIMIT_MS);
boot(root)
  .catch((error) => {
    console.error('始められません', error);
    screens.fail();
  })
  .finally(() => clearTimeout(waiting));
