// Build SKILL.md and the Skill Hub market entry from one source of truth.
// Usage: node ui/skill/build-skill.mjs
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const uiDir = resolve(here, '..');
const sourcePath = join(uiDir, 'liquid-glass-nav.js');
const templatePath = join(here, 'SKILL.template.md');
const skillPath = join(here, 'SKILL.md');
const entryPath = join(here, 'market-entry.json');

const source = readFileSync(sourcePath, 'utf8').replace(/\r\n/g, '\n').trimEnd();
if (source.includes('{{COMPONENT_SOURCE}}') || source.includes('~~~~')) throw new Error('source contains a reserved marker');
const template = readFileSync(templatePath, 'utf8').replace(/\r\n/g, '\n');
if (template.split('{{COMPONENT_SOURCE}}').length !== 2) throw new Error('template must contain exactly one source placeholder');
const body = template.replace('{{COMPONENT_SOURCE}}', () => source).trim();

const meta = {
  id: 'liquid-glass-nav',
  title: '半隐藏液态玻璃导航风格',
  description: '一套「半隐藏」液态玻璃界面风格与零依赖原生 Web Component：顶部菜单空闲时只露 10px 玻璃边缘，靠近或聚焦时滑出，磁吸镜片按 1.4× 弹簧时钟跟随回弹；配常显底部 Dock、完整风格准则、设计变量与落地验收。适合把现有站点改成克制、可访问的半隐藏导航风格。',
  version: '1.0.7',
  mode: 'auto',
  tags: ['UI 组件', 'Web Component', '液态玻璃', '前端', '动效']
};

const frontmatter = [
  '---',
  'name: ' + meta.id,
  'description: ' + meta.description,
  '---',
  ''
].join('\n');
writeFileSync(skillPath, frontmatter + '\n' + body + '\n', 'utf8');

const entry = {
  id: meta.id,
  kind: 'skill',
  version: meta.version,
  title: meta.title,
  tagline: '半隐藏液态玻璃风格：留一线玻璃边缘，靠近即出，磁吸跟随，常显 Dock 托底',
  author: 'Local Workspace',
  official: false,
  category: '开发工具',
  description: meta.description,
  highlights: ['半隐藏风格准则与落地清单', '零依赖单文件', '磁吸 + 1.4× 跟随弹簧 + 液态拉伸', '半隐藏顶栏 / 常显 Dock / 无障碍与触屏适配'],
  data: {
    id: meta.id,
    title: meta.title,
    description: meta.description,
    version: meta.version,
    mode: meta.mode,
    scope: { kind: 'global' },
    tags: meta.tags,
    prompt: body,
    tools: []
  }
};
writeFileSync(entryPath, JSON.stringify(entry, null, 2) + '\n', 'utf8');

const sha = (text) => createHash('sha256').update(text, 'utf8').digest('hex');
console.log(JSON.stringify({
  skill: skillPath,
  entry: entryPath,
  sourceBytes: Buffer.byteLength(source), sourceLines: source.split('\n').length, sourceSha256: sha(source),
  promptChars: body.length, promptSha256: sha(body),
  skillMdBytes: statSync(skillPath).size,
  entryBytes: statSync(entryPath).size,
  frontmatterBytes: Buffer.byteLength(frontmatter)
}, null, 2));
