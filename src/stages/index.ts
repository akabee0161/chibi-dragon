import type { Stage } from '../rules/types';
import { CLOUD } from './cloud';
import { FOREST } from './forest';
import { STORM } from './storm';

export const STAGES: readonly [Stage, Stage, Stage] = [FOREST, CLOUD, STORM];
