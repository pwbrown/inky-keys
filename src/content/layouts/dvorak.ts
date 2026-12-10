import { ansiLayout } from './ansi';

/** US Dvorak: vowels under the left hand, common consonants under the right. */
export const DVORAK = ansiLayout(
  'dvorak',
  [
    { base: '`1234567890[]', shift: '~!@#$%^&*(){}' },
    { base: "',.pyfgcrl/=\\", shift: '"<>PYFGCRL?+|' },
    { base: 'aoeuidhtns-', shift: 'AOEUIDHTNS_' },
    { base: ';qjkxbmwvz', shift: ':QJKXBMWVZ' },
  ],
);
