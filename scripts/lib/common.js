'use strict';

const fs = require('fs');
const path = require('path');
const { BLOG_INDEX } = require('../site.config');

const ROOT = path.resolve(__dirname, '..', '..');
const CONTENT_DIR = path.join(ROOT, 'content');

const DATE_CN_RE = /(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/;
const DATE_ISO_RE = /(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/;


function loadDotEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  const text = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const matched = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!matched) continue;
    let value = matched[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[matched[1]] === undefined) process.env[matched[1]] = value;
  }
}


function loadProjectEnv() {
  loadDotEnv(path.join(ROOT, '.env'));
}


function getContentBranchDir() {
  const value = (process.env.CONTENT_BRANCH_DIR || '').trim();
  return value ? path.resolve(ROOT, value) : '';
}


/**
 * 博客原始内容目录（Notion Markdown & CSV 导出结构）。
 * 优先级：RAW_DIR / NOTION_EXPORT_DIR > CONTENT_BRANCH_DIR/raw > <root>/raw
 */
function getRawDir() {
  const explicit = (process.env.RAW_DIR || process.env.NOTION_EXPORT_DIR || '').trim();
  if (explicit) return path.resolve(ROOT, explicit);
  const branchDir = getContentBranchDir();
  return branchDir ? path.join(branchDir, 'raw') : path.join(ROOT, 'raw');
}


/** Zola 构建时使用的临时内容目录（源码分支中不提交） */
function getContentDir() {
  return CONTENT_DIR;
}


/**
 * 生成的 HTML 目录。
 * 优先级：HTML_DIR / ZOLA_OUTPUT_DIR > CONTENT_BRANCH_DIR/html > <root>/html
 */
function getHtmlDir() {
  const explicit = (process.env.HTML_DIR || process.env.ZOLA_OUTPUT_DIR || '').trim();
  if (explicit) return path.resolve(ROOT, explicit);
  const branchDir = getContentBranchDir();
  return branchDir ? path.join(branchDir, 'html') : path.join(ROOT, 'html');
}


function listRelativeFiles(dir) {
  const result = [];
  if (!fs.existsSync(dir)) return result;
  const walk = (current, prefix) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (entry.name === '.git') continue;
      const rel = prefix ? path.join(prefix, entry.name) : entry.name;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full, rel);
      else if (entry.isFile() || entry.isSymbolicLink()) result.push(rel);
    }
  };
  walk(dir, '');
  return result;
}


function sameFileContent(fileA, fileB) {
  const statA = fs.statSync(fileA);
  const statB = fs.statSync(fileB);
  if (!statB.isFile() || statA.size !== statB.size) return false;
  return fs.readFileSync(fileA).equals(fs.readFileSync(fileB));
}


function pruneEmptyDirs(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    pruneEmptyDirs(full);
    if (fs.readdirSync(full).length === 0) fs.rmdirSync(full);
  }
}


/**
 * 增量镜像目录：只写入新增/内容变化的文件，删除源目录中已不存在的文件，
 * 未变化的文件保持原样（不重写、不改变 mtime），方便 git 只记录增量差异。
 */
function syncDirectory(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) throw new Error(`源目录不存在：${srcDir}`);
  const stats = { added: 0, updated: 0, deleted: 0, unchanged: 0 };
  fs.mkdirSync(destDir, { recursive: true });

  const srcFiles = listRelativeFiles(srcDir);
  const expected = new Set(srcFiles);

  for (const rel of srcFiles) {
    const src = path.join(srcDir, rel);
    const dest = path.join(destDir, rel);
    let destStat = null;
    try {
      destStat = fs.lstatSync(dest);
    } catch (err) {
      destStat = null;
    }

    if (!destStat) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(src, dest);
      stats.added += 1;
    } else if (!destStat.isFile()) {
      fs.rmSync(dest, { recursive: true, force: true });
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(src, dest);
      stats.updated += 1;
    } else if (!sameFileContent(src, dest)) {
      fs.copyFileSync(src, dest);
      stats.updated += 1;
    } else {
      stats.unchanged += 1;
    }
  }

  for (const rel of listRelativeFiles(destDir)) {
    if (expected.has(rel)) continue;
    fs.rmSync(path.join(destDir, rel), { force: true });
    stats.deleted += 1;
  }

  pruneEmptyDirs(destDir);
  return stats;
}


