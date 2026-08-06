const crypto = require('crypto')

// 生成18位唯一 ID（时间戳13位 + 随机5位，确保生成顺序可见且不重复）
function generateId() {
  const ts = Date.now().toString()
  const rand = crypto.randomBytes(3).readUIntBE(0, 3).toString().padStart(5, '0').slice(0, 5)
  return ts + rand
}

// 返回当前 UTC ISO 时间字符串
function nowISO() {
  return new Date().toISOString()
}

// 将逗号/空格分隔的标签字符串转为 JSON 数组，如 "share 分享,fx" → ["share","分享","fx"]
function parseTags(input) {
  if (!input || !input.trim()) return '[]'
  const items = input.split(/[,，\s]+/).map((s) => s.trim()).filter(Boolean)
  return JSON.stringify(items)
}

// SVG 形状元素列表
const SHAPE_ELEMENTS = 'path|circle|rect|line|polyline|ellipse|polygon'

// 规范化 SVG：为缺少 fill / stroke 属性的形状元素补上 currentColor
function normalizeSvg(svgContent) {
  let result = svgContent

  // 为缺少 fill 的元素添加 fill="currentColor"
  const fillRegex = new RegExp(`<(${SHAPE_ELEMENTS})([^>]*)>`, 'gi')
  result = result.replace(fillRegex, (match, tag, attrs) => {
    if (/\sfill\s*=/i.test(attrs)) return match
    return `<${tag} fill="currentColor"${attrs}>`
  })

  // 为缺少 stroke 的元素添加 stroke="currentColor"（需要重新匹配，因为上一步修改了内容）
  const strokeRegex = new RegExp(`<(${SHAPE_ELEMENTS})([^>]*)>`, 'gi')
  result = result.replace(strokeRegex, (match, tag, attrs) => {
    if (/\sstroke\s*=/i.test(attrs)) return match
    return `<${tag} stroke="currentColor"${attrs}>`
  })

  return result
}

module.exports = { generateId, nowISO, parseTags, normalizeSvg }
