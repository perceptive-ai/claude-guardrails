import { spawnSync } from 'node:child_process';
import { strict as assert } from 'node:assert';
import { readdirSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const checker = path.join(here, 'check-sacred-rules.mjs');
const fixturesDir = path.join(here, 'fixtures');
const fixturesEnv = { ...process.env, SACRED_FIXTURES: '1' };

const ruleManifest = {
  'relative-import.fail.ts': ['no-relative-imports'],
  'index.fail.ts': ['no-barrel-files'],
  'db-import.fail.ts': ['db-only-in-helpers'],
  'missing-return-type.fail.ts': ['explicit-return-types'],
  'two-functions.fail.ts': ['one-function-per-file'],
  'no-default-export.fail.ts': ['default-export-required'],
  'arrow-no-type.fail.tsx': ['explicit-return-types'],
  'two-awaits.fail.ts': ['one-await-per-try'],
  'const-in-try.fail.ts': ['hoist-try-variables'],
  'method-no-type.fail.ts': ['explicit-return-types'],
};

function collect(dir) {
  return readdirSync(dir, { recursive: true })
    .map((f) => path.join(dir, f))
    .filter((f) => /\.(pass|fail)\.(ts|tsx)$/.test(f));
}

let failures = 0;
for (const fixture of collect(fixturesDir)) {
  const expectFail = /\.fail\.(ts|tsx)$/.test(fixture);
  const res = spawnSync(process.execPath, [checker, fixture], { encoding: 'utf8', env: fixturesEnv });
  try {
    if (expectFail) {
      assert.equal(res.status, 2, `${fixture} should exit 2, got ${res.status}\nstderr: ${res.stderr}`);
      assert.ok(res.stderr.trim().length > 0, `${fixture} should print violations`);
      const basename = path.basename(fixture);
      const expectedRules = ruleManifest[basename];
      assert.ok(expectedRules, `${fixture} has no ruleManifest entry — add one asserting which rule(s) it triggers`);
      for (const rule of expectedRules) {
        assert.ok(res.stderr.includes(`${rule}:`), `${fixture} should trigger rule "${rule}", stderr: ${res.stderr}`);
      }
    } else {
      assert.equal(res.status, 0, `${fixture} should exit 0, got ${res.status}\nstderr: ${res.stderr}`);
    }
    console.log(`ok   ${path.relative(fixturesDir, fixture)}`);
  } catch (error) {
    failures += 1;
    console.error(`FAIL ${path.relative(fixturesDir, fixture)}\n     ${error.message}`);
  }
}

// escape hatches
const anyFail = collect(fixturesDir).find((f) => f.endsWith('.fail.ts'));
const skipped = spawnSync(process.execPath, [checker, anyFail], { encoding: 'utf8', env: { ...fixturesEnv, SACRED_SKIP: '1' } });
assert.equal(skipped.status, 0, 'SACRED_SKIP=1 must bypass the checker');
console.log('ok   SACRED_SKIP escape hatch');

// no-typescript projects: the checker must silently no-op instead of failing
const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'sacred-no-ts-'));
const orphanFile = path.join(tmpDir, 'lib', 'server', 'helpers', 'orphan.ts');
writeFileSync(path.join(tmpDir, 'package.json'), '{}');
mkdirSync(path.dirname(orphanFile), { recursive: true });
writeFileSync(orphanFile, "import x from '../models/db';\nexport default x;\n");
const noTs = spawnSync(process.execPath, [checker, orphanFile], { encoding: 'utf8' });
rmSync(tmpDir, { recursive: true, force: true });
assert.equal(noTs.status, 0, `checker must exit 0 when typescript is not resolvable, got ${noTs.status}\nstderr: ${noTs.stderr}`);
assert.equal(noTs.stderr.trim(), '', 'checker must stay silent when typescript is not resolvable');
console.log('ok   silent no-op without typescript');

if (failures > 0) { console.error(`\n${failures} fixture(s) failed`); process.exit(1); }
console.log('\nall checker tests passed');
