import type { Stage } from '../rules/types';
import { CLOUD } from './cloud';
import { FOREST } from './forest';
import { SNOW } from './snow';
import { STAR } from './star';
import { STORM } from './storm';

export const STAGES: readonly [Stage, Stage, Stage, Stage, Stage] = [
  FOREST,
  CLOUD,
  STORM,
  SNOW,
  STAR,
];
