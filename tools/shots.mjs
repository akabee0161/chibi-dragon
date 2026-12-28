/** 撮影の台本。play(page, shoot, complain) で場面を作って撮る */

const SIZES = { phone: [390, 844], small: [360, 640], wide: [1280, 800] };

/** ボタンを押す */
/** 選ぶ画面は、入れ替わってから 0.3 秒は押せない（src/view/screens.ts の SETTLE_MS） */
const press = async (page, label) => {
  await page.waitForSelector(`button[aria-label="${label}"]`);
  await page.waitForTimeout(350);
  await page.click(`button[aria-label="${label}"]`);
};

/** 題から、ステージを選んで始める */
const begin = async (page, place = 'もり') => {
  await press(page, 'はじめる');
  await press(page, place);
};

/** 進み具合を入れてから開く */
const withSave = (save) => (page) =>
  page.addInitScript((text) => {
    localStorage.setItem('chibi-dragon:save:v1', text);
  }, JSON.stringify(save));
/** まだ記録がないときだけ入れる。読み直しを確かめる台本で使う */
const withSaveOnce = (save) => (page) =>
  page.addInitScript((text) => {
    localStorage['chibi-dragon:save:v1'] ??= text;
  }, JSON.stringify(save));
const TWO = { cleared: 2, fruits: 28, friends: ['bird', 'ladybug'] };
const THREE = { cleared: 3, fruits: 47, friends: ['bird', 'ladybug', 'firefly'] };

/** 当たらずに、phase まで進める */
const skipTo = (page, phase) =>
  page.evaluate((goal) => {
    const { game } = window;
    game.advance(300, (world) => {
      if (world.phase === goal) return false;
      world.dragon.safe = 1;
      const boss = world.foes.find((foe) => !foe.path);
      if (boss) {
        boss.hp = Math.min(boss.hp, 1);
        world.dragon.x = boss.x;
      }
    });
    game.world().dragon.safe = 0;
  }, phase);

const advance = (page, seconds, safe = true) =>
  page.evaluate(
    ([time, keep]) =>
      window.game.advance(time, (world) => {
        if (keep) world.dragon.safe = Math.max(world.dragon.safe, 0.05);
      }),
    [seconds, safe],
  );

async function tour(page, shoot) {
  await advance(page, 0.5);
  await shoot('title');
  await begin(page);
  await advance(page, 1.5);
  await shoot('guide');
  await advance(page, 14.5);
  await shoot('road');
  await page.evaluate(() => {
    const { game } = window;
    const world = game.world();
    world.carry.fruits = 7;
    world.fruits.push({ x: world.dragon.x, y: world.dragon.y });
    game.advance(0.35);
  });
  await shoot('grow');
  await advance(page, 4);
  await page.evaluate(() => {
    const { game } = window;
    game.advance(20, (world) => {
      if (world.carry.friends.length > 0) return false;
      world.dragon.safe = 1;
      if (world.egg) world.dragon.x = world.egg.x;
    });
    game.advance(0.25);
  });
  await shoot('friend');
  await skipTo(page, 'mid');
  await advance(page, 4);
  await shoot('mid');
  await skipTo(page, 'boss');
  await page.evaluate(() => {
    const { game } = window;
    game.world().dragon.x = 60;
    game.advance(20, (world) => {
      if (world.foes[0]?.pose === 'warn') return false;
      world.dragon.safe = 1;
    });
    game.advance(0.5);
  });
  await shoot('warn');
  await press(page, 'とめる');
  await advance(page, 0.1);
  await shoot('pause');
  await press(page, 'つづける');
  await page.evaluate(() => {
    const { game } = window;
    const [boss] = game.world().foes;
    boss.hp = 0.5;
    game.world().fires.push({ x: boss.x, y: boss.y, vx: 0, vy: 0, radius: 3, power: 1 });
    game.advance(0.35);
  });
  await shoot('beaten');
  await advance(page, 4);
  await advance(page, 1);
  await page.waitForTimeout(1100);
  await shoot('clear');
  await press(page, 'もういちど');
  await page.evaluate(() => {
    const { game } = window;
    const world = game.world();
    world.dragon.hearts = 1;
    world.foeShots.push({ ...world.dragon, vx: 0, vy: 0, radius: 5, power: 1 });
    game.advance(0.3);
  });
  await advance(page, 1);
  await page.waitForTimeout(1100);
  await shoot('over');
}

