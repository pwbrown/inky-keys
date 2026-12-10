import { ansiLayout } from './ansi';

/** Colemak: QWERTY with the most common letters moved onto the home row. */
export const COLEMAK = ansiLayout(
  'colemak',
  [
    { base: '`1234567890-=', shift: '~!@#$%^&*()_+' },
    { base: 'qwfpgjluy;[]\\', shift: 'QWFPGJLUY:{}|' },
    { base: "arstdhneio'", shift: 'ARSTDHNEIO"' },
    { base: 'zxcvbkm,./', shift: 'ZXCVBKM<>?' },
  ],
);
