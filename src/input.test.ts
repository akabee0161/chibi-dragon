// @vitest-environment jsdom
import { createInput } from './input';

function setUp(scale = 2) {
  const target = document.createElement('div');
  const now = { scale };
  const input = createInput(target, () => now.scale);
  const send = (type: string, pointerId: number, clientX: number, clientY = 0) =>
    target.dispatchEvent(
      Object.assign(new MouseEvent(type, { clientX, clientY, button: 0 }), { pointerId }),
    );
  return { input, send, now };
}
const NONE = { dx: 0, dy: 0 };

it('押しただけでは動かず、指が動いた分だけを 1 回返す', () => {
  const { input, send } = setUp();
  send('pointerdown', 1, 100, 100);
  expect(input.take()).toEqual(NONE);
  send('pointermove', 1, 132, 90);
  expect(input.take()).toEqual({ dx: 16, dy: -5 });
  expect(input.take()).toEqual(NONE);
});

it('押さずに動かしても、何も起きない', () => {
  const { input, send } = setUp();
  send('pointermove', 1, 132);
  expect(input.take()).toEqual(NONE);
});

it('2 本目の指は、1 本目を離した後も無視する', () => {
  const { input, send } = setUp();
  send('pointerdown', 1, 100);
  send('pointerdown', 2, 300);
  send('pointermove', 2, 340);
  expect(input.take()).toEqual(NONE);
  send('pointerup', 1, 100);
  send('pointermove', 2, 380);
  expect(input.take()).toEqual(NONE);
  send('pointerup', 2, 380);
  send('pointerdown', 2, 100);
  send('pointermove', 2, 102);
  expect(input.take()).toEqual({ dx: 1, dy: 0 });
});

it('押したまま画面の大きさが変わっても、飛ばない', () => {
  const { input, send, now } = setUp();
  send('pointerdown', 1, 100);
  send('pointermove', 1, 120);
  input.take();
  now.scale = 4;
  expect(input.take()).toEqual(NONE);
  send('pointermove', 1, 140);
  expect(input.take()).toEqual({ dx: 5, dy: 0 });
});

it.each(['reset', 'pointercancel', 'lostpointercapture'])(
  '%s の後は、押し直すまで動かない',
  (how) => {
    const { input, send } = setUp();
    send('pointerdown', 1, 100);
    send('pointermove', 1, 120);
    if (how === 'reset') input.reset();
    else send(how, 1, 120);
    if (how === 'reset') expect(input.take()).toEqual(NONE);
    input.take();
    send('pointermove', 1, 160);
    expect(input.take()).toEqual(NONE);
    send('pointerdown', 1, 160);
    send('pointermove', 1, 164);
    expect(input.take()).toEqual({ dx: 2, dy: 0 });
  },
);

it('dispose の後は、指を見ない', () => {
  const { input, send } = setUp();
  input.dispose();
  send('pointerdown', 1, 100);
  send('pointermove', 1, 120);
  expect(input.take()).toEqual(NONE);
});

it('ボタンを押した指は取らない。取ると、ボタンが押せなくなる', () => {
  const target = document.createElement('div');
  const button = document.createElement('button');
  target.append(button);
  const input = createInput(target, () => 1);
  const send = (from: Element, type: string, clientX: number) =>
    from.dispatchEvent(
      Object.assign(new MouseEvent(type, { clientX, bubbles: true }), { pointerId: 1 }),
    );
  send(button, 'pointerdown', 0);
  send(button, 'pointermove', 50);
  expect(input.take()).toEqual(NONE);
});
