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
  // 注入 CSS 样式，覆盖所有形状元素的颜色和描边粗细
  // 保留 fill="none" / stroke="none" 的元素不受颜色覆盖
  const styleTag = `<style>
    svg path, svg circle, svg rect, svg line,
    svg polyline, svg ellipse, svg polygon {
      stroke: ${config.color};
      fill: ${config.color};
      stroke-width: ${config.strokeWidth};
    }
    svg [fill="none"] { fill: none; }
    svg [stroke="none"] { stroke: none; }
  </style>`

  let svg = svgContent
  // 替换 <svg> 标签：清除旧的 width/height，写入新尺寸，注入样式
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
