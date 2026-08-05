const express = require('express')
const router = express.Router()
const db = require('../db')
const { auth } = require('../middleware/auth')
const { generateId, nowISO } = require('../utils')

// 获取分类列表（含各分类图标数量 + 未分类数量，过滤已删除）
router.get('/', (req, res) => {
  const categories = db.prepare(`
    SELECT c.id, c.name, COUNT(i.id) AS icon_count
    FROM categories c
    LEFT JOIN icons i ON i.category_id = c.id AND i.deleted = 0
    WHERE c.deleted = 0
    GROUP BY c.id
    ORDER BY c.created_at ASC
  `).all()

  const uncategorizedCount = db.prepare(
    'SELECT COUNT(*) AS cnt FROM icons WHERE category_id IS NULL AND deleted = 0'
  ).get().cnt

  res.json({
    code: 200,
    data: {
      categories,
      uncategorizedCount,
      total: db.prepare('SELECT COUNT(*) AS cnt FROM icons WHERE deleted = 0').get().cnt,
    },
  })
})

// 新增分类（需登录）
router.post('/', auth, (req, res) => {
  const { name } = req.body
  if (!name || !name.trim()) {
    return res.status(400).json({ code: 400, message: '分类名称不能为空' })
  }
  try {
    const id = generateId()
    db.prepare('INSERT INTO categories (id, name, created_at) VALUES (?, ?, ?)').run(id, name.trim(), nowISO())
    res.json({ code: 200, data: { id, name: name.trim() } })
  } catch (e) {
    return res.status(400).json({ code: 400, message: '分类名称已存在' })
  }
})

// 编辑分类（需登录）
router.put('/:id', auth, (req, res) => {
  const { id } = req.params
  const { name } = req.body
  if (!name || !name.trim()) {
    return res.status(400).json({ code: 400, message: '分类名称不能为空' })
  }
  const result = db.prepare('UPDATE categories SET name = ? WHERE id = ? AND deleted = 0').run(name.trim(), id)
  if (result.changes === 0) {
    return res.status(404).json({ code: 404, message: '分类不存在' })
  }
  res.json({ code: 200, message: '更新成功' })
})

// 删除分类（伪删除，需登录）
router.delete('/:id', auth, (req, res) => {
  const { id } = req.params
  // 将该分类下的图标设为未分类
  db.prepare('UPDATE icons SET category_id = NULL WHERE category_id = ? AND deleted = 0').run(id)
  // 伪删除分类
  const result = db.prepare('UPDATE categories SET deleted = 1 WHERE id = ? AND deleted = 0').run(id)
  if (result.changes === 0) {
    return res.status(404).json({ code: 404, message: '分类不存在' })
  }
  res.json({ code: 200, message: '删除成功' })
})

module.exports = router
