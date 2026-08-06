import { reactive } from 'vue'

// 全局共享状态
export const iconStore = reactive({
  selectedCount: 0,
  totalCount: 0,

  // 单图标编辑：存储每个图标的临时修改后的 SVG（不持久化到数据库）
  // { [iconId]: modifiedSvgString }
  perIconSvg: {},

  // 全局配置（临时，不持久化）
  config: {
    size: 48,
    strokeWidth: 4,
    color: '#222222',
  },
})

// 根据全局配置转换 SVG 内容（用于下载/复制）
// 覆盖所有填充和描边为配置颜色，因为数据库中的默认值是 #222222 / #000000
export function applyConfig(svgContent, config) {
  const styleTag = `<style>
    svg path, svg circle, svg rect, svg line,
    svg polyline, svg ellipse, svg polygon {
      fill: ${config.color};
      stroke: ${config.color};
      stroke-width: ${config.strokeWidth};
    }
    svg [fill="none"] { fill: none; }
    svg [stroke="none"] { stroke: none; }
  </style>`

  let svg = svgContent
  svg = svg.replace(/<svg[^>]*/, (match) => {
    let tag = match.replace(/\s(width|height)="[^"]*"/g, '')
    return tag + ` width="${config.size}px" height="${config.size}px">${styleTag}`
  })
  return svg
}

// 重置为默认配置
export function resetConfig() {
  iconStore.config.size = 48
  iconStore.config.strokeWidth = 4
  iconStore.config.color = '#00d4ff'
}
