#!/usr/bin/env node
/**
 * 一键构建：Notion 增量同步到 raw/ → 导入临时 content/ → Zola 构建 → 增量同步到 html/。
 *
 * 用法：
 *   node scripts/build_site.js            从 Notion 同步原始内容并构建
 *   node scripts/build_site.js --no-sync  跳过 Notion 同步，直接用现有 raw/ 构建
 *
 * 环境变量：
 *   CONTENT_BRANCH_DIR  内容分支工作区目录（包含 raw/ 与 html/）
 *   RAW_DIR             覆盖原始内容目录（默认 raw/ 或 <CONTENT_BRANCH_DIR>/raw）
 *   HTML_DIR            覆盖 HTML 输出目录（默认 html/ 或 <CONTENT_BRANCH_DIR>/html）
 *   ZOLA_BIN            zola 可执行文件，默认 zola
 *   SITE_BASE_URL       可选，传给 zola build --base-url 覆盖 zola.toml 的 base_url
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const {
  ROOT,
  loadProjectEnv,
  getRawDir,
  getContentDir,
  getHtmlDir,
  listRelativeFiles,
  syncDirectory,
  formatSyncStats,
} = require('./lib/common');


function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: ROOT,
    stdio: 'inherit',
    env: process.env,
  });
  if (result.error) {
    throw new Error(`执行失败：${command} ${args.join(' ')}（${result.error.message}）`);
  }
  if (result.status !== 0) {
    throw new Error(`命令退出码 ${result.status}：${command} ${args.join(' ')}`);
  }
}


function printHelp() {
  console.log(`用法：
  node scripts/build_site.js            从 Notion 同步原始内容到 raw/ 并构建 html/
  node scripts/build_site.js --no-sync  跳过 Notion 同步，直接用现有 raw/ 构建

环境变量：
  CONTENT_BRANCH_DIR  内容分支工作区目录（<dir>/raw 与 <dir>/html）
  RAW_DIR             覆盖原始内容目录，默认 raw/
  HTML_DIR            覆盖 HTML 输出目录，默认 html/
  ZOLA_BIN            zola 可执行文件，默认 zola
  SITE_BASE_URL       可选，覆盖 zola.toml 的 base_url`);
}


function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    printHelp();
    return;
  }

  loadProjectEnv();

  const rawDir = getRawDir();
  const htmlDir = getHtmlDir();
  const zolaBin = process.env.ZOLA_BIN || 'zola';
  const skipSync = args.includes('--no-sync');

  console.log(`源码目录：${ROOT}`);
  console.log(`原始内容目录：${rawDir}`);
  console.log(`临时内容目录：${getContentDir()}`);
  console.log(`HTML 输出目录：${htmlDir}`);

  if (skipSync) {
    console.log('\n[1/3] 已跳过 Notion 同步（--no-sync）');
  } else {
    console.log('\n[1/3] 从 Notion 增量更新原始内容...');
    run(process.execPath, [path.join(__dirname, 'sync_notion.js'), '--doc']);
  }

  const hasCsv = listRelativeFiles(rawDir).some((rel) => rel.endsWith('_all.csv'));
  if (!hasCsv) {
    throw new Error(
      `未找到原始内容：${rawDir} 下没有 *_all.csv，请检查 Notion 同步与 RAW_DIR/CONTENT_BRANCH_DIR 配置。`,
    );
  }

  console.log('\n[2/3] 导入原始内容到临时 content/ ...');
  run(process.execPath, [path.join(__dirname, 'import_notion.js')]);

  console.log('\n[3/3] 构建 HTML 并增量同步到 html/ ...');
  const stagingDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zola-build-'));
  try {
    const buildArgs = ['build', '--force', '--output-dir', stagingDir];
    if (process.env.SITE_BASE_URL) buildArgs.push('--base-url', process.env.SITE_BASE_URL);
    run(zolaBin, buildArgs);

    const stats = syncDirectory(stagingDir, htmlDir);
    console.log(`HTML 已同步：${htmlDir}（${formatSyncStats(stats)}）`);
  } finally {
    fs.rmSync(stagingDir, { recursive: true, force: true });
  }

  console.log('\n构建完成。');
}


try {
  main();
} catch (err) {
  console.error(`\n构建失败：${err.message}`);
  process.exitCode = 1;
}
