/** 撮影の台本。play(page, shoot, complain) で場面を作って撮る */

const SIZES = { phone: [390, 844], small: [360, 640], wide: [1280, 800] };

/** ボタンを押す */
const press = (page, label) => page.click(`button[aria-label="${label}"]`);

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
  await press(page, 'はじめる');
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

const tours = Object.fromEntries(
  Object.entries(SIZES).map(([name, [width, height]]) => [name, { width, height, play: tour }]),
);

export const SCRIPTS = {
  ...tours,
  /** 裏に回って戻っても、止まったまま。前の指も忘れている */
  hidden: {
    live: true,
    async play(page, shoot, complain) {
      await press(page, 'はじめる');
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
      await press(page, 'はじめる');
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
      await press(page, 'はじめる');
      await page.waitForFunction(() => window.game.world()?.clock > 1, null, { timeout: 15_000 });
      console.log('silent: 確かめました');
    },
  },
  /** やられた・クリアの直後は、まだ見えないボタンを押せない。出てきたら押せる */
  early: {
    async play(page, _shoot, complain) {
      await press(page, 'はじめる');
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
      await press(page, 'はじめる');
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
