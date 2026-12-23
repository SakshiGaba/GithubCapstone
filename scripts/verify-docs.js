const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const failures = [];

function read(relativePath) {
  const filePath = path.join(root, relativePath);
  if (!fs.existsSync(filePath)) {
    failures.push(`Missing required file: ${relativePath}`);
    return '';
  }
  const content = fs.readFileSync(filePath, 'utf8');
  if (!content.trim()) failures.push(`Required file is empty: ${relativePath}`);
  return content;
}

function requireNonEmptyFile(relativePath) {
  const filePath = path.join(root, relativePath);
  if (!fs.existsSync(filePath)) {
    failures.push(`Missing required file: ${relativePath}`);
    return;
  }
  if (fs.statSync(filePath).size === 0) failures.push(`Required file is empty: ${relativePath}`);
}

function hasFrontmatter(content, requiredFields, relativePath) {
  const frontmatter = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!frontmatter) {
    failures.push(`Missing YAML frontmatter: ${relativePath}`);
    return;
  }
  for (const field of requiredFields) {
    if (!new RegExp(`^${field}:\\s*\\S`, 'm').test(frontmatter[1])) {
      failures.push(`Missing frontmatter field "${field}": ${relativePath}`);
    }
  }
}

const requiredDocuments = [
  'requirements.md',
  'architecture.md',
  'design-review.md',
  'impl-plan.md',
  'implementation.md',
  'code-review.md',
  'verification.md',
  'pr-draft.md',
  'CHANGELOG.md',
];
for (const document of requiredDocuments) read(document);
requireNonEmptyFile('agents/userstory.docx');

const prDraft = read('pr-draft.md');
for (const section of ['Summary', 'Changes Made', 'Test Evidence', 'Known Limitations', 'Reviewer Checklist']) {
  const sectionMatch = prDraft.match(new RegExp(`^## ${section}\\s*\\r?\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'm'));
  if (!sectionMatch || !sectionMatch[1].trim()) {
    failures.push(`PR draft section is missing or empty: ${section}`);
  }
}
if (!/^- \[[ x]\] .+/m.test(prDraft)) {
  failures.push('PR draft must include at least one reviewer checklist item.');
}

for (const file of fs.readdirSync(path.join(root, '.github', 'agents'))) {
  if (!file.endsWith('.agent.md')) continue;
  const relativePath = path.join('.github', 'agents', file);
  hasFrontmatter(read(relativePath), ['name', 'description'], relativePath);
}

for (const file of fs.readdirSync(path.join(root, '.github', 'instructions'))) {
  if (!file.endsWith('.instructions.md')) continue;
  const relativePath = path.join('.github', 'instructions', file);
  hasFrontmatter(read(relativePath), ['applyTo'], relativePath);
}

for (const file of fs.readdirSync(path.join(root, '.github', 'prompts'))) {
  if (!file.endsWith('.prompt.md')) continue;
  const relativePath = path.join('.github', 'prompts', file);
  const content = read(relativePath);
  hasFrontmatter(content, ['mode', 'description'], relativePath);
  if (!/^mode:\s*agent\s*$/m.test(content)) {
    failures.push(`Prompt mode must be "agent": ${relativePath}`);
  }
}

const skillsDirectory = path.join(root, '.github', 'skills');
for (const directory of fs.readdirSync(skillsDirectory, { withFileTypes: true })) {
  if (!directory.isDirectory()) continue;
  const relativePath = path.join('.github', 'skills', directory.name, 'SKILL.md');
  const content = read(relativePath);
  hasFrontmatter(content, ['name', 'description'], relativePath);
  const name = content.match(/^name:\s*(\S+)/m);
  if (name && name[1] !== directory.name) {
    failures.push(`Skill name "${name[1]}" must match directory "${directory.name}".`);
  }
}

const hooks = read('.github/hooks/capstone-demo.json');
try {
  const parsedHooks = JSON.parse(hooks);
  if (parsedHooks.version !== 1 || !Array.isArray(parsedHooks.hooks?.sessionStart)) {
    failures.push('Hook configuration must use version 1 and define hooks.sessionStart.');
  }
} catch (error) {
  failures.push(`Invalid hook JSON: ${error.message}`);
}

if (failures.length) {
  console.error('Documentation quality checks failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Documentation quality checks passed (${requiredDocuments.length} documents, Copilot assets, and PR sections).`);
}