/** 裏に回す・戻すを、ページに知らせる */
const setHidden = (page, hidden) =>
  page.evaluate((on) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => on });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);

/** when が本当になるまで、当たらずに進める。30 秒待ってもならなければ知らせる */
async function until(page, complain, name, when) {
  const reached = await page.evaluate((text) => {
    const test = new Function('world', `return ${text}`);
    let found = false;
    window.game.advance(30, (world) => {
      if (test(world)) {
        found = true;
        return false;
      }
      world.dragon.safe = 1;
    });
    return found;
  }, when);
  if (!reached) complain(`${name}: 「${when}」になりません`);
}

/** 最後のボスを倒して、クリアの画面まで進める */
async function finish(page) {
  await page.evaluate(() => {
    const { game } = window;
    const boss = game.world().foes.find((foe) => !foe.path);
    boss.hp = 0.5;
    game.world().fires.push({ x: boss.x, y: boss.y, vx: 0, vy: 0, radius: 3, power: 1 });
    game.advance(6);
  });
  await page.waitForTimeout(1100);
}

/** たまごを追いかけて、仲間を助ける */
const rescue = (page) =>
  page.evaluate(() => {
    const { game } = window;
    const had = game.world().carry.friends.length;
    game.advance(40, (world) => {
      if (world.carry.friends.length > had) return false;
      world.dragon.safe = 1;
      if (world.egg) world.dragon.x = world.egg.x;
    });
    game.advance(0.6);
  });

/** 撃たせずに、秒数だけ進める。仕掛けをそのまま撮るため */
const watch = (page, seconds) =>
  page.evaluate((time) => {
    window.game.advance(time, (world) => {
      world.fireWait = 1;
      world.friendWaits = [1, 1];
      world.dragon.safe = Math.max(world.dragon.safe, 0.05);
    });
  }, seconds);

async function cloudTour(page, shoot, complain) {
  await begin(page, 'くも');
  await watch(page, 4.6);
  await shoot('butterfly');
  await watch(page, 5.6);
  await shoot('covers');
  await advance(page, 3);
  await shoot('road');
  await rescue(page);
  await shoot('friend');
  await skipTo(page, 'mid');
  await until(page, complain, 'mid', "world.foes.some((foe) => foe.pose === 'warn')");
  await advance(page, 0.45);
  await shoot('mid');
  await skipTo(page, 'back');
  await watch(page, 4);
  await shoot('back');
  await skipTo(page, 'boss');
  await until(page, complain, 'boss', "world.foes[0]?.mode === 'warn'");
  await advance(page, 0.6);
  await shoot('warn');
  await advance(page, 1.8);
  await shoot('feathers');
  const swanIs = (test) =>
    until(page, complain, 'boss', `(({ mode, beat, drift }) => ${test})(world.foes[0])`);
  await page.evaluate(() => {
    window.game.world().foes[0].hp = 200;
  });
  await swanIs("mode === 'aside' && beat < 0.3");
  await shoot('leave');
  await swanIs("mode === 'aside' && beat > 0.8");
  await shoot('peek');
  await swanIs("mode === 'charge' && beat > 0.4");
  await shoot('cross');
  await swanIs("mode === 'aside' && beat > 0.8");
  await swanIs("mode === 'charge' && beat > 0.4");
  await shoot('crossBack');
  await swanIs("mode === 'back' && beat > 0.3");
  await shoot('back2');
  await finish(page);
  await shoot('clear');
  await press(page, 'つぎへ');
  const { screen, stage } = await page.evaluate(() => window.game.flow());
  if (screen !== 'friends' && screen !== 'play') complain(`次へ進みません: ${screen}`);
  if (stage !== 3) complain(`次のステージが ${stage} です`);
}

