# Icon Park 项目记忆

## 项目概述
- **名称**：IconPark 图标管理平台
- **定位**：高效管理、在线配置、批量导出图标资源的团队协作工具
- **路径**：`d:\000AAAAAA\.AI项目\2.Icon-Park`

## 技术栈
| 层级 | 技术 |
|------|------|
| 前端 | Vue 3 + Vite 4 + Vue Router 4 + Axios + JSZip（无 Element Plus 组件依赖，全部自建 UI 组件） |
| 后端 | Express.js（端口 3000） |
| 数据库 | SQLite（better-sqlite3，WAL 模式） |
| 认证 | JWT（jsonwebtoken + bcryptjs） |

## 项目结构
```
Icon-Park/
├── project_memory.md         # 本文件
├── package.json              # 根依赖
├── server/                   # 后端
│   ├── index.js              # Express 入口（端口 3000，托管 web/dist）
│   ├── db.js                 # SQLite 初始化（建表 + 种子数据 + 自动迁移）
│   ├── utils.js              # generateId / nowISO / parseTags / normalizeSvg
│   ├── middleware/auth.js    # JWT 认证中间件
│   └── routes/
│       ├── auth.js           # 注册/登录/获取当前用户
│       ├── icons.js          # 图标 CRUD + 单/批量上传（上传时 normalizeSvg）
│       └── categories.js     # 分类 CRUD
└── web/                      # 前端
    ├── vite.config.js
    └── src/
        ├── main.js / App.vue
        ├── api/index.js / auth.js / http.js
        ├── router/index.js
        ├── stores/
        │   ├── authStore.js
        │   └── iconStore.js       # config + perIconSvg + applyConfig()
        ├── pages/
        │   ├── LoginPage.vue      # 登录/注册
        │   ├── HomePage.vue       # 首页入口
        │   ├── IconLibrary.vue    # 图标库 + 批量下载逻辑
        │   └── DataMaintenance.vue # 数据维护（图标管理 + 分类管理表格）
        ├── components/
        │   ├── AppHeader.vue      # 顶部导航（无批量下载按钮）
        │   ├── CategorySidebar.vue # 左侧分类列表
        │   ├── IconGrid.vue       # 中部图标网格（搜索/筛选/新增/批量上传/下拉菜单下载原始数据）
        │   ├── IconConfigPanel.vue # 右侧配置面板（全局Tab + 单图标Tab）
        │   └── ui/                # 通用 UI 组件
        │       ├── AppButton.vue
        │       ├── AppDialog.vue
        │       ├── AppDropdown.vue
        │       ├── AppInput.vue
        │       └── AppLoading.vue
        └── utils/
            ├── message.js         # 消息/确认弹窗
            └── svgToPng.js        # SVG 转 PNG
```

## 数据库结构
- **users**（id, username, password_hash, avatar, deleted, created_at）
- **categories**（id, name, deleted, created_at）
- **icons**（id, name_zh, name_en, tags, svg_content, category_id, uploader_id, deleted, created_at）
- 所有删除均为**伪删除**（deleted 字段）
- 自动 schema 迁移（检测缺失列并 ALTER TABLE）

## 种子数据
- 默认用户：`纪十七` / `123456`
- 4 个分类：基础图标、安全类、办公类、表情
- 14 个内置图标

## SVG 规范化
上传时 `normalizeSvg()` 自动补全属性：
- 缺少 fill → 补 `fill="#222222"`
- 缺少 stroke → 补 `stroke="#000000"`
- 已有属性的不做改动（包括 `fill="none"` / `stroke="none"`）
- POST（粘贴SVG）、单文件上传、批量上传均执行规范化
- PUT（编辑图标元数据）不执行规范化

## 核心功能

### 1. 用户认证
- 注册/登录，JWT 有效期 7 天，bcrypt 加密

### 2. 图标管理
- 新增：粘贴 SVG 代码 或 上传 SVG 文件（上传时自动 fill="#222222" stroke="#000000"）
- 批量上传：最多 100 个 SVG，文件名自动解析中英文名称
- 编辑：修改中英文名、标签、分类（元数据编辑，不改 SVG，通过 DataMaintenance）
- 删除：伪删除

### 3. 分类管理
- 增删改查，删除分类后图标归为未分类

### 4. 搜索筛选
- 中英文关键词搜索 + 标签搜索 + 分类过滤 + "只看已选"

### 5. 颜色配置体系（关键设计）

**核心理念：所有颜色修改均为临时下载时生效，不写入数据库。**

| 功能 | 颜色来源 | 生效时机 | 修改数据库 |
|------|---------|----------|-----------|
| 下拉菜单下载/复制 | 数据库原始 SVG（#222222 / #000000） | 下载时 | 否 |
| 全局配置 Tab | `applyConfig()` 注入 CSS 覆盖颜色 | 批量下载/单独下载 | 否 |
| 单图标配置 Tab | `perIconSvg[iconId]` 内存中的修改后 SVG | 下载 SVG/PNG | 否 |

**IconConfigPanel 双 Tab 设计：**
- **全局配置 Tab**：大小/粗细/颜色滑块 → 批量下载（ZIP）/ 单独下载 SVG/PNG → 应用 `applyConfig()`
- **单图标配置 Tab**：逐元素（path #1, circle #1...）编辑填充色/描边色/粗细 → 下载 SVG/PNG → 使用 `perIconSvg` 内存数据

**iconStore 关键状态：**
- `config { size, strokeWidth, color }` — 全局配置
- `perIconSvg: { [iconId]: modifiedSvgString }` — 单图标临时修改
- `applyConfig(svg, config)` — 注入 `<style>` 标签用 CSS 覆盖 fill/stroke/stroke-width（保留 `fill="none"` / `stroke="none"`）

### 6. 导出/复制
- 下拉菜单：复制 SVG / 复制 Vue 代码 / 复制 PNG / 下载 SVG / 下载 PNG（均使用数据库原始数据）
- 配置面板：批量下载 ZIP / 单独下载 SVG/PNG（应用配置）

### 7. 数据维护
- 图标管理：表格视图，编辑元数据（名称/标签/分类），删除
- 分类管理：新增/编辑/删除

## 部署方式
- 生产环境：后端 Express 直接托管 `web/dist` 静态文件，SPA fallback
- 开发环境：`server/` 运行 `npm run dev`（带 --watch），`web/` 运行 `npm run dev`（Vite）

## 已知限制
- 图标列表无分页，大量图标（5000+）时前端渲染性能会受影响
- 如需支持大数据量，需要后端加分页 + 前端虚拟滚动
