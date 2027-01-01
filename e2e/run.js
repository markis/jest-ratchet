#!/usr/bin/env node
// End-to-end test: run the built reporter (index.js, from `npm run build`)
// inside a real Jest run and check that it rewrites coverageThreshold.
//
// Uses the repo's own Jest by default. Set JEST_VERSION (e.g. 27, 30) to
// install that Jest into a temp dir first; CI runs every supported major.
'use strict';

const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const reporter = path.join(root, 'index.js');
const example = path.join(root, 'example');

if (!fs.existsSync(reporter)) {
  console.error('index.js is missing: run `npm run build` first');
  process.exit(1);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'jest-ratchet-e2e-'));

function jestBin() {
  const version = process.env.JEST_VERSION;
  if (!version) return path.join(root, 'node_modules', 'jest', 'bin', 'jest.js');
  const dir = path.join(tmp, 'jest');
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'package.json'), '{"private":true}');
  execFileSync('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error', `jest@${version}`], {
    cwd: dir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  return path.join(dir, 'node_modules', 'jest', 'bin', 'jest.js');
}

const low = { branches: 10, functions: 10, lines: 10, statements: 10 };

function jestConfig(reporterOptions) {
  return {
    collectCoverage: true,
    coverageReporters: ['json-summary'],
    coverageThreshold: { global: low },
    reporters: ['default', [reporter, { timeout: 10000, ...reporterOptions }]],
    testRegex: '\\.test\\.js$',
  };
}

// example/index.js: one of two functions tested, no branches.
const cases = [
  {
    name: 'config in package.json, default options',
    configFile: 'package.json',
    write: (options) => ({ name: 'e2e', private: true, jest: jestConfig(options) }),
    read: (json) => json.jest.coverageThreshold.global,
    options: {},
    expected: { branches: 100, functions: 50, lines: 66.66, statements: 66.66 },
  },
  {
    name: '--config file, tolerance 2 and roundDown',
    configFile: 'jestconfig.json',
    args: ['--config', 'jestconfig.json'],
    write: (options) => jestConfig(options),
    read: (json) => json.coverageThreshold.global,
    options: { tolerance: 2, roundDown: true },
    expected: { branches: 98, functions: 48, lines: 65, statements: 65 },
  },
];

const bin = jestBin();
// Jest prefers a Jest installed under cwd, so ask from the install's own dir.
const version = execFileSync(process.execPath, [bin, '--version'], {
  cwd: path.resolve(bin, '..', '..', '..', '..'),
}).toString().trim();
console.log(`jest ${version}, node ${process.version}`);

let failed = 0;
for (const c of cases) {
  const dir = path.join(tmp, c.configFile.replace(/\W/g, '-'));
  fs.mkdirSync(dir);
  for (const f of ['index.js', 'index.test.js']) {
    fs.copyFileSync(path.join(example, f), path.join(dir, f));
  }
  const configPath = path.join(dir, c.configFile);
  // Jest 30 needs a package.json to find the project root even with --config.
  fs.writeFileSync(path.join(dir, 'package.json'), '{"name":"e2e","private":true}\n');
  fs.writeFileSync(configPath, JSON.stringify(c.write(c.options), null, 2) + '\n');

  try {
    execFileSync(process.execPath, [bin, '--ci', ...(c.args || [])], { cwd: dir, stdio: 'pipe' });
    const actual = c.read(JSON.parse(fs.readFileSync(configPath, 'utf8')));
    // Istanbul rounds 2/3 to 66.67 before Jest 26 and truncates to 66.66 after.
    assert.deepStrictEqual(Object.keys(actual).sort(), Object.keys(c.expected).sort());
    for (const k of Object.keys(c.expected)) {
      assert.ok(
        Math.abs(actual[k] - c.expected[k]) < 0.011,
        `${k}: expected ${c.expected[k]}, got ${actual[k]} (${JSON.stringify(actual)})`,
      );
    }
    console.log(`ok   ${c.name}`);
  } catch (e) {
    failed++;
    console.log(`FAIL ${c.name}`);
    console.log(e.stdout ? `${e.stdout}${e.stderr}` : e.message);
  }
}

fs.rmSync(tmp, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
