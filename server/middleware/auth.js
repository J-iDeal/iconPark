const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'iconpark_secret_key_2024'

// JWT 鉴权中间件
function auth(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ code: 401, message: '请先登录' })
  }

  const token = authHeader.split(' ')[1]
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.user = decoded // { id, username }
    next()
  } catch (e) {
    return res.status(401).json({ code: 401, message: '登录已过期，请重新登录' })
  }
}

module.exports = { auth, JWT_SECRET }
