import * as migration_20261218_192925_initial from './20261218_192925_initial';

export const migrations = [
  {
    up: migration_20261218_192925_initial.up,
    down: migration_20261218_192925_initial.down,
    name: '20261218_192925_initial'
  },
];
