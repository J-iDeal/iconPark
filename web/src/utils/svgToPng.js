/**
 * 通过 Canvas 将 SVG 字符串渲染为 PNG Blob
 * @param {string} svgContent - SVG 源代码
 * @param {object} options - 可选：配置颜色、粗细等（为后续批量下载预留）
 * @returns {Promise<Blob>} PNG 格式的 Blob
 */
export function svgToPngBlob(svgContent) {
  return new Promise((resolve, reject) => {
    try {
      const img = new Image()

      // 将 SVG 转为 data URL
      const encoded = encodeURIComponent(svgContent)
      const dataUrl = `data:image/svg+xml;charset=utf-8,${encoded}`

      img.onload = () => {
        // 从 SVG 的 viewBox 解析尺寸（支持单/双引号），默认 48
        const vbMatch = svgContent.match(/viewBox\s*=\s*(["'])([^"']*)\1/)
        let width = 48
        let height = 48
        if (vbMatch) {
          const parts = vbMatch[2].match(/[\d.]+/g)
          if (parts && parts.length >= 4) {
            width = parseFloat(parts[2])
            height = parseFloat(parts[3])
          }
        }

        // 放大 2 倍输出高清 PNG
        const scale = 2
        const canvas = document.createElement('canvas')
        canvas.width = width * scale
        canvas.height = height * scale
        const ctx = canvas.getContext('2d')
        ctx.scale(scale, scale)

        // 白色背景（SVG 本身透明）
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(0, 0, width, height)

        ctx.drawImage(img, 0, 0, width, height)

        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob)
          } else {
            reject(new Error('Canvas 渲染失败'))
          }
        }, 'image/png')
      }

      img.onerror = () => reject(new Error('SVG 加载失败'))
      img.src = dataUrl
    } catch (e) {
      reject(e)
    }
  })
}

/**
 * 下载 Blob 文件
 */
export function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