async function stormTour(page, shoot, complain) {
  await begin(page, 'あらし');
  await watch(page, 3.4);
  await shoot('bats');
  await until(page, complain, 'wind', 'world.wind && world.wind.warn < 0.5');
  await shoot('arrow');
  await until(page, complain, 'blow', 'world.wind && world.wind.warn === 0');
  await watch(page, 1);
  await shoot('wind');
  await rescue(page);
  await shoot('friend');
  await skipTo(page, 'mid');
  await until(page, complain, 'mid', "world.foes.some((foe) => foe.pose === 'warn')");
  await advance(page, 0.5);
  await shoot('mid');
  await watch(page, 2);
  await shoot('called');
  await skipTo(page, 'boss');
  await page.evaluate(() => {
    window.game.world().foes[0].hp = 300;
    window.game.world().dragon.x = 100;
  });
  await until(page, complain, 'boss', 'world.bolts.length > 0');
  await advance(page, 0.5);
  await shoot('warn');
  await advance(page, 0.65);
  await shoot('thunder');
  await finish(page);
  await shoot('clear');
  if (!(await page.$('button[aria-label="つぎへ"]'))) complain('「つぎへ」がありません');
}

/** 仲間を選ぶ画面を通って、ステージを始める */
const beginWith = async (page, place) => {
  await begin(page, place);
  await press(page, 'しゅっぱつ');
};

const screenOf = (page) => page.evaluate(() => window.game.flow().screen);

async function snowTour(page, shoot, complain) {
  await beginWith(page, 'ゆきやま');
  await watch(page, 3.6);
  await shoot('pair');
  await until(page, complain, 'split', "world.foes.some(({ kind }) => kind === 'longtail')");
  await advance(page, 0.35);
  await shoot('split');
  await until(page, complain, 'wall', 'world.walls[0]?.y > 130');
  await shoot('hole');
  await until(
    page,
    complain,
    'crack',
    'world.nextWall === 2 && world.walls.some(({ hp }) => hp <= 12)',
  );
  await shoot('crack');
  await rescue(page);
  await shoot('friend');
  await skipTo(page, 'mid');
  await until(page, complain, 'mid', "world.foes.some((foe) => foe.pose === 'warn')");
  await shoot('mid');
  await page.evaluate(() => {
    window.game.world().foes[0].hp = 1;
    window.game.world().dragon.x = window.game.world().foes[0].x;
  });
  await until(
    page,
    complain,
    'mid2',
    "world.foes.filter(({ kind }) => kind === 'mid-longtail').length === 2",
  );
  await until(page, complain, 'mid2', "world.foes.some((foe) => foe.pose === 'warn')");
  await shoot('mid2');
  await skipTo(page, 'boss');
  await page.evaluate(() => {
    window.game.world().foes[0].hp = 600;
  });
  await until(page, complain, 'gust', 'world.wind?.warn > 0 && world.wind.warn < 0.5');
  await shoot('gust');
  await until(page, complain, 'fan', 'world.foeShots.some(({ feather, y }) => feather && y > 170)');
  await shoot('blizzard');
  const eagleIs = (test) =>
    until(page, complain, 'boss', `(({ mode, beat }) => ${test})(world.foes[0])`);
  await eagleIs("mode === 'dive' && beat > 0.3");
  await shoot('shadow');
  await eagleIs("mode === 'dive' && beat > 0.95");
  await shoot('shadow2');
  await eagleIs("mode === 'dive' && beat > 1.25");
  await shoot('dive');
  await finish(page);
  await shoot('clear');
  await press(page, 'つぎへ');
  const { stage } = await page.evaluate(() => window.game.flow());
  if (stage !== 5) complain(`次のステージが ${stage} です`);
}

