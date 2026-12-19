# Notion 博客（Zola + Void 主题）

Zola `0.23.6` + Void 主题（已中文化）+ Notion API 同步，GitHub Actions 每天晚上 23:00（北京时间）自动构建并增量更新内容分支，`html/` 目录可直接发布到 Vercel。

---

## 1. 分支与目录设计

| 分支 | 作用 | 内容 |
| --- | --- | --- |
| `main` | 源码分支，只放构建相关文件 | `scripts/`、`themes/`、`zola.toml`、`package.json`、`.github/workflows/` 等，**不包含任何博客内容** |
| `content` | 内容分支，由每次构建自动更新 | `raw/` 原始内容 + `html/` 生成的静态站点 |

`content` 分支结构：

```text
content/
├── raw/                        # Notion 原始内容（Markdown & CSV 导出结构）
│   ├── hou的博客/
│   │   ├── <标题> <pageId>.md
│   │   └── <文章标题>/          # 图片、附件
│   └── hou的博客 <exportId>_all.csv
└── html/                       # Zola 构建产物，发布到 Vercel
    ├── index.html
    ├── blog/
    ├── tags/
    └── ...
```

源码分支的 `.gitignore` 已忽略 `content/`、`raw/`、`html/`、`doc/`、`public/`，不会误提交博客内容。

### 构建流程（增量）

```text
Notion API
  └─ scripts/sync_notion.js --doc
       先将全部页面导出到系统临时目录，再增量镜像到 raw/
       （只写入新增/内容变化的文件，删除 Notion 中已移除的文件；导出失败时保留原 raw/）
        └─ scripts/import_notion.js
             raw/ → 构建期临时 content/（已被 git 忽略）
              └─ zola build --output-dir <临时目录>
                   构建产物增量镜像到 html/
                    └─ GitHub Actions 只提交 raw/ 与 html/ 的变化到 content 分支
```

每次构建后，`content` 分支的提交只包含有变化的原始内容与 HTML；两者都没有变化时不产生提交。

---

## 2. 环境准备

| 依赖 | 版本 | 说明 |
| --- | --- | --- |
| Node.js | 18.17+（CI 使用 20） | 运行 `scripts/` 下的同步与构建脚本 |
| Zola | 0.23.6 | 0.23.0 有模板不加载问题，建议固定 0.23.6 |
| Git | - | 管理 `main` 与 `content` 分支 |
| Vercel 账号 | - | 发布 `content` 分支的 `html/` 目录 |

本地安装 Zola 0.23.6（Windows PowerShell）：

```powershell
$ProgressPreference = 'SilentlyContinue'
$zolaZip = Join-Path $env:TEMP 'zola-v0.23.6.zip'
Invoke-WebRequest 'https://github.com/getzola/zola/releases/download/v0.23.6/zola-v0.23.6-x86_64-pc-windows-msvc.zip' -OutFile $zolaZip

$zolaDir = Join-Path $env:TEMP 'zola-v0.23.6'
Expand-Archive $zolaZip $zolaDir -Force

# 当前 PowerShell 会话生效
$env:PATH = "$zolaDir;$env:PATH"
zola --version
```

如果 `zola` 不在 `PATH` 中，可通过环境变量 `ZOLA_BIN` 指定完整路径，例如：

```powershell
$env:ZOLA_BIN = "$env:TEMP\zola-v0.23.6\zola.exe"
```

安装项目依赖：

```powershell
npm install
```

---

## 3. 准备 Notion

1. 打开 <https://www.notion.so/profile/integrations> 创建 Internal Integration，复制 Token（`ntn_` 开头）。
2. 在目标数据库/页面右上角 `...` → `Connect to`，把该 Integration 连接进来，否则 API 会无权限或找不到对象。
3. 数据库 ID 取自页面 URL：`https://www.notion.so/<workspace>/<DATABASE_ID>?v=...`（32 位十六进制，带不带连字符都可以）。
4. 数据库属性建议包含：`title`（标题）、`date`、`slug`、`status`（`Published` / `Draft`）、`tags`、`summary`、`type`（`Post` / `Page`）。缺省会留空；`Draft` 会写成 `draft = true`，构建时自动跳过。

复制 `.env.example` 为 `.env` 并填写（`.env` 已被 git 忽略）：

```dotenv
NOTION_TOKEN=ntn_xxx
NOTION_DATABASE_ID=136d6a9b93e3809889a6c1f0043f811f
# 可选：访问 Notion 与下载附件时使用的代理
# http_proxy=http://127.0.0.1:7897
# https_proxy=http://127.0.0.1:7897
```

导出目标四选一（shell 环境变量优先于 `.env`）：

