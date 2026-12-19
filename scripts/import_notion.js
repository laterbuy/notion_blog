#!/usr/bin/env node
/**
 * 把 Notion 原始导出（raw/ 下的 Markdown & CSV）转换为 Zola 站点内容。
 *
 * 用法：在项目根目录执行 `node scripts/import_notion.js`。
 * 脚本会扫描 raw/ 下最新的 *_all.csv，重建构建期的临时 content/ 目录。
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { SLUGS } = require('./site.config');
const {
  loadProjectEnv,
  getRawDir,
  getContentDir,
  normTitle,
  normalizeDate,
  splitList,
  pageFrontMatter,
  resolveSlug,
  writeBaseContent,
} = require('./lib/common');

const PAGE_ID_RE = /\s+([0-9a-f]{12,32})$/i;
const META_RE = /^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/;
const LINK_RE = /(!?\[[^\]]*\]\()([^)]+)(\))/g;


function walkFiles(dir, predicate) {
  const result = [];
  if (!fs.existsSync(dir)) return result;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...walkFiles(full, predicate));
    else if (entry.isFile() && predicate(full, entry.name)) result.push(full);
  }
  return result;
}


function findLatestCsv(rawDir) {
  const files = walkFiles(rawDir, (full, name) => name.endsWith('_all.csv'));
  if (!files.length) return null;
  const entries = files.map((file) => ({
    file,
    mtime: fs.statSync(file).mtimeMs,
    name: path.basename(file),
  }));
  entries.sort((a, b) => {
    if (b.mtime !== a.mtime) return b.mtime - a.mtime;
    return a.name < b.name ? 1 : a.name > b.name ? -1 : 0;
  });
  return entries[0].file;
}


function parseCsvRows(text) {
  text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}


function readCsvRows(csvPath) {
  const rows = parseCsvRows(fs.readFileSync(csvPath, 'utf8'));
  if (!rows.length) return [];
  const header = rows[0];
  return rows
    .slice(1)
    .filter((cells) => cells.some((cell) => cell !== ''))
    .map((cells) => {
      const record = {};
      header.forEach((name, i) => {
        record[name] = cells[i] ?? '';
      });
      return record;
    });
}


function csvIndex(rows) {
  const index = new Map();
  const keys = ['Name', 'name', 'title', 'Title', '标题'];
  for (const row of rows) {
    const title = keys.map((key) => row[key]).find((value) => value) || '';
    if (title) index.set(normTitle(title), row);
  }
  return index;
}


function parseMarkdown(filePath) {
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r\n|\r|\n/);
  let title = '';
  let pos = 0;
  if (lines.length && lines[0].startsWith('#')) {
    title = lines[0].replace(/^#+/, '').trim();
    pos = 1;
  }

  const meta = {};
  while (pos < lines.length) {
    const line = lines[pos];
    if (!line.trim()) {
      let nxt = pos;
      while (nxt < lines.length && !lines[nxt].trim()) nxt++;
      if (nxt < lines.length && META_RE.test(lines[nxt])) {
        pos = nxt;
        continue;
      }
      break;
    }
    const matched = META_RE.exec(line);
    if (!matched) break;
    meta[matched[1].trim().toLowerCase()] = matched[2].trim();
    pos++;
  }

  return { title, meta, body: lines.slice(pos).join('\n').trim() };
}


function choose(meta, row, key) {
  const value = (meta[key] || '').trim();
  if (value) return value;
  if (row) {
    for (const [column, cell] of Object.entries(row)) {
      if (column && column.trim().toLowerCase() === key) {
        return String(cell || '').trim();
      }
    }
  }
  return '';
}


function findAssetDir(mdPath, title) {
  const dir = path.dirname(mdPath);
  const stem = path.basename(mdPath).replace(/\.md$/i, '');
  const candidates = [
    path.join(dir, title),
    path.join(dir, stem),
    path.join(dir, stem.replace(/\s+[0-9a-f]{12,32}$/i, '')),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) return candidate;
  }
  return null;
}


function unquote(value) {
  try {
    return decodeURIComponent(value);
  } catch (err) {
    return value.replace(/(?:%[0-9a-fA-F]{2})+/g, (seq) => {
      try {
        return decodeURIComponent(seq);
      } catch (decodeErr) {
        return seq;
      }
    });
  }
}


function copyAssets(assetDir, outDir, body) {
  const mapping = new Map();
  if (assetDir) {
    const files = walkFiles(assetDir, () => true).sort();
    for (const source of files) {
      const name = `asset-${String(mapping.size + 1).padStart(2, '0')}${path.extname(source)}`;
      fs.copyFileSync(source, path.join(outDir, name));
      mapping.set(path.relative(assetDir, source).split(path.sep).join('/'), name);
      mapping.set(path.basename(source), name);
    }
  }
  if (!mapping.size) return body;

  return body.replace(LINK_RE, (match, prefix, raw, suffix) => {
    const target = unquote(raw.split('#')[0].split('?')[0]).replace(/^[<>]+|[<>]+$/g, '');
    const key = target.replace(/\\/g, '/');
    if (mapping.has(key)) return prefix + mapping.get(key) + suffix;
    for (const [original, name] of mapping) {
      if (key.endsWith('/' + original)) return prefix + name + suffix;
    }
    const basename = key.split('/').pop();
    if (basename && mapping.has(basename)) return prefix + mapping.get(basename) + suffix;
    return match;
  });
}


function main() {
  loadProjectEnv();
  const rawDir = getRawDir();
  const contentDir = getContentDir();
  const csvPath = findLatestCsv(rawDir);
  writeBaseContent();
  if (!csvPath) {
    console.log(`未找到 ${rawDir}/**/*_all.csv，已生成空站点骨架。`);
    console.log('请先执行 node scripts/sync_notion.js --doc 导出原始内容，再重新运行本脚本。');
    return;
  }

  const rows = readCsvRows(csvPath);
  const index = csvIndex(rows);
  const markdownFiles = walkFiles(path.dirname(csvPath), (full, name) => name.endsWith('.md')).sort();

  let imported = 0;
  const usedSlugs = new Set();
  for (const mdPath of markdownFiles) {
    const { title: parsedTitle, meta, body: rawBody } = parseMarkdown(mdPath);
    const row = index.get(normTitle(parsedTitle));
    let title = parsedTitle;
    if (!title && row) {
      const entry = Object.entries(row).find(
        ([key, value]) => ['name', 'title', '标题'].includes(key.toLowerCase()) && value,
      );
      title = entry ? entry[1] : '';
    }
    const stem = path.basename(mdPath).replace(/\.md$/i, '');
    title = title || stem;

    const pageMatch = PAGE_ID_RE.exec(stem);
    const pageId = pageMatch ? pageMatch[1] : '';

    const slug = resolveSlug({
      title,
      slugValue: choose(meta, row, 'slug'),
      pageId,
      slugs: SLUGS,
      usedSlugs,
    });
    if (!slug) {
      console.log(`跳过（无 slug）：${path.basename(mdPath)}`);
      continue;
    }

    const pageType = choose(meta, row, 'type').toLowerCase() || 'post';
    const status = choose(meta, row, 'status').toLowerCase();
    const outDir = path.join(contentDir, pageType !== 'page' ? 'blog' : '', slug);
    fs.mkdirSync(outDir, { recursive: true });

    const date = normalizeDate(choose(meta, row, 'date'));
    const summary = choose(meta, row, 'summary') || choose(meta, row, 'description');
    const tags = splitList(choose(meta, row, 'tags'));
    const series = splitList(choose(meta, row, 'series'));

    const body = copyAssets(findAssetDir(mdPath, title), outDir, rawBody);
    fs.writeFileSync(
      path.join(outDir, 'index.md'),
      pageFrontMatter({
        title,
        date,
        summary,
        draft: status === 'draft' || status === '草稿',
        tags,
        series,
      }) + '\n\n' + body + '\n',
      'utf8',
    );
    imported++;
  }

  console.log(`导入完成：${imported} 篇内容，来源 ${csvPath}`);
  console.log(`内容目录：${contentDir}`);
}


main();
