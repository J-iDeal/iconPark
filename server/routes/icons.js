const express = require('express')
const router = express.Router()
const multer = require('multer')
const db = require('../db')
const { auth } = require('../middleware/auth')
const { generateId, nowISO, parseTags, normalizeSvg } = require('../utils')

const upload = multer({ storage: multer.memoryStorage() })

// multer 默认用 latin1 解码文件名，中文会乱码，转回 utf-8
function decodeFileName(name) {
    return Buffer.from(name, 'latin1').toString('utf8')
}

// 获取图标列表（支持分类过滤、关键词搜索，过滤已删除）
router.get('/', (req, res) => {
    const { category_id, keyword } = req.query

    let sql = 'SELECT * FROM icons WHERE deleted = 0'
    const params = []

    if (category_id) {
        if (category_id === 'uncategorized') {
            sql += ' AND category_id IS NULL'
        } else {
            sql += ' AND category_id = ?'
            params.push(category_id)
        }
    }

    if (keyword && keyword.trim()) {
        const kw = `%${keyword.trim()}%`
        sql += ' AND (name_zh LIKE ? OR name_en LIKE ? OR EXISTS (SELECT 1 FROM json_each(icons.tags) WHERE value LIKE ?))'
        params.push(kw, kw, kw)
    }

    sql += ' ORDER BY created_at DESC'

    const icons = db.prepare(sql).all(...params)
    const total = db.prepare('SELECT COUNT(*) AS cnt FROM icons WHERE deleted = 0').get().cnt

    res.json({ code: 200, data: { icons, total } })
})

// 获取单个图标
router.get('/:id', (req, res) => {
    const icon = db.prepare('SELECT * FROM icons WHERE id = ? AND deleted = 0').get(req.params.id)
    if (!icon) {
        return res.status(404).json({ code: 404, message: '图标不存在' })
    }
    res.json({ code: 200, data: icon })
})

// 新增图标（需登录）
router.post('/', auth, (req, res) => {
    const { name_zh, name_en, tags, svg_content, category_id } = req.body
    if (!name_zh || !name_zh.trim()) {
        return res.status(400).json({ code: 400, message: '图标中文名称不能为空' })
    }
    if (!svg_content || !svg_content.trim()) {
        return res.status(400).json({ code: 400, message: 'SVG 内容不能为空' })
    }
    const id = generateId()
    db.prepare(
        'INSERT INTO icons (id, name_zh, name_en, tags, svg_content, category_id, uploader_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, name_zh.trim(), (name_en || '').trim(), parseTags(tags), normalizeSvg(svg_content.trim()), category_id || null, req.user.id, nowISO())

    res.json({
        code: 200,
        data: { id, name_zh: name_zh.trim() },
    })
})

// 编辑图标（需登录）
router.put('/:id', auth, (req, res) => {
    const { id } = req.params
    const { name_zh, name_en, tags, svg_content, category_id } = req.body

    const existing = db.prepare('SELECT * FROM icons WHERE id = ? AND deleted = 0').get(id)
    if (!existing) {
        return res.status(404).json({ code: 404, message: '图标不存在' })
    }

    db.prepare(
        'UPDATE icons SET name_zh = ?, name_en = ?, tags = ?, svg_content = ?, category_id = ? WHERE id = ? AND deleted = 0'
    ).run(
        (name_zh || existing.name_zh).trim(),
        (name_en ?? existing.name_en).trim(),
        tags !== undefined ? parseTags(tags) : (existing.tags || '[]'),
        svg_content ? normalizeSvg(svg_content.trim()) : existing.svg_content,
        category_id !== undefined ? category_id : existing.category_id,
        id
    )

    res.json({ code: 200, message: '更新成功' })
})

// 删除图标（伪删除，需登录）
router.delete('/:id', auth, (req, res) => {
    const result = db.prepare('UPDATE icons SET deleted = 1 WHERE id = ? AND deleted = 0').run(req.params.id)
    if (result.changes === 0) {
        return res.status(404).json({ code: 404, message: '图标不存在' })
    }
    res.json({ code: 200, message: '删除成功' })
})

// 上传 SVG 文件新增图标（需登录）
router.post('/upload', auth, upload.single('file'), (req, res) => {
    const { name_zh, name_en, tags, category_id } = req.body
    if (!name_zh || !name_zh.trim()) {
        return res.status(400).json({ code: 400, message: '图标中文名称不能为空' })
    }
    if (!req.file) {
        return res.status(400).json({ code: 400, message: '请上传 SVG 文件' })
    }
    if (req.file.mimetype !== 'image/svg+xml') {
        return res.status(400).json({ code: 400, message: '仅支持 SVG 格式文件' })
    }
    const svg_content = normalizeSvg(req.file.buffer.toString('utf-8'))
    const id = generateId()

    db.prepare(
        'INSERT INTO icons (id, name_zh, name_en, tags, svg_content, category_id, uploader_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, name_zh.trim(), (name_en || '').trim(), parseTags(tags), svg_content, category_id || null, req.user.id, nowISO())

    res.json({
        code: 200,
        data: { id, name_zh: name_zh.trim() },
    })
})

// 批量上传 SVG 文件（需登录）
router.post('/upload-batch', auth, upload.array('files', 100), (req, res) => {
    const { category_id } = req.body
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ code: 400, message: '请选择 SVG 文件' })
    }

    const results = []
    const errors = []
    const insertStmt = db.prepare(
        'INSERT INTO icons (id, name_zh, name_en, tags, svg_content, category_id, uploader_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    )

    const insertBatch = db.transaction(() => {
        for (const file of req.files) {
            if (file.mimetype !== 'image/svg+xml') {
                errors.push({ name: file.originalname, message: '非 SVG 格式，已跳过' })
                continue
            }
            try {
                // 从文件名解析名称：去扩展名、下划线/连字符替换为空格、去除首尾空格
                const fname = decodeFileName(file.originalname)
                const rawName = fname.replace(/\.svg$/i, '')
                const cleanName = rawName
                    .replace(/[_-]+/g, ' ')
                    .replace(/\s+/g, ' ')
                    .trim()
                // 如果含中文，中文作 name_zh，cleanName 作 name_en；否则两者相同
                const hasChinese = /[\u4e00-\u9fff]/.test(cleanName)
                const name_zh = cleanName
                const name_en = hasChinese
                    ? cleanName.replace(/[\u4e00-\u9fff]+/g, '').replace(/\s+/g, ' ').trim() || cleanName
                    : cleanName
                const svg_content = normalizeSvg(file.buffer.toString('utf-8'))
                const id = generateId()
                insertStmt.run(id, name_zh, name_en, '[]', svg_content, category_id || null, req.user.id, nowISO())
                results.push({ id, name_zh })
            } catch (e) {
                errors.push({ name: file.originalname, message: '入库失败' })
            }
        }
    })

    try {
        insertBatch()
    } catch (e) {
        return res.status(500).json({ code: 500, message: '批量上传失败' })
    }

    res.json({
        code: 200,
        data: {
            success: results.length,
            fail: errors.length,
            results,
            errors: errors.length > 0 ? errors : undefined,
        },
    })
})

module.exports = router
