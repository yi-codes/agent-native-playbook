#!/usr/bin/env node

import {readFile, readdir, stat} from 'node:fs/promises';
import {extname, isAbsolute, join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const SKIP_DIRS = new Set([
  '.git',
  '.claude',
  '.codex',
  '.comate',
  '.agents',
  'node_modules',
]);

const REQUIRED_RULE_SECTIONS = ['原因', '反例', '正例', '检查方式'];

export async function runWorkspaceCheck(root) {
  const errors = [];
  const mdFiles = await listMarkdown(root, root);

  for (const file of mdFiles) {
    const text = await readFile(file, 'utf8');
    const stripped = stripInlineCode(stripCodeFences(text));
    for (const match of stripped.matchAll(/(?<!!)\[[^\]]*\]\(([^)]+)\)/g)) {
      const rawTarget = match[1].trim();
      const target = rawTarget.split(/\s+/, 1)[0];
      if (
        !target
        || ['#', 'http://', 'https://', 'mailto:'].some((p) => target.startsWith(p))
        || target.includes('<')
      ) {
        continue;
      }
      const localTarget = target.split(/[?#]/, 1)[0];
      if (!localTarget) continue;
      const resolved = resolve(file, '..', localTarget);
      const relToRoot = relative(root, resolved);
      if (relToRoot.startsWith('..') || isAbsolute(relToRoot)) {
        errors.push(`${relative(root, file)}: link escapes workspace root ${target}`);
        continue;
      }
      if (!(await exists(resolved))) {
        errors.push(`${relative(root, file)}: broken relative link ${target}`);
      }
    }
  }

  await checkDefensivePatterns(root, errors);
  await checkSkills(root, errors);

  return {mdCount: mdFiles.length, errors};
}

async function checkDefensivePatterns(root, errors) {
  const corePath = join(root, 'docs/development/defensive-patterns/core.md');
  const readmePath = join(root, 'docs/development/defensive-patterns/README.md');
  const hasCore = await exists(corePath);
  const hasReadme = await exists(readmePath);
  if (!hasCore && !hasReadme) return;
  if (!hasCore) {
    errors.push('docs/development/defensive-patterns/core.md: required rules file is missing');
    return;
  }

  const coreText = stripCodeFences(await readFile(corePath, 'utf8'));
  let readmeText = '';
  if (!hasReadme) {
    errors.push('docs/development/defensive-patterns/README.md: required index file is missing');
  } else {
    readmeText = await readFile(readmePath, 'utf8');
    if (!readmeText.trim()) {
      errors.push('docs/development/defensive-patterns/README.md: index file must not be empty');
    }
  }

  const allH2 = [...coreText.matchAll(/^##\s+(.+)$/gm)];
  if (allH2.length === 0) {
    errors.push('docs/development/defensive-patterns/core.md: no numbered ## R<n>： rules found');
    return;
  }

  const coreRuleIds = new Set();
  let prevNum = 0;
  for (let i = 0; i < allH2.length; i++) {
    const headingMatch = allH2[i];
    const headingText = headingMatch[1].trim();
    const ruleMatch = headingText.match(/^R(\d+)：(.+)$/);
    if (!ruleMatch) {
      errors.push(
        `docs/development/defensive-patterns/core.md: invalid rule heading "## ${headingText}" `
        + '(expected "## R<n>：<title>" with full-width colon)',
      );
      continue;
    }

    const num = Number(ruleMatch[1]);
    const ruleId = `R${num}`;
    coreRuleIds.add(ruleId);
    if (num <= prevNum) {
      errors.push(`docs/development/defensive-patterns/core.md: ${ruleId} must be strictly greater than R${prevNum}`);
    }
    prevNum = num;

    const start = headingMatch.index + headingMatch[0].length;
    const end = i + 1 < allH2.length ? allH2[i + 1].index : coreText.length;
    const body = coreText.slice(start, end);
    for (const sec of REQUIRED_RULE_SECTIONS) {
      const re = new RegExp(`^###\\s+${sec}\\s*$`, 'm');
      if (!re.test(body)) {
        errors.push(`docs/development/defensive-patterns/core.md: ${ruleId} missing required section ### ${sec}`);
      }
    }

    if (readmeText.trim() && !readmeText.includes(`\`${ruleId}\``)) {
      errors.push(`docs/development/defensive-patterns/README.md: missing index entry for \`${ruleId}\``);
    }
  }

  if (readmeText.trim()) {
    const strippedReadme = stripCodeFences(readmeText);
    for (const m of strippedReadme.matchAll(/^\|\s*`(R\d+)`\s*\|/gm)) {
      const indexedId = m[1];
      if (!coreRuleIds.has(indexedId)) {
        errors.push(`docs/development/defensive-patterns/README.md: orphan index entry \`${indexedId}\` not in core.md`);
      }
    }
  }
}

async function checkSkills(root, errors) {
  const skillsDir = join(root, 'skills');
  if (!(await exists(skillsDir))) return;

  const entries = await readdir(skillsDir, {withFileTypes: true});
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const skillMd = join(skillsDir, entry.name, 'SKILL.md');
    if (!(await exists(skillMd))) {
      errors.push(`skills/${entry.name}: missing SKILL.md`);
      continue;
    }
    const text = await readFile(skillMd, 'utf8');
    const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!fm) {
      errors.push(`skills/${entry.name}/SKILL.md: missing YAML frontmatter`);
      continue;
    }
    const nameMatch = fm[1].match(/^name:\s*(.+)$/m);
    const descMatch = fm[1].match(/^description:\s*(.+)$/m);
    if (!nameMatch || nameMatch[1].trim() !== entry.name) {
      errors.push(`skills/${entry.name}/SKILL.md: frontmatter name must match directory name "${entry.name}"`);
    }
    if (!descMatch || !descMatch[1].trim()) {
      errors.push(`skills/${entry.name}/SKILL.md: frontmatter missing non-empty description`);
    }
  }
}

function stripCodeFences(text) {
  return text.replace(/```[\s\S]*?```/g, '');
}

function stripInlineCode(text) {
  return text.replace(/`[^`\n]+`/g, '');
}

async function listMarkdown(dir, root) {
  const entries = await readdir(dir, {withFileTypes: true});
  const files = [];
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    const rel = relative(root, full).replace(/\\/g, '/');
    if (rel === 'repos/.source' || rel.startsWith('repos/.source/')) continue;
    if (entry.isDirectory()) {
      files.push(...(await listMarkdown(full, root)));
    } else if (entry.isFile() && extname(entry.name) === '.md') {
      files.push(full);
    }
  }
  return files;
}

async function exists(p) {
  try {
    await stat(p);
    return true;
  } catch (err) {
    if (err && (err.code === 'ENOENT' || err.code === 'ENOTDIR')) {
      return false;
    }
    throw err;
  }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const rootArgIdx = process.argv.indexOf('--root');
  let root;
  if (rootArgIdx >= 0) {
    const val = process.argv[rootArgIdx + 1];
    if (!val || val.startsWith('--')) {
      console.error('ERROR --root requires a path argument');
      process.exit(1);
    }
    root = resolve(val);
  } else {
    root = fileURLToPath(new URL('..', import.meta.url));
  }
  const {mdCount, errors} = await runWorkspaceCheck(root);
  if (errors.length > 0) {
    for (const err of errors) console.error(`ERROR ${err}`);
    console.error(`\nWorkspace check failed with ${errors.length} error(s).`);
    process.exitCode = 1;
  } else {
    console.log(`Workspace check passed: ${mdCount} markdown files verified, 0 error(s).`);
  }
}
