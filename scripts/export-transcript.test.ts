import { describe, expect, it } from 'vitest';
import { nameLikeHomes, redact } from './export-transcript';

describe('redact', () => {
  it('removes any home folder, not only the current one', () => {
    expect(redact('cd /Users/someone-else/projects && ls /Users/me')).toBe(
      'cd /Users/[removed]/projects && ls /Users/[removed]',
    );
  });

  it('keeps patterns and shared folders that only mention /Users/', () => {
    const text = "grep -oE '/Users/[A-Za-z0-9._-]+' f; ls /Users/Shared; s#/Users/[removed]#x#";
    expect(redact(text)).toBe(text);
  });

  it('removes upper-case (device or tracking) UUIDs but keeps session ids', () => {
    expect(redact('id=0A1B2C3D-4E5F-6071-8293-A4B5C6D7E8F9 session 0a1b2c3d-4e5f-6071-8293-a4b5c6d7e8f9')).toBe(
      'id=[id] session 0a1b2c3d-4e5f-6071-8293-a4b5c6d7e8f9',
    );
  });
});

describe('nameLikeHomes', () => {
  it('ignores home folders that look nothing like the developer', () => {
    expect(nameLikeHomes(['ls /Users/Shared /Users/me /Users/qzxv'])).toEqual([]);
  });
});