async function starTour(page, shoot, complain) {
  await beginWith(page, 'ほしぞら');
  await watch(page, 2.3);
  await shoot('swallow');
  await watch(page, 6);
  await shoot('cross');
  await watch(page, 4.2);
  await shoot('covers');
  await until(page, complain, 'wind', 'world.wind?.warn === 0');
  await watch(page, 1.5);
  await shoot('wind');
  await rescue(page);
  await shoot('friend');
  await skipTo(page, 'mid');
  await until(page, complain, 'mid', "world.foes.some((foe) => foe.pose === 'warn')");
  await shoot('mid');
  await until(page, complain, 'fan', 'world.foeShots.length === 5');
  await advance(page, 0.8);
  await shoot('fan');
  await skipTo(page, 'back');
  await watch(page, 6.5);
  await shoot('wall');
  await skipTo(page, 'boss');
  await page.evaluate(() => {
    window.game.world().foes[0].hp = 600;
    window.game.world().dragon.x = 90;
  });
  await until(
    page,
    complain,
    'stars',
    'world.foeShots.some(({ feather, y }) => feather && y > 200)',
  );
  await shoot('stars');
  await until(page, complain, 'lane', 'world.bolts[0]?.warn < 0.4');
  await shoot('lane');
  await until(page, complain, 'flame', 'world.bolts[0]?.warn === 0 && world.bolts[0].left < 0.7');
  await shoot('flame');
  await until(
    page,
    complain,
    'called',
    "world.foes.filter(({ kind }) => kind === 'swallow').length === 2",
  );
  await advance(page, 0.8);
  await shoot('called');
  await page.evaluate(() => {
    const { game } = window;
    const boss = game.world().foes.find((foe) => !foe.path);
    boss.hp = 0.5;
    game.world().fires.push({ x: boss.x, y: boss.y, vx: 0, vy: 0, radius: 3, power: 1 });
    game.advance(1.1);
  });
  await shoot('beaten');
}

/** 夜の大ドラゴンを倒して、最後の場面に入った所まで進める */
async function toEnding(page) {
  await beginWith(page, 'ほしぞら');
  await skipTo(page, 'boss');
  await page.evaluate(() => {
    const { game } = window;
    const boss = game.world().foes.find((foe) => !foe.path);
    boss.hp = 0.5;
    game.world().fires.push({ x: boss.x, y: boss.y, vx: 0, vy: 0, radius: 3, power: 1 });
    game.advance(5, () => game.flow().screen === 'play');
  });
}

/** 最後の場面。とばす・最後まで見る・途中で読み直す */
async function ending(page, shoot, complain) {
  const wants = async (name, wanted) => {
    const screen = await screenOf(page);
    if (screen !== wanted) complain(`${name}: ${wanted} のはずが ${screen}`);
  };
  await toEnding(page);
  await wants('倒した後', 'ending');
  await advance(page, 1.2);
  await shoot('meet');
  await advance(page, 2);
  await shoot('gather');
  await advance(page, 3.5);
  await shoot('fly');
  await advance(page, 2.5);
  await shoot('fly2');
  await advance(page, 3.5);
  await page.waitForTimeout(500);
  await shoot('face');
  await wants('終わる前', 'ending');
  await advance(page, 3);
  await wants('見終わった後', 'clear');
  await page.waitForTimeout(1100);
  await shoot('clear');
  await press(page, 'おうちへ');
  // 途中で読み直しても、クリアは残る
  await page.evaluate(() => {
    const save = { cleared: 4, fruits: 64, friends: ['bird', 'ladybug', 'firefly', 'dragonfly'] };
    localStorage.setItem('chibi-dragon:save:v1', JSON.stringify(save));
  });
  const reload = async () => {
    await page.goto(page.url());
    await page.waitForFunction(() => window.game, null, { timeout: 15_000 });
    await page.evaluate(() => window.game.hold(true));
  };
  await reload();
  await toEnding(page);
  await wants('もう一度', 'ending');
  await reload();
  const { cleared } = await page.evaluate(() => window.game.flow().save);
  if (cleared !== 5) complain(`途中で閉じると、クリアが ${cleared} になります`);
  // とばす。入ってから 1 秒は効かない
  await toEnding(page);
  await page.click('button[aria-label="とばす"]');
  await wants('すぐ押したとき', 'ending');
  await page.waitForTimeout(1000);
  await page.click('button[aria-label="とばす"]');
  await wants('とばした後', 'clear');
}

