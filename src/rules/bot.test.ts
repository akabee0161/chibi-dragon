import { FOREST } from '../stages/forest';
import { playBot, seeded } from './bot';

it('同じ乱数なら同じ結果になり、時間が来れば必ず終わる', () => {
  const play = () => playBot(FOREST, { fruits: 0, friends: [] }, seeded(1));
  const result = play();
  expect(play()).toEqual(result);
  expect(result.roadSeconds).toBeGreaterThan(60);
  expect(result.roadSeconds + result.bossSeconds).toBeLessThan(300);
});
