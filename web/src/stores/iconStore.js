import { reactive } from 'vue'

// 全局共享状态
export const iconStore = reactive({
  selectedCount: 0,
  totalCount: 0,
  batchDownloadTrigger: 0,

  // 图标配置（临时，不持久化）
  config: {
    size: 48,
    strokeWidth: 4,
    color: '#222222',
  },
})

// 根据配置转换 SVG 内容（用于下载）
export function applyConfig(svgContent, config) {
  let svg = svgContent
  // 替换 <svg> 标签：清除旧的 width/height，写入新尺寸
  svg = svg.replace(/<svg[^>]*/, (match) => {
    let tag = match.replace(/\s(width|height)="[^"]*"/g, '')
    return tag + ` width="${config.size}px" height="${config.size}px"`
  })
  // 替换 stroke-width
  svg = svg.replace(/ stroke-width="[^"]*"/g, ` stroke-width="${config.strokeWidth}"`)
  // 替换 stroke 和 fill 为配置颜色（排除 none 和 stroke-width 等复合属性）
  svg = svg.replace(/ stroke="(?!none)[^"]*"/g, ` stroke="${config.color}"`)
  svg = svg.replace(/ fill="(?!none)[^"]*"/g, ` fill="${config.color}"`)
  return svg
}

// 重置为默认配置
export function resetConfig() {
  iconStore.config.size = 48
  iconStore.config.strokeWidth = 4
  iconStore.config.color = '#00d4ff'
}
