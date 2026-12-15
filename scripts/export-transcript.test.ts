import { describe, expect, it } from 'vitest';
import { nameLikeHomes, promptKind, redact, renderSession } from './export-transcript';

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

describe('promptKind', () => {
  it('keeps what the developer typed', () => {
    expect(promptKind('check Scrawlers and Splotches for conflicts')).toBe('typed');
    expect(promptKind('give me some more suggestions')).toBe('typed');
  });

  it('groups button clicks and short approvals', () => {
    expect(promptKind('Commit the working tree changes with a sensible message.')).toBe('quick');
    expect(promptKind('Yes, push both')).toBe('quick');
    expect(promptKind('commit, merge and push')).toBe('quick');
    expect(promptKind('I have tweaks', new Set(['i have tweaks']))).toBe('quick');
    expect(promptKind('I have tweaks')).toBe('typed');
  });

  it('leaves out messages the app wrote and folds handed-over tasks', () => {
    expect(promptKind('<side-sessions-event>None…</side-sessions-event>')).toBe('app');
    expect(promptKind('<agent-message from="a1">done</agent-message>')).toBe('app');
    expect(promptKind('[Request interrupted by user]')).toBe('app');
    expect(promptKind('Task (from the session that started this one):\nDo M16')).toBe('brief');
  });
});

describe('renderSession', () => {
  const log = (entries: object[]) => entries.map((e) => JSON.stringify(e));
  const user = (text: string, uuid: string) => ({ type: 'user', uuid, timestamp: '2026-12-01T00:00:00Z', message: { content: text } });
  const claude = (uuid: string, ...content: object[]) => ({ type: 'assistant', uuid, message: { content } });
  const lines = log([
    user('Add a boss that hides its word', 'u1'),
    claude('a1', { type: 'text', text: 'Let me look.' }, { type: 'tool_use', name: 'Bash', input: { command: 'ls' } }),
    claude('a2', { type: 'tool_use', name: 'Edit', input: { file_path: 'src/a.ts' } }, { type: 'text', text: 'Added the boss.' }),
    user('Yes, commit it', 'u2'),
    claude('a3', { type: 'text', text: 'Committed.' }),
    user('Push both', 'u3'),
    claude('a4', { type: 'text', text: 'Pushed.' }),
  ]);

  it('keeps prompts and final answers, counts tools and groups quick replies', () => {
    const { markdown } = renderSession(lines, 'Test');
    expect(markdown).toContain('> Add a boss that hides its word');
    expect(markdown).toContain('*Claude changed 1 file, ran 1 command.*');
    expect(markdown).toContain('Added the boss.');
    expect(markdown).not.toContain('Let me look.');
    expect(markdown).toContain('*Quick replies: “Yes, commit it” → “Push both”*');
    expect(markdown).not.toContain('Committed.');
    expect(markdown).toContain('1 prompt, 2 quick replies');
  });

  it('shows only what a fork added', () => {
    const { markdown } = renderSession(lines, 'Fork', { skip: new Set(['u1', 'a1', 'a2']), parent: 'p.md' });
    expect(markdown).not.toContain('Add a boss');
    expect(markdown).toContain('Forked from [p](p.md)');
  });
});