/** 選ぶ画面。ボタンが画面からはみ出さず、44 以上ある */
async function picks(page, shoot, complain) {
  const check = async (name) => {
    const bad = await page.evaluate(() =>
      [...document.querySelectorAll('button')]
        .filter((button) => {
          const { left, top, right, bottom, width, height } = button.getBoundingClientRect();
          const out = left < 0 || top < 0 || right > innerWidth || bottom > innerHeight;
          return out || width < 44 || height < 44;
        })
        .map((button) => button.getAttribute('aria-label')),
    );
    if (bad.length > 0) complain(`${name}: はみ出すか小さいボタン ${bad}`);
    await shoot(name);
  };
  await advance(page, 0.5);
  await check('title');
  await press(page, 'はじめから');
  await check('erase');
  await press(page, 'やめる');
  await press(page, 'はじめる');
  await advance(page, 0.1);
  await check('stages');
  await press(page, 'あらし');
  await press(page, 'トンボ');
  await press(page, 'ハチドリ');
  await advance(page, 0.1);
  await check('friends');
  await press(page, 'しゅっぱつ');
  await advance(page, 0.5);
  const team = await page.evaluate(() => window.game.world().team.join());
  if (team !== 'dragonfly,hummingbird') complain(`選んだ組と違います: ${team}`);
}
const FOUR = { cleared: 4, fruits: 64, friends: ['bird', 'ladybug', 'firefly', 'dragonfly'] };
const ALL = {
  cleared: 5,
  fruits: 82,
  friends: ['bird', 'ladybug', 'firefly', 'dragonfly', 'hummingbird'],
};

const tours = Object.fromEntries(
  Object.entries(SIZES).map(([name, [width, height]]) => [name, { width, height, play: tour }]),
);

