import { gaugeOf } from './hud';

it('次の強さまでのたまり具合。いちばん強ければ満タン', () => {
  expect(gaugeOf(0)).toBe(0);
  expect(gaugeOf(4)).toBe(0.5);
  expect(gaugeOf(8)).toBe(0);
  expect(gaugeOf(14)).toBe(0.5);
  expect(gaugeOf(50)).toBe(1);
  expect(gaugeOf(80)).toBe(1);
});
