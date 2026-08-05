const Database = require('better-sqlite3')
const path = require('path')
const bcrypt = require('bcryptjs')
const { generateId, nowISO } = require('./utils')

const dbPath = path.join(__dirname, 'iconpark.db')
const db = new Database(dbPath)

// 启用 WAL 模式提升并发性能
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

// 检测旧 schema 并自动迁移（检查 icons 表是否有 deleted 列）
let needMigration = false
try {
  const cols = db.prepare("PRAGMA table_info(icons)").all()
  const hasDeleted = cols.some((c) => c.name === 'deleted')
  if (!hasDeleted) needMigration = true
} catch (e) {
  // 表不存在，首次创建
  needMigration = true
}

if (needMigration) {
  db.exec(`
    DROP TABLE IF EXISTS icons;
    DROP TABLE IF EXISTS categories;
    DROP TABLE IF EXISTS users;
  `)
}

// 建表
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS icons (
    id TEXT PRIMARY KEY,
    name_zh TEXT NOT NULL,
    name_en TEXT DEFAULT '',
    tags TEXT DEFAULT '',
    svg_content TEXT NOT NULL,
    category_id TEXT DEFAULT NULL,
    uploader_id TEXT DEFAULT NULL,
    deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (uploader_id) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    avatar TEXT DEFAULT '',
    deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
`)

// 增量迁移：已有新 schema 但缺少 uploader_id 列时自动添加
try {
  const cols = db.prepare("PRAGMA table_info(icons)").all()
  const hasUploaderId = cols.some((c) => c.name === 'uploader_id')
  if (!hasUploaderId) {
    db.exec('ALTER TABLE icons ADD COLUMN uploader_id TEXT DEFAULT NULL REFERENCES users(id) ON DELETE SET NULL')
  }
  const hasTags = cols.some((c) => c.name === 'tags')
  if (!hasTags) {
    db.exec("ALTER TABLE icons ADD COLUMN tags TEXT DEFAULT ''")
  }
} catch (e) {
  // 表不存在时忽略
}

// 仅在空表时插入种子数据（首次运行）
const catCount = db.prepare('SELECT COUNT(*) AS cnt FROM categories').get()
if (catCount.cnt === 0) {
  const seedAt = nowISO()
  const catIds = [generateId(), generateId(), generateId(), generateId()]

  const insertCat = db.prepare('INSERT INTO categories (id, name, created_at) VALUES (?, ?, ?)')
  insertCat.run(catIds[0], '基础图标', seedAt)
  insertCat.run(catIds[1], '安全类', seedAt)
  insertCat.run(catIds[2], '办公类', seedAt)
  insertCat.run(catIds[3], '表情', seedAt)

  const insertIcon = db.prepare(
    'INSERT INTO icons (id, name_zh, name_en, svg_content, category_id, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  )
  const icons = [
    ['首页', 'home', '<svg viewBox="0 0 48 48" fill="none"><path d="M9 18v24h30V18L24 5 9 18z" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 42V28h8v14" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>', catIds[0]],
    ['用户', 'user', '<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="16" r="8" stroke="currentColor" stroke-width="4"/><path d="M8 42c0-10 7.2-16 16-16s16 6 16 16" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>', catIds[0]],
    ['设置', 'settings', '<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="6" stroke="currentColor" stroke-width="4"/><path d="M24 4v6m0 28v6M4 24h6m28 0h6M9.9 9.9l4.2 4.2m19.8 19.8l4.2 4.2M9.9 38.1l4.2-4.2m19.8-19.8l4.2-4.2" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>', catIds[0]],
    ['搜索', 'search', '<svg viewBox="0 0 48 48" fill="none"><circle cx="22" cy="22" r="9" stroke="currentColor" stroke-width="4"/><path d="M29 29l9 9" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>', catIds[0]],
    ['心形', 'heart', '<svg viewBox="0 0 48 48" fill="none"><path d="M24 42S10 28 10 18C10 13 14 9 19 9c3 0 5 1.5 5 1.5S26 9 29 9c5 0 9 4 9 9 0 10-14 24-14 24z" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>', catIds[0]],
    ['星星', 'star', '<svg viewBox="0 0 48 48" fill="none"><path d="M24 4l5.9 11.9L42 18l-8.7 8.4 2 11.9L24 31.2 12.7 38.3l2-11.9L6 18l12.1-2.1L24 4z" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>', catIds[0]],
    ['消息', 'message', '<svg viewBox="0 0 48 48" fill="none"><path d="M6 10h36v28H6z" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M10 18h14m-14 8h8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>', catIds[1]],
    ['锁', 'lock', '<svg viewBox="0 0 48 48" fill="none"><rect x="10" y="22" width="28" height="22" rx="2" stroke="currentColor" stroke-width="4"/><path d="M16 22V14a8 8 0 0116 0v8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>', catIds[1]],
    ['删除', 'delete', '<svg viewBox="0 0 48 48" fill="none"><path d="M12 14h24M20 14V8h8v6M14 14l2 28h16l2-28" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>', catIds[2]],
    ['编辑', 'edit', '<svg viewBox="0 0 48 48" fill="none"><path d="M32 8l8 8L16 40H8v-8L32 8z" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M26 14l8 8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>', catIds[2]],
    ['文件夹', 'folder', '<svg viewBox="0 0 48 48" fill="none"><path d="M6 12h14l4-4h18v28H6V12z" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>', catIds[2]],
    ['下载', 'download', '<svg viewBox="0 0 48 48" fill="none"><path d="M24 6v28m0 0l-8-8m8 8l8-8M8 38v4h32v-4" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>', catIds[2]],
    ['笑脸', 'smile', '<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="20" stroke="currentColor" stroke-width="4"/><path d="M16 30c2 4 6 6 8 6s6-2 8-6" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="17" cy="18" r="2" fill="currentColor"/><circle cx="31" cy="18" r="2" fill="currentColor"/></svg>', catIds[3]],
    ['哭脸', 'cry', '<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="20" stroke="currentColor" stroke-width="4"/><path d="M16 34c2-6 6-6 8-6s6 0 8 6" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="17" cy="18" r="2" fill="currentColor"/><circle cx="31" cy="18" r="2" fill="currentColor"/></svg>', catIds[3]],
  ]

  const insertManyIcons = db.transaction(() => {
    for (const icon of icons) {
      insertIcon.run(generateId(), ...icon, seedAt)
    }
  })
  insertManyIcons()
}

// 种子用户（默认账号：纪十七 / 123456），仅计数未删除用户
const userCount = db.prepare('SELECT COUNT(*) AS cnt FROM users WHERE deleted = 0').get()
if (userCount.cnt === 0) {
  const passwordHash = bcrypt.hashSync('123456', 10)
  db.prepare('INSERT INTO users (id, username, password_hash, created_at) VALUES (?, ?, ?, ?)').run(
    generateId(), '纪十七', passwordHash, nowISO()
  )
}

module.exports = db
