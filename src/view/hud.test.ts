import { worldOf } from '../rules/testing';
import { addFoe } from '../rules/world';
import { bossPart, gaugeOf } from './hud';

it('次の強さまでのたまり具合。いちばん強ければ満タン', () => {
  expect(gaugeOf(0)).toBe(0);
  expect(gaugeOf(4)).toBe(0.5);
  expect(gaugeOf(8)).toBe(0);
  expect(gaugeOf(14)).toBe(0.5);
  expect(gaugeOf(50)).toBe(1);
  expect(gaugeOf(80)).toBe(1);
});

describe('ボスの体力', () => {
  it('ボスがいなければ出さない', () => {
    const world = worldOf();
    addFoe(world, 'bee', 100, 'down');
    expect(bossPart(world)).toBeNull();
  });

  it('呼ばれた敵は数えない', () => {
    const world = worldOf();
    const boss = addFoe(world, 'big-bat', 120, null);
    addFoe(world, 'bat', 120, 'snake');
    boss.hp = boss.maxHp / 2;
    expect(bossPart(world)).toBe(0.5);
  });

  it('双子は 2 匹で 1 本。1 匹倒すと半分になり、増え直さない', () => {
    const world = worldOf();
    addFoe(world, 'twin-butterfly', 70, null);
    addFoe(world, 'twin-butterfly', 170, null);
    expect(bossPart(world)).toBe(1);
    world.foes.pop();
    expect(bossPart(world)).toBe(0.5);
  });

  it('分かれる中ボスは、これから出る 2 羽の分も入れて 1 本。分かれても増え直さない', () => {
    const world = worldOf();
    const big = addFoe(world, 'big-longtail', 120, null);
    expect(bossPart(world)).toBe(1);
    big.hp = 0;
    expect(bossPart(world)).toBeCloseTo(120 / 270);
    world.foes = [];
    addFoe(world, 'mid-longtail', 70, null);
    addFoe(world, 'mid-longtail', 170, null);
    expect(bossPart(world)).toBeCloseTo(120 / 270);
    world.foes.pop();
    expect(bossPart(world)).toBeCloseTo(60 / 270);
  });
});
