import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

/** The API contract is written by hand, so this fails when an endpoint is added, removed or renamed in one place only. */
it('docs/openapi.yaml lists exactly the endpoints in the code', () => {
  const code = new Set<string>();
  const source = readFileSync('src/server/routes/api.ts', 'utf8');
  for (const [, router, method, path] of source.matchAll(
    /\b([ra])\.(get|post|patch|put|delete)\(\s*'([^']+)'/g,
  )) {
    code.add(`${method} ${router === 'a' ? '/admin' : ''}${path!.replace(/:(\w+)/g, '{$1}')}`);
  }
  const contract = new Set<string>();
  let path = '';
  for (const line of readFileSync('docs/openapi.yaml', 'utf8').split('\n')) {
    path = /^ {2}(\/\S*):\s*$/.exec(line)?.[1] ?? path;
    const method = /^ {4}(get|post|patch|put|delete):\s*$/.exec(line)?.[1];
    if (method) contract.add(`${method} ${path}`);
  }
  expect(code.size).toBeGreaterThan(15);
  expect([...contract].sort()).toEqual([...code].sort());
});
