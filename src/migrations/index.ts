import * as migration_20270101_150016_initial from './20270101_150016_initial';
import * as migration_20270101_152119_two_step from './20270101_152119_two_step';

export const migrations = [
  {
    up: migration_20270101_150016_initial.up,
    down: migration_20270101_150016_initial.down,
    name: '20270101_150016_initial',
  },
  {
    up: migration_20270101_152119_two_step.up,
    down: migration_20270101_152119_two_step.down,
    name: '20270101_152119_two_step'
  },
];
