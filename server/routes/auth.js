const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('../db')
const { auth, JWT_SECRET } = require('../middleware/auth')
const { generateId, nowISO } = require('../utils')

// 注册
router.post('/register', (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ code: 400, message: '用户名和密码不能为空' })
  }
  if (username.trim().length < 2) {
    return res.status(400).json({ code: 400, message: '用户名至少 2 个字符' })
  }
  if (password.length < 6) {
    return res.status(400).json({ code: 400, message: '密码至少 6 个字符' })
  }

  // 检查未删除的用户中是否已存在
  const existing = db.prepare('SELECT id FROM users WHERE username = ? AND deleted = 0').get(username.trim())
  if (existing) {
    return res.status(400).json({ code: 400, message: '用户名已存在' })
  }

  const passwordHash = bcrypt.hashSync(password, 10)
  const id = generateId()
  db.prepare('INSERT INTO users (id, username, password_hash, created_at) VALUES (?, ?, ?, ?)').run(
    id,
    username.trim(),
    passwordHash,
    nowISO()
  )

  const token = jwt.sign({ id, username: username.trim() }, JWT_SECRET, {
    expiresIn: '7d',
  })

  res.json({
    code: 200,
    data: {
      token,
      user: { id, username: username.trim(), avatar: '' },
    },
  })
})

// 登录
router.post('/login', (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ code: 400, message: '用户名和密码不能为空' })
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ? AND deleted = 0').get(username.trim())
  if (!user) {
    return res.status(400).json({ code: 400, message: '用户名或密码错误' })
  }

  const valid = bcrypt.compareSync(password, user.password_hash)
  if (!valid) {
    return res.status(400).json({ code: 400, message: '用户名或密码错误' })
  }

  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: '7d',
  })

  res.json({
    code: 200,
    data: {
      token,
      user: { id: user.id, username: user.username, avatar: user.avatar || '' },
    },
  })
})

// 获取当前用户信息
router.get('/me', auth, (req, res) => {
  const user = db.prepare('SELECT id, username, avatar FROM users WHERE id = ? AND deleted = 0').get(req.user.id)
  if (!user) {
    return res.status(401).json({ code: 401, message: '用户不存在或已被删除' })
  }
  res.json({ code: 200, data: user })
})

module.exports = router