function formatSyncStats(stats) {
  return `新增 ${stats.added}，更新 ${stats.updated}，删除 ${stats.deleted}，未变化 ${stats.unchanged}`;
}


function normTitle(value) {
  return String(value || '').replace(/\s+/g, '').toLowerCase();
}


function normalizeDate(value) {
  for (const pattern of [DATE_CN_RE, DATE_ISO_RE]) {
    const matched = pattern.exec(value || '');
    if (matched) {
      const [, year, month, day] = matched;
      const mm = String(Number(month)).padStart(2, '0');
      const dd = String(Number(day)).padStart(2, '0');
      return `${year}-${mm}-${dd}`;
    }
  }
  return '';
}


function splitList(value) {
  return String(value || '')
    .split(/[,，、]/)
    .map((part) => part.trim())
    .filter(Boolean);
}


function cleanSlug(value) {
  let out = String(value || '').trim().replace(/^\/+|\/+$/g, '');
  out = out.replace(/[\s\\/]+/g, '-');
  out = out.replace(/[#?%]/g, '');
  return out.replace(/-{2,}/g, '-').replace(/^-+|-+$/g, '');
}


function quote(value) {
  return '"' + String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n') + '"';
}


function tomlArray(items) {
  return '[' + items.map(quote).join(', ') + ']';
}


function frontMatter(fields, taxonomies) {
  const lines = ['+++'];
  for (const [key, value] of fields) lines.push(`${key} = ${value}`);
  if (taxonomies.length) {
    lines.push('[taxonomies]');
    for (const [key, items] of taxonomies) {
      lines.push(`${key} = ${tomlArray(items)}`);
    }
  }
  lines.push('+++');
  return lines.join('\n');
}


function pageFrontMatter({ title, date, summary, draft, tags, series }) {
  const fields = [['title', quote(title)]];
  if (date) fields.push(['date', quote(date)]);
  if (summary) {
    fields.push(['description', quote(summary)]);
    fields.push(['summary', quote(summary)]);
  }
  if (draft) fields.push(['draft', 'true']);

  const taxonomies = [];
  if (tags && tags.length) taxonomies.push(['tags', tags]);
  if (series && series.length) taxonomies.push(['series', series]);
  return frontMatter(fields, taxonomies);
}


function resolveSlug({ title, slugValue, pageId, slugs, usedSlugs }) {
  let slug =
    (Object.prototype.hasOwnProperty.call(slugs, title) ? slugs[title] : '') ||
    cleanSlug(slugValue);
  if (!slug && pageId) slug = `post-${pageId.slice(0, 12)}`;
  if (!slug) return '';
  if (usedSlugs.has(slug)) {
    slug = pageId ? `${slug}-${pageId.slice(0, 6)}` : `${slug}-${usedSlugs.size}`;
  }
  usedSlugs.add(slug);
  return slug;
}


function writeBaseContent() {
  const contentDir = getContentDir();
  fs.rmSync(contentDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(contentDir, 'blog'), { recursive: true });
  fs.writeFileSync(
    path.join(contentDir, '_index.md'),
    frontMatter([['title', quote('首页')], ['template', quote('index.html')]], []),
    'utf8',
  );
  fs.writeFileSync(
    path.join(contentDir, 'blog', '_index.md'),
    frontMatter(
      [
        ['title', quote(BLOG_INDEX.title)],
        // 按日期倒序：首页与归档默认展示最新文章
        ['sort_by', quote('date')],
        ['paginate_by', String(BLOG_INDEX.paginate_by)],
        ['template', quote('section.html')],
      ],
      [],
    ),
    'utf8',
  );
  fs.writeFileSync(
    path.join(contentDir, 'search.md'),
    frontMatter([['title', quote('搜索')], ['template', quote('search.html')]], []),
    'utf8',
  );
}


module.exports = {
  ROOT,
  CONTENT_DIR,
  loadDotEnv,
  loadProjectEnv,
  getContentBranchDir,
  getRawDir,
  getContentDir,
  getHtmlDir,
  listRelativeFiles,
  syncDirectory,
  formatSyncStats,
  normTitle,
  normalizeDate,
  splitList,
  cleanSlug,
  quote,
  tomlArray,
  frontMatter,
  pageFrontMatter,
  resolveSlug,
  writeBaseContent,
};
