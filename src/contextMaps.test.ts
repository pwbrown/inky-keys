import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// The folder CLAUDE.md files are short maps of the code for AI assistants
// (see docs/ARCHITECTURE.md). These checks keep them from going stale: every
// source file must be listed in its folder's map, and every file a map names
// must exist.

const root = fileURLToPath(new URL('..', import.meta.url));
const MAPPED = ['src/core', 'src/render', 'src/ui', 'src/content', 'src/storage', 'src/net'];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return name.endsWith('.ts') && !name.endsWith('.test.ts') ? [path] : [];
  });
}

/** Backticked file names a map mentions, like `world.ts` or `src/main.ts`. */
function namedFiles(text: string): string[] {
  return [...text.matchAll(/`([\w./-]+\.(?:ts|css|json|md))`/g)].map((m) => m[1] ?? '');
}

describe('folder context maps (CLAUDE.md)', () => {
  for (const folder of MAPPED) {
    const dir = join(root, folder);
    const map = readFileSync(join(dir, 'CLAUDE.md'), 'utf8');

    it(`${folder}/CLAUDE.md lists every source file`, () => {
      const missing = sourceFiles(dir)
        .map((path) => relative(dir, path))
        .filter((rel) => !map.includes(`\`${rel}\``));
      expect(missing, `add a line for these to ${folder}/CLAUDE.md`).toEqual([]);
    });

    it(`${folder}/CLAUDE.md names only files that exist`, () => {
      const gone = namedFiles(map).filter((p) => !existsSync(join(dir, p)) && !existsSync(join(root, p)));
      expect(gone, `remove or fix these in ${folder}/CLAUDE.md`).toEqual([]);
    });
  }

  it('docs/ARCHITECTURE.md names only files that exist', () => {
    const doc = readFileSync(join(root, 'docs/ARCHITECTURE.md'), 'utf8');
    expect(namedFiles(doc).filter((p) => !existsSync(join(root, p)))).toEqual([]);
  });
});
