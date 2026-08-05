const express = require('express')
const cors = require('cors')
const path = require('path')

const categoriesRouter = require('./routes/categories')
const iconsRouter = require('./routes/icons')
const authRouter = require('./routes/auth')

const app = express()
const PORT = 3000

// 中间件
app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// 路由
app.use('/api/auth', authRouter)
app.use('/api/categories', categoriesRouter)
app.use('/api/icons', iconsRouter)

// 健康检查
app.get('/api/health', (req, res) => {
    res.json({ code: 200, message: 'IconPark API is running' })
})

// 生产环境托管前端静态文件
app.use(express.static(path.join(__dirname, '..', 'web', 'dist')))

// 开发环境下若 dist 不存在则跳过静态文件托管和 fallback
const fs = require('fs')
if (fs.existsSync(path.join(__dirname, '..', 'web', 'dist', 'index.html'))) {
    // 前端 SPA fallback（Express 4 支持 app.use 兜底中间件）
    app.use((req, res) => {
        res.sendFile(path.join(__dirname, '..', 'web', 'dist', 'index.html'))
    })
}

app.listen(PORT, () => {
    console.log(`IconPark server running at http://localhost:${PORT}`)
})
