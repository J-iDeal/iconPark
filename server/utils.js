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

module.exports = { generateId, nowISO, parseTags }
