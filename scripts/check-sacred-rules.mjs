#!/usr/bin/env node
// Sacred-rules checker. Usage: node check-sacred-rules.mjs <abs-file-path>
// Exit 0 = clean or skipped. Exit 2 = violations (one per line on stderr).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

function loadTypescript(forFile) {
  return createRequire(forFile)('typescript');
}

function runChecks(ts, sf, filePath) {
  const violations = [];
  const posix = filePath.split(path.sep).join('/');
  const isTest = /\.(test|spec)\.[^/]*(ts|tsx)$/.test(posix);
  const inLibOrWorkers = /\/(lib|workers)\//.test(posix);
  const isHelperOrMiddleware = /\/lib\/[^]*?\/(helpers|middleware)\//.test(posix);
  const isDbSingleton = /\/lib\/server\/models\/db\.ts$/.test(posix);
  const isDbAllowed = /\/lib\/server\/helpers\//.test(posix) || isDbSingleton;
  const isBarrelCandidate =
    path.basename(posix) === 'index.ts' ||
    (process.env.SACRED_FIXTURES === '1' && path.basename(posix) === 'index.fail.ts');

  const add = (node, rule, message) => {
    const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    violations.push(`${filePath}:${line + 1} ${rule}: ${message}`);
  };

  const visit = (node) => {
    const isImportish = (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier);
    if (isImportish) {
      const spec = node.moduleSpecifier.text;
      if (spec.startsWith('..')) {
        add(node, 'no-relative-imports', `import "${spec}" — use the @/ path alias instead`);
      }
      if (!isDbAllowed && /(^|\/)models\/db$/.test(spec)) {
        add(node, 'db-only-in-helpers', 'only files in lib/server/helpers/ may import the db singleton — call a helper instead');
      }
      if (isBarrelCandidate && ts.isExportDeclaration(node)) {
        add(node, 'no-barrel-files', 'index.ts must not re-export from other files — import directly from the source');
      }
    }
    if (ts.isFunctionDeclaration(node) && node.body && !node.type) {
      add(node, 'explicit-return-types', `function "${node.name?.text ?? 'default'}" needs an explicit return type`);
    }
    if ((ts.isArrowFunction(node) || ts.isFunctionExpression(node)) && !node.type) {
      const parent = node.parent;
      const isDirectlyBound =
        (ts.isVariableDeclaration(parent) && !parent.type) ||
        ts.isExportAssignment(parent) ||
        (ts.isPropertyDeclaration(parent) && !parent.type);
      if (isDirectlyBound) {
        add(node, 'explicit-return-types', 'named function values need an explicit return type (callbacks passed as arguments are exempt)');
      }
    }
    if (ts.isMethodDeclaration(node) && node.body && !node.type) {
      add(node, 'explicit-return-types', 'methods need an explicit return type');
    }
    if (ts.isTryStatement(node)) {
      // one-await-per-try
      let awaitCount = 0;
      const countAwaits = (n) => {
        if (ts.isFunctionLike(n) || ts.isTryStatement(n)) return; // separate scopes / own check
        if (n.kind === ts.SyntaxKind.AwaitExpression) awaitCount += 1;
        ts.forEachChild(n, countAwaits);
      };
      node.tryBlock.statements.forEach((s) => countAwaits(s));
      if (awaitCount > 1) {
        add(node, 'one-await-per-try', `${awaitCount} awaits in one try block — every awaited call gets its own try/catch`);
      }

      // hoist-try-variables
      const declared = new Map();
      for (const stmt of node.tryBlock.statements) {
        if (ts.isVariableStatement(stmt)) {
          for (const d of stmt.declarationList.declarations) {
            if (ts.isIdentifier(d.name)) declared.set(d.name.text, d);
          }
        }
      }
      const enclosing = node.parent;
      if (declared.size > 0 && enclosing && ts.isBlock(enclosing)) {
        const after = enclosing.statements.filter((s) => s.getStart(sf) > node.getEnd());
        const readAfter = new Set();
        const findReads = (n) => {
          if (ts.isIdentifier(n) && declared.has(n.text)) {
            const p = n.parent;
            const isPropertyAccessName = p && ts.isPropertyAccessExpression(p) && p.name === n;
            const isObjectLiteralKey = p && ts.isPropertyAssignment(p) && p.name === n;
            const isQualifiedNameRight = p && ts.isQualifiedName(p) && p.right === n;
            const isDeclarationName =
              p &&
              'name' in p &&
              p.name === n &&
              (ts.isVariableDeclaration(p) ||
                ts.isParameter(p) ||
                ts.isBindingElement(p) ||
                ts.isFunctionDeclaration(p) ||
                ts.isFunctionExpression(p) ||
                ts.isClassDeclaration(p) ||
                ts.isMethodDeclaration(p) ||
                ts.isPropertyDeclaration(p) ||
                ts.isPropertySignature(p) ||
                ts.isEnumMember(p) ||
                ts.isInterfaceDeclaration(p) ||
                ts.isTypeAliasDeclaration(p) ||
                ts.isModuleDeclaration(p));
            if (!isPropertyAccessName && !isObjectLiteralKey && !isQualifiedNameRight && !isDeclarationName) {
              readAfter.add(n.text);
            }
          }
          ts.forEachChild(n, findReads);
        };
        after.forEach(findReads);
        for (const name of readAfter) {
          add(declared.get(name), 'hoist-try-variables', `"${name}" is declared inside try but read after the block — declare it with let above the try`);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  ts.forEachChild(sf, visit);

  // one-function-per-file (lib/ and workers/, non-test)
  let topLevelFunctions = [];
  for (const stmt of sf.statements) {
    if (ts.isFunctionDeclaration(stmt)) topLevelFunctions.push(stmt);
    else if (ts.isVariableStatement(stmt)) {
      for (const d of stmt.declarationList.declarations) {
        if (d.initializer && (ts.isArrowFunction(d.initializer) || ts.isFunctionExpression(d.initializer))) topLevelFunctions.push(stmt);
      }
    } else if (ts.isExportAssignment(stmt) && (ts.isArrowFunction(stmt.expression) || ts.isFunctionExpression(stmt.expression))) {
      topLevelFunctions.push(stmt);
    }
  }
  if (inLibOrWorkers && !isTest && topLevelFunctions.length > 1) {
    add(topLevelFunctions[1], 'one-function-per-file', `${topLevelFunctions.length} top-level functions — files in lib/ and workers/ hold exactly one`);
  }

  // default-export-required (lib helpers/middleware, non-test)
  if (isHelperOrMiddleware && !isTest && path.basename(posix) !== 'types.ts') {
    const hasDefault = sf.statements.some((stmt) =>
      (ts.isExportAssignment(stmt) && !stmt.isExportEquals) ||
      ((ts.isFunctionDeclaration(stmt) || ts.isClassDeclaration(stmt)) &&
        (stmt.modifiers ?? []).some((m) => m.kind === ts.SyntaxKind.DefaultKeyword)) ||
      (ts.isExportDeclaration(stmt) && stmt.exportClause && ts.isNamedExports(stmt.exportClause) &&
        stmt.exportClause.elements.some((el) => el.name.text === 'default')));
    if (!hasDefault) add(sf.statements[0] ?? sf, 'default-export-required', 'helpers and middleware use a default export');
  }

  return violations;
}

function main() {
  const filePath = process.argv[2];
  if (!filePath || process.env.SACRED_SKIP === '1') process.exit(0);
  const posixPath = filePath.split(path.sep).join('/');
  if (posixPath.includes('/scripts/fixtures/') && process.env.SACRED_FIXTURES !== '1') process.exit(0);
  if (!/\.(ts|tsx)$/.test(filePath) || filePath.endsWith('.d.ts')) process.exit(0);

  let text;
  try {
    text = fs.readFileSync(filePath, 'utf8');
  } catch {
    process.exit(0);
  }
  if (text.split('\n', 1)[0].includes('sacred-ignore')) process.exit(0);

  let ts;
  try {
    ts = loadTypescript(filePath);
  } catch {
    process.exit(0);
  }

  const kind = filePath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, true, kind);
  const violations = runChecks(ts, sf, filePath);

  if (violations.length > 0) {
    process.stderr.write(violations.join('\n') + '\n');
    process.exit(2);
  }
  process.exit(0);
}

main();