export const SCRIPTS = {
  ...tours,
  cloud: { before: withSave({ cleared: 1, fruits: 13, friends: ['bird'] }), play: cloudTour },
  storm: { before: withSave(TWO), play: stormTour },
  ending: { before: withSaveOnce(ALL), play: ending },
  snow: { before: withSave(THREE), play: snowTour },
  star: { before: withSave(FOUR), play: starTour },
  picks: { before: withSave(ALL), play: picks },
  picksSmall: { width: 360, height: 640, before: withSave(ALL), play: picks },
  /** 横に向けたスマホ */
  picksLow: { width: 568, height: 320, before: withSave(ALL), play: picks },
  /** 初めての子には、まだ行けない所が見える */
  locked: {
    async play(page, shoot) {
      await press(page, 'はじめる');
      await advance(page, 0.1);
      await shoot();
    },
  },
  /** 遊んで裏に回し、読み直しても、木の実と仲間が残る。「はじめから」で消える */
  keep: {
    async play(page, _shoot, complain) {
      const save = () => page.evaluate(() => window.game.flow().save);
      const reload = async () => {
        await page.reload();
        await page.waitForFunction(() => window.game, null, { timeout: 15_000 });
        await page.evaluate(() => window.game.hold(true));
      };
      await begin(page);
      await page.evaluate(() => {
        const world = window.game.world();
        world.carry.fruits = 9;
        world.carry.friends.push('bird');
        world.team.push('bird');
        window.game.advance(0.5);
      });
      await setHidden(page, true);
      await reload();
      const kept = await save();
      if (kept.fruits !== 9 || kept.friends.join() !== 'bird') {
        complain(`残っていません: ${JSON.stringify(kept)}`);
      }
      await press(page, 'はじめから');
      await press(page, 'けす');
      await reload();
      const erased = await save();
      if (erased.fruits !== 0 || erased.friends.length > 0) {
        complain(`消えていません: ${JSON.stringify(erased)}`);
      }
      console.log('keep: 確かめました');
    },
  },
  /** 別のタブが記録を変えたら、古い記録で上書きせず、読み直して題へ戻る */
  tabs: {
    before: withSaveOnce({ cleared: 1, fruits: 13, friends: ['bird'] }),
    async play(page, _shoot, complain) {
      const change = (save) =>
        page.evaluate((text) => {
          localStorage.setItem('chibi-dragon:save:v1', text);
        }, JSON.stringify(save));
      const check = async (name, cleared) => {
        const { screen, save } = await page.evaluate(() => window.game.flow());
        const stored = await page.evaluate(() =>
          JSON.parse(localStorage.getItem('chibi-dragon:save:v1')),
        );
        if (screen !== 'title') complain(`${name}: 題に戻りません: ${screen}`);
        if (save.cleared !== cleared || stored.cleared !== cleared) {
          complain(`${name}: 記録が違います: ${save.cleared}・${stored.cleared}`);
        }
      };
      await begin(page);
      await setHidden(page, true);
      await setHidden(page, false);
      const own = await page.evaluate(() => window.game.flow().screen);
      if (own !== 'pause') complain(`自分で残した記録なのに、止まった画面から動きました: ${own}`);
      await setHidden(page, true);
      await change({ cleared: 3, fruits: 47, friends: ['bird', 'ladybug', 'firefly'] });
      await setHidden(page, false);
      await check('戻ったとき', 3);
      await change({ cleared: 0, fruits: 0, friends: [] });
      await page.evaluate(() => window.dispatchEvent(new StorageEvent('storage')));
      await check('消されたとき', 0);
      console.log('tabs: 確かめました');
    },
  },
  /** 保存を禁止したブラウザでも、遊べる */
  denied: {
    before: (page) =>
      page.addInitScript(() => {
        Object.defineProperty(window, 'localStorage', {
          get() {
            throw new DOMException('denied', 'SecurityError');
          },
        });
      }),
    async play(page, _shoot, complain) {
      await begin(page);
      await advance(page, 1);
      await press(page, 'とめる');
      const screen = await page.evaluate(() => window.game.flow().screen);
      if (screen !== 'pause') complain(`遊べません: ${screen}`);
      console.log('denied: 確かめました');
    },
  },
  /** 裏に回って戻っても、止まったまま。前の指も忘れている */
  hidden: {
    live: true,
    async play(page, shoot, complain) {
      await begin(page);
      await page.waitForTimeout(500);
      await page.mouse.move(195, 600);
      await page.mouse.down();
      await page.mouse.move(150, 600, { steps: 3 });
      await page.waitForTimeout(100);
      const read = () =>
        page.evaluate(() => {
          const { clock, dragon } = window.game.world();
          return { screen: window.game.flow().screen, clock, x: dragon.x };
        });
      const playing = await read();
      if (playing.x >= 119) complain(`指で動いていません: ${JSON.stringify(playing)}`);
      await setHidden(page, true);
      const before = await read();
      await page.waitForTimeout(5000);
      await setHidden(page, false);
      await page.waitForTimeout(500);
      const after = await read();
      if (after.screen !== 'pause') complain(`止まっていません: ${after.screen}`);
      if (after.clock !== before.clock) complain(`時計が進みました: ${after.clock - before.clock}`);
      await shoot();
      await page.evaluate(() => window.game.act('resume'));
      await page.mouse.move(300, 600, { steps: 3 });
      await page.waitForTimeout(200);
      const resumed = await read();
      if (resumed.x !== before.x) complain(`前の指で動きました: ${resumed.x - before.x}`);
      if (resumed.clock <= after.clock) complain('再開しても進みません');
    },
  },
  /** 音が鳴り、止めると止まり、再開すると続く */
  sound: {
    live: true,
    before: (page) =>
      page.addInitScript(() => {
        const Real = window.AudioContext;
        window.AudioContext = class extends Real {
          constructor(...args) {
            super(...args);
            window.heard = this;
          }
        };
      }),
    async play(page, _shoot, complain) {
      const state = () => page.evaluate(() => window.heard?.state);
      if (await state()) complain('ボタンを押す前に、音の準備をしました');
      await begin(page);
      await page.waitForFunction(() => window.heard?.state === 'running', null, { timeout: 5000 });
      await page.waitForTimeout(1000);
      await press(page, 'とめる');
      await page.waitForTimeout(500);
      if ((await state()) !== 'suspended') complain(`止めても音が ${await state()}`);
      await press(page, 'つづける');
      await page.waitForTimeout(500);
      if ((await state()) !== 'running') complain(`再開しても音が ${await state()}`);
      console.log('sound: 確かめました');
    },
  },
  /** 音を使えないブラウザでも、無音で遊べる */
  silent: {
    live: true,
    before: (page) =>
      page.addInitScript(() => {
        window.AudioContext = undefined;
      }),
    async play(page) {
      await begin(page);
      await page.waitForFunction(() => window.game.world()?.clock > 1, null, { timeout: 15_000 });
      console.log('silent: 確かめました');
    },
  },
  /** やられた・クリアの直後は、まだ見えないボタンを押せない。出てきたら押せる */
  early: {
    async play(page, _shoot, complain) {
      await begin(page);
      const touched = () =>
        page.evaluate(() => {
          const { x, y, width, height } = document
            .querySelector('.buttons button')
            .getBoundingClientRect();
          return (
            document.elementFromPoint(x + width / 2, y + height / 2)?.closest('button') !== null
          );
        });
      for (const phase of ['lost', 'won']) {
        await page.evaluate((goal) => {
          const { game } = window;
          const world = game.world();
          world.dragon.hearts = 1;
          if (goal === 'lost')
            world.foeShots.push({ ...world.dragon, vx: 0, vy: 0, radius: 5, power: 1 });
          else world.beaten = 3;
          game.advance(1);
        }, phase);
        const screen = await page.evaluate(() => window.game.flow().screen);
        if (screen === 'play') complain(`${phase} になりません`);
        if (await touched()) complain(`${screen}: 見えないボタンを押せます`);
        // 押せるようになるまで待つ。押せないままなら、時間切れで失敗する
        await press(page, 'もういちど');
      }
      console.log('early: 確かめました');
    },
  },
  /** 指を置いたまま、別の指で止める */
  second: {
    live: true,
    async play(page, _shoot, complain) {
      await begin(page);
      const { x, y, width } = await page.locator('button[aria-label="とめる"]').boundingBox();
      const cdp = await page.context().newCDPSession(page);
      const touch = (type, touchPoints) =>
        cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
      const first = { x: 195, y: 600, id: 1 };
      await touch('touchStart', [first]);
      await touch('touchStart', [first, { x: x + width / 2, y: y + width / 2, id: 2 }]);
      await touch('touchEnd', [first]);
      await page.waitForTimeout(200);
      const screen = await page.evaluate(() => window.game.flow().screen);
      if (screen !== 'pause') complain(`2 本目の指で止まりません: ${screen}`);
      console.log('second: 確かめました');
    },
  },
  /** 絵が返ってこないとき。待っていることを見せ、長ければ「もういちど」を出す */
  stuck: {
    broken: true,
    before: async (page) => {
      await page.clock.install();
      await page.route('**/art/bee.png', () => {});
    },
    async play(page, shoot, complain) {
      await page.waitForFunction(
        () => document.querySelector('.screens')?.textContent.includes('よみこみちゅう'),
        null,
        { timeout: 5000, polling: 100 },
      );
      await page.clock.runFor(21_000);
      const text = await page.textContent('.screens');
      if (!text.includes('よみこめませんでした')) complain(`知らせが出ません: ${text}`);
      await shoot();
    },
  },
  /** 絵を読み込めないとき */
  broken: {
    broken: true,
    before: (page) => page.route('**/art/bee.png', (route) => route.abort()),
    async play(page, shoot, complain) {
      await page.waitForSelector('button[aria-label="もういちど"]');
      const text = await page.textContent('.screens');
      if (!text.includes('よみこめませんでした')) complain(`知らせが出ません: ${text}`);
      await shoot();
    },
  },
};