| 变量 | 作用 |
| --- | --- |
| `NOTION_DATABASE_ID` | 导出整个数据库（推荐） |
| `NOTION_DATA_SOURCE_ID` | 直接指定新版 Data Source ID |
| `NOTION_PAGE_IDS` | 导出多个指定页面，逗号/空格分隔 |
| `NOTION_PAGE_ID` | 导出单个指定页面 |

其它可选变量：`NOTION_API_VERSION`（默认 `2025-09-03`）、`NOTION_API_KEY`（`NOTION_TOKEN` 的别名）。

`raw/` 保留 Notion「Markdown & CSV」导出结构，支持两种来源：

- API 导出（推荐）：`node scripts/sync_notion.js --doc` 生成。
- 手动导出：在 Notion 中选择导出格式 **Markdown & CSV**，把导出目录里的 `hou的博客/` 和 `*_all.csv` 放到 `raw/` 根目录。要求 CSV 以 `_all.csv` 结尾，Markdown 与 CSV 同级或在其子目录中，Markdown 顶部保留 `# 标题` 与 `date:` / `slug:` / `status:` / `tags:` / `summary:` / `type:` 元信息。

---

## 4. 本地构建与预览

脚本路径由环境变量控制：

| 变量 | 作用 | 默认值 |
| --- | --- | --- |
| `CONTENT_BRANCH_DIR` | 内容分支工作区目录，其下为 `raw/` 与 `html/` | 未设置 |
| `RAW_DIR` | 原始内容目录 | `raw/`（设置 `CONTENT_BRANCH_DIR` 时为 `<CONTENT_BRANCH_DIR>/raw`） |
| `HTML_DIR` | HTML 输出目录 | `html/`（设置 `CONTENT_BRANCH_DIR` 时为 `<CONTENT_BRANCH_DIR>/html`） |
| `SITE_BASE_URL` | 覆盖 `zola.toml` 的 `base_url` | 未设置，使用 `zola.toml` |
| `ZOLA_BIN` | zola 可执行文件 | `zola` |

常用命令：

```powershell
# 只从 Notion 增量更新原始内容到 raw/
npm run sync

# 完整构建：Notion → raw/ → 临时 content/ → html/
npm run build

# 跳过 Notion 同步，直接用现有 raw/ 构建 html/
npm run build:local

# 本地预览（先生成 content/，例如跑过 build 或 build:local）
npm run serve
```

本地同时管理两个分支时，推荐用 `git worktree` 把 `content` 分支检出到旁边目录（不要直接在源码分支里改 `raw/` 与 `html/`）：

```powershell
git worktree add ..\notion_blog-content content
$env:CONTENT_BRANCH_DIR = '..\notion_blog-content'
npm run build
```

> 如果 `content` 分支还不存在，先在 GitHub 上运行一次 workflow（`workflow_dispatch`）即可自动创建，或参考下一节的初始内容分支。

---

## 5. GitHub Actions 定时构建

工作流位于 `.github/workflows/build.yml`：

- **触发时间**：每天北京时间 **23:00**。GitHub Actions cron 使用 UTC，对应 `cron: '0 15 * * *'`（UTC 15:00）。
- **手动触发**：仓库 Actions 页面选择 `Build blog` → `Run workflow`。
- **权限**：`contents: write`，使用自动提供的 `GITHUB_TOKEN` 推送 `content` 分支。
- **首次运行**：远端没有 `content` 分支时会自动创建；之后每次基于远端 `content` 分支工作。
- **保护**：若 Notion 导出有页面失败，脚本不会覆盖现有 `raw/` 并以非零状态退出，避免把不完整内容提交到内容分支。

在 GitHub 仓库配置 Secrets（`Settings → Secrets and variables → Actions`）：

| 名称 | 必需 | 说明 |
| --- | --- | --- |
| `NOTION_TOKEN` | 是 | Notion Integration Token |
| `NOTION_DATABASE_ID` | 四选一 | 博客数据库 ID（也可配成 Variables） |
| `NOTION_DATA_SOURCE_ID` | 四选一 | Data Source ID |
| `NOTION_PAGE_IDS` | 四选一 | 多个页面 ID |
| `NOTION_PAGE_ID` | 四选一 | 单个页面 ID |
| `HTTP_PROXY` / `HTTPS_PROXY` | 否 | 访问 Notion 与下载附件时的代理 |

可选 Variables：

| 名称 | 说明 |
| --- | --- |
| `SITE_BASE_URL` | 覆盖 `zola.toml` 的 `base_url`（例如 Vercel 域名） |
| `NOTION_API_VERSION` | 默认 `2025-09-03` |

本地初始化仓库并推送源码分支（如尚未推送）：

```powershell
git add -A
git commit -m "chore: init source branch"
git push -u origin main
```

`content` 分支可以由 workflow 首次运行时创建，也可以本地初始化后推送。如果本地已经存在已初始化的 `content` 分支（例如由旧数据迁移生成），直接推送即可：

```powershell
git push -u origin content
```

