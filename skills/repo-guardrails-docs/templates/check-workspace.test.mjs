import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';

const execFileAsync = promisify(execFile);
const SCRIPT = fileURLToPath(new URL('./check-workspace.mjs', import.meta.url));
const REPO_ROOT = fileURLToPath(new URL('..', import.meta.url));

async function runCli(args) {
  try {
    const {stdout, stderr} = await execFileAsync(process.execPath, [SCRIPT, ...args]);
    return {code: 0, stdout, stderr};
  } catch (err) {
    return {code: err.code ?? 1, stdout: err.stdout ?? '', stderr: err.stderr ?? ''};
  }
}

test('current workspace passes check-workspace gate', async () => {
  const res = await runCli(['--root', REPO_ROOT]);
  assert.equal(res.code, 0, res.stderr);
  assert.match(res.stdout, /Workspace check passed/);
});

test('negative control: broken relative link exits 1', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ws-check-link-'));
  try {
    await writeFile(join(dir, 'README.md'), 'See [missing](missing-file.md)\n');
    const res = await runCli(['--root', dir]);
    assert.equal(res.code, 1);
    assert.match(res.stderr, /broken relative link missing-file\.md/);
  } finally {
    await rm(dir, {recursive: true, force: true});
  }
});

test('negative control: link escaping workspace root exits 1', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ws-check-escape-'));
  try {
    await writeFile(join(dir, 'README.md'), 'See [escape](../../../etc/hosts)\n');
    const res = await runCli(['--root', dir]);
    assert.equal(res.code, 1);
    assert.match(res.stderr, /link escapes workspace root/);
  } finally {
    await rm(dir, {recursive: true, force: true});
  }
});

test('negative control: defensive rule missing required section exits 1', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ws-check-rule-'));
  try {
    const dpDir = join(dir, 'docs/development/defensive-patterns');
    await mkdir(dpDir, {recursive: true});
    await writeFile(join(dpDir, 'README.md'), '| `R1` | test |\n');
    await writeFile(
      join(dpDir, 'core.md'),
      '## R1：测试规则\n\n### 原因\nx\n\n### 反例\ny\n\n### 正例\nz\n',
    );
    const res = await runCli(['--root', dir]);
    assert.equal(res.code, 1);
    assert.match(res.stderr, /R1 missing required section ### 检查方式/);
  } finally {
    await rm(dir, {recursive: true, force: true});
  }
});

test('negative control: malformed rule heading with half-width colon exits 1', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ws-check-heading-'));
  try {
    const dpDir = join(dir, 'docs/development/defensive-patterns');
    await mkdir(dpDir, {recursive: true});
    await writeFile(join(dpDir, 'README.md'), '| `R1` | test |\n');
    await writeFile(
      join(dpDir, 'core.md'),
      '## R1: 半角冒号\n\n### 原因\nx\n\n### 反例\ny\n\n### 正例\nz\n\n### 检查方式\nw\n',
    );
    const res = await runCli(['--root', dir]);
    assert.equal(res.code, 1);
    assert.match(res.stderr, /invalid rule heading "## R1: 半角冒号"/);
  } finally {
    await rm(dir, {recursive: true, force: true});
  }
});

test('negative control: duplicate or out-of-order rule number exits 1', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ws-check-order-'));
  try {
    const dpDir = join(dir, 'docs/development/defensive-patterns');
    await mkdir(dpDir, {recursive: true});
    await writeFile(join(dpDir, 'README.md'), '| `R1` | a |\n| `R2` | b |\n');
    const rule = (id) => `## ${id}：规则\n\n### 原因\nx\n\n### 反例\ny\n\n### 正例\nz\n\n### 检查方式\nw\n`;
    await writeFile(join(dpDir, 'core.md'), `${rule('R2')}\n${rule('R1')}`);
    const res = await runCli(['--root', dir]);
    assert.equal(res.code, 1);
    assert.match(res.stderr, /R1 must be strictly greater than R2/);
  } finally {
    await rm(dir, {recursive: true, force: true});
  }
});

test('negative control: missing README, missing core.md, unindexed or orphan rule exits 1', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ws-check-index-'));
  try {
    const dpDir = join(dir, 'docs/development/defensive-patterns');
    await mkdir(dpDir, {recursive: true});
    await writeFile(join(dpDir, 'README.md'), '# Index only\n');
    const missingCore = await runCli(['--root', dir]);
    assert.equal(missingCore.code, 1);
    assert.match(missingCore.stderr, /required rules file is missing/);

    await rm(join(dpDir, 'README.md'));
    await writeFile(
      join(dpDir, 'core.md'),
      '## R1：规则\n\n### 原因\nx\n\n### 反例\ny\n\n### 正例\nz\n\n### 检查方式\nw\n',
    );
    const missingReadme = await runCli(['--root', dir]);
    assert.equal(missingReadme.code, 1);
    assert.match(missingReadme.stderr, /required index file is missing/);

    await writeFile(join(dpDir, 'README.md'), '| `R1` | ok |\n| `R99` | orphan |\n');
    const orphan = await runCli(['--root', dir]);
    assert.equal(orphan.code, 1);
    assert.match(orphan.stderr, /orphan index entry `R99`/);
  } finally {
    await rm(dir, {recursive: true, force: true});
  }
});

test('negative control: skill frontmatter name mismatch exits 1', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ws-check-skill-'));
  try {
    const sDir = join(dir, 'skills/my-skill');
    await mkdir(sDir, {recursive: true});
    await writeFile(join(sDir, 'SKILL.md'), '---\nname: wrong-name\ndescription: ok\n---\n');
    const res = await runCli(['--root', dir]);
    assert.equal(res.code, 1);
    assert.match(res.stderr, /frontmatter name must match directory name "my-skill"/);
  } finally {
    await rm(dir, {recursive: true, force: true});
  }
});

test('negative control: --root without path argument exits 1', async () => {
  const res = await runCli(['--root']);
  assert.equal(res.code, 1);
  assert.match(res.stderr, /--root requires a path argument/);
});
