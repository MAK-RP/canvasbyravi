import * as migration_20270101_150016_initial from './20270101_150016_initial';

export const migrations = [
  {
    up: migration_20270101_150016_initial.up,
    down: migration_20270101_150016_initial.down,
    name: '20270101_150016_initial'
  },
];