需要从零初始化时：

```powershell
# 假设已经把内容放到 raw/ 与 html/（例如从旧数据迁移）
git worktree add ..\notion_blog-content -b content
# 把 raw/ 与 html/ 放入 ..\notion_blog-content 后：
git -C ..\notion_blog-content add -A
git -C ..\notion_blog-content commit -m "chore: init content branch"
git -C ..\notion_blog-content push -u origin content
```

> Windows 下 `raw/` 里可能存在超过 260 字符的长文件名，本地执行 Git 命令需要时可加 `-c core.longpaths=true`；Linux CI 不受影响。

---

## 6. 发布到 Vercel

在 Vercel 中导入仓库后配置：

| 配置项 | 值 |
| --- | --- |
| Production Branch | `content` |
| Root Directory | `html` |
| Framework Preset | `Other` |
| Build Command | 留空（无需构建） |
| Output Directory | `.`（或留空） |

因为 `html/` 已经是纯静态产物，Vercel 直接发布即可。每次 Actions 构建更新 `content` 分支的 `html/` 后，Vercel 会自动重新部署。

同时把 `zola.toml` 里的 `base_url` 改成真实访问域名（结尾保留 `/`），或在 GitHub Variables / 本地环境变量中设置 `SITE_BASE_URL`，否则 RSS、站点地图和绝对链接会指向 `https://example.com/`。

---

## 7. 脚本说明

| 脚本 / 命令 | 作用 |
| --- | --- |
| `scripts/sync_notion.js --doc`（`npm run sync`） | 从 Notion 增量更新 `raw/` |
| `scripts/sync_notion.js`（`npm run sync:direct`） | 直接从 Notion 生成临时 `content/`（本地快速预览用） |
| `scripts/import_notion.js`（`npm run import`） | 把 `raw/` 转换为 `content/` |
| `scripts/build_site.js`（`npm run build`） | 一键同步 + 导入 + Zola 构建 + 增量同步 `html/` |
| `scripts/build_site.js --no-sync`（`npm run build:local`） | 跳过 Notion 同步，直接用现有 `raw/` 构建 |
| `scripts/site.config.js` | `SLUGS`（标题到 slug 的自定义映射）与 `BLOG_INDEX`（归档分页） |

导入规则：

- `type: Page` 生成根目录页面（如 `/about/`），`type: Post` 生成 `/blog/<slug>/`。
- 首页与归档页默认按发布日期倒序排列（最新文章在前）。
- 文章必须是 `index.md` + 同目录资源结构，脚本会把图片/附件重命名为 `asset-01.png` 等并改写相对链接。
- 中文日期会转成 `2024-11-19`，标签写入 Zola 0.23 要求的 `[taxonomies]` 段。
- 新文章标题不在 `SLUGS` 中时，优先使用 Notion/CSV 里的 `slug`，再不行用页面 ID 生成 `post-xxxxxxxxxxxx`。

---

## 8. 常见问题

| 现象 | 原因与处理 |
| --- | --- |
| Actions 到点没跑或延迟 | schedule 使用 UTC；北京时间 23:00 = UTC 15:00。GitHub 定时任务在高峰期可能延迟几分钟到几十分钟 |
| Actions 报缺少 `NOTION_TOKEN` 或导出目标 | 检查 Secrets/Variables 配置，以及 Integration 是否已连接目标数据库 |
| Actions 推送 `content` 分支失败 | 确认仓库 `Settings → Actions → General` 的 Workflow permissions 允许 Read and write，工作流已声明 `permissions: contents: write` |
| `npm run sync` 报 `API token is invalid` | 检查 `NOTION_TOKEN`，并确认 Integration 已连接目标数据库/页面 |
| `npm run sync` 报 404 / `object_not_found` | 数据库/页面 ID 填错，或 Integration 未被授权访问该对象 |
| 下载图片/附件失败 | 当前网络无法访问 Notion 文件地址，设置 `http_proxy` / `https_proxy` 后重试；失败时现有 `raw/` 不会被覆盖 |
| 构建报 `未找到原始内容` | `raw/` 下没有 `*_all.csv`：先执行 `npm run sync`，或检查 `RAW_DIR` / `CONTENT_BRANCH_DIR` 是否指向了正确的目录 |
| 页面显示 Zola 默认欢迎页 | 使用了 Zola 0.23.0，换 0.23.6 |
| 标签页/分页没生成或分页按钮英文 | front matter 需要 `[taxonomies]`；`zola.toml` 中 `default_language = "zh"`，主题模板已含中文文案 |
| 局域网其他机器访问不了 `npm run serve` | `serve` 已加 `--interface 0.0.0.0`，仍不行时检查防火墙是否放行 8000 端口 |
| 站点链接指向 `example.com` | 修改 `zola.toml` 的 `base_url` 或设置 `SITE_BASE_URL` |
