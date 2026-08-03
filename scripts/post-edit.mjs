#!/usr/bin/env node
// PostToolUse hook for Write|Edit: format with project prettier (if any),
// then run the sacred-rules checker. Only rule violations may block (exit 2).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function findPrettier(fromFile) {
  let dir = path.dirname(fromFile);
  const stop = path.parse(dir).root;
  while (dir !== stop && dir !== process.env.HOME) {
    const bin = path.join(dir, 'node_modules', '.bin', 'prettier');
    if (fs.existsSync(bin)) return bin;
    dir = path.dirname(dir);
  }
  return null;
}

function main() {
  let filePath;
  try {
    const payload = JSON.parse(fs.readFileSync(0, 'utf8'));
    filePath = payload.tool_input?.file_path;
  } catch {
    process.exit(0);
  }
  if (!filePath || !fs.existsSync(filePath)) process.exit(0);

  const prettier = findPrettier(filePath);
  if (prettier) {
    try {
      execFileSync(prettier, ['--write', filePath], { stdio: 'ignore', timeout: 15000 });
    } catch {
      // formatting is best-effort — never block on it
    }
  }

  if (/\.(ts|tsx)$/.test(filePath) && !filePath.endsWith('.d.ts')) {
    const checker = path.join(path.dirname(fileURLToPath(import.meta.url)), 'check-sacred-rules.mjs');
    const res = spawnSync(process.execPath, [checker, filePath], { encoding: 'utf8', timeout: 15000 });
    if (res.status === 2) {
      process.stderr.write(res.stderr);
      process.exit(2);
    }
  }
  process.exit(0);
}

main();
