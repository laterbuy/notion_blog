#!/usr/bin/env node
/**
 * 通过 Notion API 自动导出指定的页面/数据库，生成 Zola 博客内容。
 *
 * 用法：
 *   node scripts/sync_notion.js         直接生成 Zola 的 content/（仅用于本地快速预览）
 *   node scripts/sync_notion.js --doc   导出与 Notion「Markdown & CSV」同构的原始内容到 raw/
 *                                       （先写入临时目录，再增量同步到 raw/，只更新有变化的文件），
 *                                       再执行 node scripts/import_notion.js 生成 content/
 *
 * 先执行 npm install；在项目根目录的 .env 或 shell 环境变量里配置：
 *   NOTION_TOKEN             必填，Notion Integration Token
 *   导出目标（四选一）：
 *   NOTION_DATABASE_ID       博客数据库 ID（推荐）
 *   NOTION_DATA_SOURCE_ID    直接指定 Data Source ID
 *   NOTION_PAGE_IDS          指定多个页面 ID，逗号/空格分隔
 *   NOTION_PAGE_ID           指定单个页面 ID
 * 可选：
 *   NOTION_API_VERSION       默认 2025-09-03
 *   NOTION_OUTPUT=doc        等价于 --doc
 *   RAW_DIR                  --doc 模式原始内容目录，默认 raw/（设置了 CONTENT_BRANCH_DIR 时为 <CONTENT_BRANCH_DIR>/raw）
 *   NOTION_EXPORT_DIR        RAW_DIR 的旧别名
 *   http_proxy / https_proxy 访问 Notion 与下载图片时使用的代理
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { Client, collectPaginatedAPI } = require('@notionhq/client');
const { NotionToMarkdown } = require('notion-to-md');
const { SLUGS } = require('./site.config');
const {
  ROOT,
  loadProjectEnv,
  getRawDir,
  getContentDir,
  syncDirectory,
  formatSyncStats,
  normalizeDate,
  splitList,
  pageFrontMatter,
  resolveSlug,
  writeBaseContent,
} = require('./lib/common');

const DEFAULT_API_VERSION = '2025-09-03';

const MIME_EXT = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
  'image/avif': '.avif',
  'application/pdf': '.pdf',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
  'audio/mpeg': '.mp3',
  'audio/mp4': '.m4a',
  'audio/ogg': '.ogg',
  'audio/wav': '.wav',
  'text/html': '.html',
  'text/plain': '.txt',
  'application/zip': '.zip',
};

const FILE_BLOCK_TYPES = ['file', 'pdf', 'video', 'audio'];
const DEFAULT_EXT_BY_TYPE = { file: '.bin', pdf: '.pdf', video: '.mp4', audio: '.mp3' };


function stripDashes(value) {
  return String(value || '').replace(/-/g, '');
}


function sanitizeFileName(name) {
  const out = String(name || '')
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/g, '');
  return out || 'untitled';
}


function singleLine(value) {
  return String(value || '').replace(/\r?\n/g, ' ').trim();
}


function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}


function createFetch() {
  const proxyUrl =
    process.env.https_proxy ||
    process.env.HTTPS_PROXY ||
    process.env.http_proxy ||
    process.env.HTTP_PROXY ||
    '';

  let baseFetch = (input, init = {}) => fetch(input, init);
  if (proxyUrl) {
    const undici = require('undici');
    const dispatcher = undici.ProxyAgent
      ? new undici.ProxyAgent(proxyUrl)
      : new undici.EnvHttpProxyAgent();
    baseFetch = (input, init = {}) => undici.fetch(input, { ...init, dispatcher });
  }

  const maxAttempts = 3;
  return async (input, init = {}) => {
    let lastError;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        const response = await baseFetch(input, init);
        if ((response.status === 429 || response.status >= 500) && attempt < maxAttempts) {
          await sleep(attempt * 1000);
          continue;
        }
        return response;
      } catch (err) {
        lastError = err;
        if (attempt >= maxAttempts) throw err;
        await sleep(attempt * 1000);
      }
    }
    throw lastError;
  };
}


function richTextToPlain(items) {
  if (!Array.isArray(items)) return '';
  return items.map((item) => item?.plain_text ?? item?.text?.content ?? '').join('');
}


function propertyText(prop) {
  if (!prop) return '';
  switch (prop.type) {
    case 'title':
      return richTextToPlain(prop.title);
    case 'rich_text':
      return richTextToPlain(prop.rich_text);
    case 'select':
      return prop.select?.name || '';
    case 'status':
      return prop.status?.name || '';
    case 'multi_select':
      return (prop.multi_select || []).map((item) => item.name).filter(Boolean).join(', ');
    case 'date':
      return prop.date?.start || '';
    case 'number':
      return prop.number != null ? String(prop.number) : '';
    case 'url':
      return prop.url || '';
    case 'email':
      return prop.email || '';
    case 'phone_number':
      return prop.phone_number || '';
    case 'checkbox':
      return prop.checkbox ? 'true' : '';
    case 'created_time':
      return prop.created_time || '';
    case 'last_edited_time':
      return prop.last_edited_time || '';
    case 'formula': {
      const formula = prop.formula;
      if (!formula) return '';
      if (formula.type === 'string') return formula.string || '';
      if (formula.type === 'number') return formula.number != null ? String(formula.number) : '';
      if (formula.type === 'date') return formula.date?.start || '';
      if (formula.type === 'boolean') return formula.boolean ? 'true' : '';
      return '';
    }
    default:
      return '';
  }
}


function propertyList(prop) {
  if (!prop) return [];
  switch (prop.type) {
    case 'multi_select':
      return (prop.multi_select || []).map((item) => item.name).filter(Boolean);
    case 'select':
      return prop.select?.name ? [prop.select.name] : [];
    case 'status':
      return prop.status?.name ? [prop.status.name] : [];
    case 'rich_text':
      return splitList(richTextToPlain(prop.rich_text));
    case 'title':
      return splitList(richTextToPlain(prop.title));
    default:
      return splitList(propertyText(prop));
  }
}


function findProperty(properties, names) {
  const entries = Object.entries(properties || {});
  for (const name of names) {
    const wanted = name.toLowerCase();
    const found = entries.find(([key]) => key.trim().toLowerCase() === wanted);
    if (found) return found[1];
  }
  return undefined;
}


function findPropertyByType(properties, type) {
  return Object.values(properties || {}).find((prop) => prop && prop.type === type);
}


function extractMeta(page) {
  const properties = page.properties || {};

  const titleProp =
    findProperty(properties, ['title', 'name', '标题']) || findPropertyByType(properties, 'title');
  const title = propertyText(titleProp).trim() || '未命名';

  const date = normalizeDate(
    propertyText(
      findProperty(properties, ['date', '日期']) || findPropertyByType(properties, 'date'),
    ),
  );

  const slugRaw = propertyText(findProperty(properties, ['slug', 'Slug']));

  const statusRaw = propertyText(
    findProperty(properties, ['status', '状态']) || findPropertyByType(properties, 'status'),
  ).trim();
  const status = statusRaw.toLowerCase();

  const tags = propertyList(findProperty(properties, ['tags', 'tag', 'Tags', 'Tag', '标签']));
  const series = propertyList(findProperty(properties, ['series', 'Series', '系列']));

  const summary = propertyText(
    findProperty(properties, ['summary', 'description', '摘要', '描述']),
  ).trim();

  const typeRaw = propertyText(findProperty(properties, ['type', '类型'])).trim().toLowerCase();
  const pageType = typeRaw === 'page' || typeRaw === '页面' ? 'page' : 'post';
  const typeLabel = pageType === 'page' ? 'Page' : 'Post';

  const draft = ['draft', '草稿'].some((word) => status.includes(word));
  const statusLabel = statusRaw || (draft ? 'Draft' : 'Published');

  return {
    title,
    date,
    slugRaw,
    status,
    statusRaw,
    statusLabel,
    tags,
    series,
    summary,
    pageType,
    typeLabel,
    draft,
  };
}


function extFromName(name) {
  const matched = String(name || '').match(/(\.[A-Za-z0-9]{1,8})$/);
  return matched ? matched[1].toLowerCase() : '';
}


function extFromUrl(url) {
  try {
    const parsed = new URL(url);
    const last = decodeURIComponent(parsed.pathname.split('/').filter(Boolean).pop() || '');
    const direct = extFromName(last);
    if (direct) return direct;
    const disposition = parsed.searchParams.get('response-content-disposition') || '';
    const matched = disposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)/i);
    if (matched) {
      const fromDisposition = extFromName(decodeURIComponent(matched[1]));
      if (fromDisposition) return fromDisposition;
    }
  } catch (err) {
    // 非法 URL 忽略
  }
  return '';
}


function extFromContentType(contentType) {
  const key = String(contentType || '').split(';')[0].trim().toLowerCase();
  return MIME_EXT[key] || '';
}


function fileNameFromUrl(url) {
  try {
    return decodeURIComponent(new URL(url).pathname.split('/').filter(Boolean).pop() || '');
  } catch (err) {
    return '';
  }
}


async function downloadAsset(fetchFn, url, ctx, options = {}) {
  if (ctx.assets.has(url)) return ctx.assets.get(url);
  const response = await fetchFn(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  const ext =
    extFromName(options.name) ||
    extFromUrl(url) ||
    extFromContentType(response.headers.get('content-type')) ||
    options.fallbackExt ||
    '.bin';

  let fileName;
  let link;
  if (ctx.mode === 'doc') {
    const base = sanitizeFileName(options.baseName || 'file');
    const used = ctx.usedNames || (ctx.usedNames = new Set());
    const counts = ctx.baseCounts || (ctx.baseCounts = new Map());
    let count = counts.get(base) || 0;
    do {
      fileName = count === 0 ? `${base}${ext}` : `${base} ${count}${ext}`;
      count += 1;
    } while (used.has(fileName));
    counts.set(base, count);
    used.add(fileName);
    link = [ctx.linkPrefix, fileName]
      .filter(Boolean)
      .map((part) => encodeURIComponent(part))
      .join('/');
  } else {
    ctx.counter += 1;
    fileName = `asset-${String(ctx.counter).padStart(2, '0')}${ext}`;
    link = fileName;
  }

  fs.mkdirSync(ctx.outDir, { recursive: true });
  fs.writeFileSync(path.join(ctx.outDir, fileName), buffer);
  ctx.assets.set(url, link);
  return link;
}


function escapeLabel(value) {
  return String(value || '')
    .replace(/\r?\n/g, ' ')
    .replace(/[[\]]/g, '\\$&')
    .trim();
}


function markdownUrl(url) {
  if (/[\s()<>]/.test(url)) {
    return `<${url.replace(/</g, '%3C').replace(/>/g, '%3E')}>`;
  }
  return url;
}


function pageMetaBlock(meta) {
  const lines = [`# ${singleLine(meta.title)}`, ''];
  if (meta.date) lines.push(`date: ${meta.date}`);
  if (meta.slugRaw) lines.push(`slug: ${singleLine(meta.slugRaw)}`);
  lines.push(`status: ${singleLine(meta.statusLabel)}`);
  if (meta.tags.length) lines.push(`tags: ${meta.tags.map(singleLine).join(', ')}`);
  if (meta.summary) lines.push(`summary: ${singleLine(meta.summary)}`);
  lines.push(`type: ${meta.typeLabel}`);
  return lines.join('\n');
}


function csvEscape(value) {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}


function writeAllCsv(csvPath, rows) {
  const columns = ['title', 'date', 'slug', 'status', 'summary', 'tags', 'type'];
  const lines = [columns.join(',')];
  for (const row of rows) {
    lines.push(columns.map((column) => csvEscape(row[column])).join(','));
  }
  fs.writeFileSync(csvPath, lines.join('\n') + '\n', 'utf8');
}


function resolveFileUrl(content) {
  if (!content) return { url: '', isFile: false };
  if (content.type === 'file') return { url: content.file?.url || '', isFile: true };
  if (content.type === 'external') return { url: content.external?.url || '', isFile: false };
  if (content.file?.url) return { url: content.file.url, isFile: true };
  if (content.external?.url) return { url: content.external.url, isFile: false };
  return { url: '', isFile: false };
}


function createConverter(notion, ctx, fetchFn) {
  const n2m = new NotionToMarkdown({
    notionClient: notion,
    config: {
      parseChildPages: false,
      convertImagesToBase64: false,
      escapeMarkdown: false,
    },
  });

  n2m.setCustomTransformer('image', async (block) => {
    const content = block.image;
    if (!content) return '';
    const { url, isFile } = resolveFileUrl(content);
    if (!url) return '';

    let target = url;
    if (isFile) {
      try {
        target = await downloadAsset(fetchFn, url, ctx, {
          fallbackExt: '.png',
          baseName: 'image',
        });
      } catch (err) {
        console.warn(`  图片下载失败，保留远程链接：${err.message}`);
      }
    }
    const caption = richTextToPlain(content.caption).trim();
    const alt = escapeLabel(caption || fileNameFromUrl(url) || 'image');
    return `![${alt}](${markdownUrl(target)})`;
  });

  for (const type of FILE_BLOCK_TYPES) {
    n2m.setCustomTransformer(type, async (block) => {
      const content = block[type];
      if (!content) return '';
      const { url, isFile } = resolveFileUrl(content);
      if (!url) return '';

      let target = url;
      if (isFile) {
        try {
          const rawName = content.name || '';
          const baseName = rawName ? rawName.replace(/\.[A-Za-z0-9]{1,8}$/, '') : type;
          target = await downloadAsset(fetchFn, url, ctx, {
            name: content.name,
            baseName,
            fallbackExt: DEFAULT_EXT_BY_TYPE[type] || '.bin',
          });
        } catch (err) {
          console.warn(`  附件下载失败，保留远程链接：${err.message}`);
        }
      }
      const caption = richTextToPlain(content.caption).trim() || content.name || type;
      return `[${escapeLabel(caption)}](${markdownUrl(target)})`;
    });
  }

  return n2m;
}


async function queryDataSource(notion, dataSourceId) {
  const results = await collectPaginatedAPI(notion.dataSources.query, {
    data_source_id: dataSourceId,
  });
  return results.filter((item) => item && item.object === 'page');
}


function pageExportInfo(pages) {
  if (!pages.length) return { exportTitle: 'notion-export', exportId: 'export' };
  const meta = extractMeta(pages[0]);
  return {
    exportTitle: meta.title || 'notion-export',
    exportId: stripDashes(pages[0].id) || 'export',
  };
}


async function collectSourceItems(notion) {
  const env = process.env;
  const items = [];
  const seen = new Set();

  const add = (page) => {
    if (!page || page.object !== 'page') return;
    if (page.archived || page.in_trash) return;
    if (seen.has(page.id)) return;
    seen.add(page.id);
    items.push(page);
  };

  if (env.NOTION_DATA_SOURCE_ID) {
    for (const page of await queryDataSource(notion, env.NOTION_DATA_SOURCE_ID)) add(page);
    return {
      pages: items,
      exportTitle: 'notion-export',
      exportId: stripDashes(env.NOTION_DATA_SOURCE_ID) || 'export',
    };
  }

  if (env.NOTION_DATABASE_ID) {
    const database = await notion.databases.retrieve({ database_id: env.NOTION_DATABASE_ID });
    const dataSources = database.data_sources || [];
    if (!dataSources.length) {
      throw new Error(
        '该数据库没有可用的 data source，请检查 NOTION_DATABASE_ID，或直接设置 NOTION_DATA_SOURCE_ID',
      );
    }
    for (const source of dataSources) {
      for (const page of await queryDataSource(notion, source.id)) add(page);
    }
    return {
      pages: items,
      exportTitle: richTextToPlain(database.title).trim() || 'notion-export',
      exportId: stripDashes(env.NOTION_DATABASE_ID) || 'export',
    };
  }

  if (env.NOTION_PAGE_IDS) {
    const ids = env.NOTION_PAGE_IDS.split(/[,，\s]+/)
      .map((id) => id.trim())
      .filter(Boolean);
    for (const pageId of ids) {
      add(await notion.pages.retrieve({ page_id: pageId }));
    }
    return { pages: items, ...pageExportInfo(items) };
  }

  if (env.NOTION_PAGE_ID) {
    add(await notion.pages.retrieve({ page_id: env.NOTION_PAGE_ID }));
    return { pages: items, ...pageExportInfo(items) };
  }

  throw new Error(
    '未配置导出目标：请设置 NOTION_DATABASE_ID、NOTION_DATA_SOURCE_ID、NOTION_PAGE_ID 或 NOTION_PAGE_IDS 之一',
  );
}


function describeError(err) {
  if (!err) return '未知错误';
  const parts = [err.message || String(err)];
  if (err.code) parts.push(`code=${err.code}`);
  if (err.status) parts.push(`status=${err.status}`);
  return parts.join('，');
}


function printHelp() {
  console.log(`用法：
  node scripts/sync_notion.js        直接生成 Zola 的 content/（本地快速预览）
  node scripts/sync_notion.js --doc  导出与 Notion「Markdown & CSV」同构的原始内容到 raw/

环境变量：
  NOTION_TOKEN             必填，Notion Integration Token
  导出目标（四选一，优先级从上到下）：
  NOTION_DATA_SOURCE_ID    直接指定 Data Source ID
  NOTION_DATABASE_ID       博客数据库 ID（推荐）
  NOTION_PAGE_IDS          指定多个页面 ID，逗号/空格分隔
  NOTION_PAGE_ID           指定单个页面 ID
  NOTION_API_VERSION       可选，默认 ${DEFAULT_API_VERSION}
  NOTION_OUTPUT=doc        等价于 --doc
  RAW_DIR                  可选，原始内容目录，默认 raw/（设置了 CONTENT_BRANCH_DIR 时为 <CONTENT_BRANCH_DIR>/raw）
  NOTION_EXPORT_DIR        RAW_DIR 的旧别名
  http_proxy / https_proxy 可选，访问 Notion 与下载附件时使用的代理

支持在项目根目录的 .env 文件中配置以上变量（参考 .env.example）。`);
}


async function convertPage(notion, pageId, ctx, fetchFn) {
  const n2m = createConverter(notion, ctx, fetchFn);
  const blocks = await n2m.pageToMarkdown(pageId);
  const result = n2m.toMarkdownString(blocks);
  return (result.parent || '').trim();
}


async function exportToDoc(notion, source, fetchFn) {
  const pages = source.pages;
  if (!pages.length) {
    throw new Error('未从 Notion 读取到任何页面，已保留原有 raw 内容');
  }

  const rawDir = getRawDir();
  const stagingRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'notion-raw-'));

  const exportDirName = sanitizeFileName(source.exportTitle);
  const exportSubdir = path.join(stagingRoot, exportDirName);
  fs.mkdirSync(exportSubdir, { recursive: true });

  const csvRows = [];
  let exported = 0;
  let failed = 0;

  try {
    for (const page of pages) {
      const meta = extractMeta(page);
      const pageId = stripDashes(page.id);
      const safeTitle = sanitizeFileName(meta.title);
      const mdPath = path.join(exportSubdir, `${safeTitle} ${pageId}.md`);
      const assetDir = path.join(exportSubdir, safeTitle);
      const ctx = {
        mode: 'doc',
        outDir: assetDir,
        linkPrefix: safeTitle,
        assets: new Map(),
        usedNames: new Set(),
        baseCounts: new Map(),
      };

      let body = '';
      try {
        body = await convertPage(notion, page.id, ctx, fetchFn);
      } catch (err) {
        failed += 1;
        fs.rmSync(assetDir, { recursive: true, force: true });
        console.warn(`导出失败：${meta.title}（${describeError(err)}）`);
        continue;
      }

      fs.writeFileSync(mdPath, pageMetaBlock(meta) + '\n\n' + body + '\n', 'utf8');
      csvRows.push({
        title: meta.title,
        date: meta.date,
        slug: meta.slugRaw,
        status: meta.statusLabel,
        summary: meta.summary,
        tags: meta.tags.join(', '),
        type: meta.typeLabel,
      });
      exported += 1;
      console.log(`  ✓ ${meta.title} -> raw/${path.relative(stagingRoot, mdPath).split(path.sep).join('/')}`);
    }

    const csvPath = path.join(stagingRoot, `${exportDirName} ${source.exportId}_all.csv`);
    writeAllCsv(csvPath, csvRows);

    if (failed) {
      throw new Error(
        `有 ${failed} 个页面导出失败，已保留原有 raw 内容（${rawDir}），请检查上方日志。`,
      );
    }

    const stats = syncDirectory(stagingRoot, rawDir);
    console.log(`导出完成：${exported}/${pages.length} 篇内容`);
    console.log(`原始内容目录：${rawDir}（${formatSyncStats(stats)}）`);
    console.log('接下来执行：node scripts/import_notion.js');
  } finally {
    fs.rmSync(stagingRoot, { recursive: true, force: true });
  }
}


async function writeToContent(notion, source, fetchFn) {
  const pages = source.pages;
  writeBaseContent();

  const usedSlugs = new Set();
  let imported = 0;
  let failed = 0;

  for (const page of pages) {
    const meta = extractMeta(page);
    const pageId = stripDashes(page.id);
    const slug = resolveSlug({
      title: meta.title,
      slugValue: meta.slugRaw,
      pageId,
      slugs: SLUGS,
      usedSlugs,
    });
    if (!slug) {
      console.warn(`跳过（无 slug）：${meta.title}`);
      continue;
    }

    const outDir = path.join(getContentDir(), meta.pageType !== 'page' ? 'blog' : '', slug);
    fs.mkdirSync(outDir, { recursive: true });
    const ctx = { mode: 'content', outDir, counter: 0, assets: new Map() };

    let body = '';
    try {
      body = await convertPage(notion, page.id, ctx, fetchFn);
    } catch (err) {
      failed += 1;
      fs.rmSync(outDir, { recursive: true, force: true });
      console.warn(`导出失败：${meta.title}（${describeError(err)}）`);
      continue;
    }

    const front = pageFrontMatter({
      title: meta.title,
      date: meta.date,
      summary: meta.summary,
      draft: meta.draft,
      tags: meta.tags,
      series: meta.series,
    });
    fs.writeFileSync(path.join(outDir, 'index.md'), front + '\n\n' + body + '\n', 'utf8');
    imported += 1;
    console.log(
      `  ✓ ${meta.title}${meta.draft ? '（草稿）' : ''} -> ${path.relative(ROOT, path.join(outDir, 'index.md'))}`,
    );
  }

  console.log(`导出完成：${imported}/${pages.length} 篇内容`);
  console.log(`内容目录：${getContentDir()}`);
  if (failed) {
    console.error(`有 ${failed} 个页面导出失败，请检查上方日志。`);
    process.exitCode = 1;
  }
}


async function main() {
  if (process.argv.includes('--help') || process.argv.includes('-h')) {
    printHelp();
    return;
  }

  loadProjectEnv();

  const token = process.env.NOTION_TOKEN || process.env.NOTION_API_KEY || '';
  if (!token) {
    console.error('缺少环境变量 NOTION_TOKEN（或 NOTION_API_KEY）。');
    console.error('请先创建 Notion Integration 并授权给目标页面/数据库，再设置 Token。');
    process.exitCode = 1;
    return;
  }

  const hasTarget =
    process.env.NOTION_DATA_SOURCE_ID ||
    process.env.NOTION_DATABASE_ID ||
    process.env.NOTION_PAGE_IDS ||
    process.env.NOTION_PAGE_ID;
  if (!hasTarget) {
    console.error(
      '缺少导出目标：请设置 NOTION_DATABASE_ID、NOTION_DATA_SOURCE_ID、NOTION_PAGE_ID 或 NOTION_PAGE_IDS 之一。',
    );
    process.exitCode = 1;
    return;
  }

  const fetchFn = createFetch();
  const notion = new Client({
    auth: token,
    notionVersion: process.env.NOTION_API_VERSION || DEFAULT_API_VERSION,
    fetch: fetchFn,
  });

  console.log('正在从 Notion 读取页面列表...');
  const source = await collectSourceItems(notion);
  const pages = source.pages;
  console.log(`共找到 ${pages.length} 个页面，开始导出...`);

  const docMode =
    process.argv.includes('--doc') ||
    String(process.env.NOTION_OUTPUT || '').toLowerCase() === 'doc';

  if (docMode) {
    await exportToDoc(notion, source, fetchFn);
  } else {
    await writeToContent(notion, source, fetchFn);
  }
}


if (require.main === module) {
  main().catch((err) => {
    console.error(`同步失败：${describeError(err)}`);
    process.exitCode = 1;
  });
}

module.exports = {
  extractMeta,
  propertyText,
  propertyList,
  sanitizeFileName,
  pageMetaBlock,
  writeAllCsv,
  createFetch,
  downloadAsset,
  createConverter,
  collectSourceItems,
  exportToDoc,
  writeToContent,
  syncPages: main,
};
