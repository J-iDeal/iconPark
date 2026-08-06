# Icon Park 项目记忆

## 项目概述
- **名称**：IconPark 图标管理平台
- **定位**：高效管理、在线配置、批量导出图标资源的团队协作工具
- **路径**：`d:\000AAAAAA\.AI项目\2.Icon-Park`

## 技术栈
| 层级 | 技术 |
|------|------|
| 前端 | Vue 3 + Vite 4 + Element Plus + Vue Router 4 + Axios + JSZip |
| 后端 | Express.js（端口 3000） |
| 数据库 | SQLite（better-sqlite3，WAL 模式） |
| 认证 | JWT（jsonwebtoken + bcryptjs） |

## 项目结构
```
Icon-Park/
├── package.json              # 根依赖（element-plus, vue-router）
├── server/                   # 后端
│   ├── index.js              # Express 入口（端口 3000，托管 web/dist）
│   ├── db.js                 # SQLite 初始化（建表 + 种子数据 + 迁移）
│   ├── utils.js              # generateId / nowISO / parseTags
│   ├── middleware/auth.js    # JWT 认证中间件
│   └── routes/
│       ├── auth.js           # 注册/登录/获取当前用户
│       ├── icons.js          # 图标 CRUD + 单/批量上传 SVG
│       └── categories.js     # 分类 CRUD
└── web/                      # 前端
    ├── vite.config.js
    └── src/
        ├── main.js / App.vue
        ├── api/index.js / auth.js / http.js
        ├── router/index.js
        ├── stores/
        │   ├── authStore.js
        │   └── iconStore.js       # 全局状态（选中数/总数/配置项）
        ├── pages/
        │   ├── LoginPage.vue      # 登录/注册
        │   ├── HomePage.vue       # 首页入口
        │   ├── IconLibrary.vue    # 图标库（三栏布局）
        │   └── DataMaintenance.vue # 数据维护（图标管理 + 分类管理）
        ├── components/
        │   ├── AppHeader.vue      # 顶部导航 + 批量下载按钮
        │   ├── CategorySidebar.vue # 左侧分类列表
        │   ├── IconGrid.vue       # 中部图标网格（搜索/筛选/新增/批量上传）
        │   ├── IconConfigPanel.vue # 右侧配置面板（大小/粗细/颜色）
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
- 14 个内置图标（首页、用户、设置、搜索、心形、星星、消息、锁、删除、编辑、文件夹、下载、笑脸、哭脸）

## 核心功能
1. **用户认证**：注册/登录/JWT（7天）
2. **图标 CRUD**：新增（粘贴SVG/上传文件）、编辑、删除（伪删除）
3. **批量上传**：多文件上传（上限100），文件名自动解析中英文名
4. **分类管理**：增删改查，删除后图标归为未分类
5. **搜索筛选**：中英文关键词搜索 + 标签搜索 + 分类过滤 + "只看已选"
6. **在线配置**：大小（12-96px）、粗细（1-10px）、颜色（拾色器）
7. **导出复制**：复制SVG/复制Vue代码/复制PNG/下载SVG/下载PNG（均应用配置）
8. **批量打包下载**：多选图标 → 应用配置 → ZIP 下载
9. **数据维护台**：表格视图管理图标和分类

## 图标配置应用逻辑
- `applyConfig()` 函数替换 SVG 的 width/height/stroke-width/stroke/fill 属性
- 配置存储在 `iconStore.config`（size: 48, strokeWidth: 4, color: '#00d4ff'）

## 部署方式
- 生产环境：后端 Express 直接托管 `web/dist` 静态文件，SPA fallback
- 开发环境：`server/` 运行 `npm run dev`（带 --watch），`web/` 运行 `npm run dev`（Vite）
