import { ansiLayout } from './ansi';

export { findKey } from './ansi';

/** US QWERTY, the first layout (REQUIREMENTS §5). */
export const US_QWERTY = ansiLayout(
  'us-qwerty',
  [
    { base: '`1234567890-=', shift: '~!@#$%^&*()_+' },
    { base: 'qwertyuiop[]\\', shift: 'QWERTYUIOP{}|' },
    { base: "asdfghjkl;'", shift: 'ASDFGHJKL:"' },
    { base: 'zxcvbnm,./', shift: 'ZXCVBNM<>?' },
  ],
);
