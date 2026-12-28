import { stepSeconds } from './clock';

it('裏に回っていた長い時間を、まとめて進めない', () => {
  expect(stepSeconds(5000, 0)).toBe(0.05);
  expect(stepSeconds(16, 0)).toBeCloseTo(0.016);
  expect(stepSeconds(0, 10)).toBe(0);
});
