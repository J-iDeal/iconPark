<script setup>
import { ref, watch, computed } from 'vue'
import { iconStore, resetConfig, applyConfig } from '../stores/iconStore.js'
import { message } from '../utils/message.js'
import { svgToPngBlob, downloadBlob } from '../utils/svgToPng.js'

const props = defineProps({
  selectedIcon: { type: Object, default: null },
  selectedCount: { type: Number, default: 0 },
})

const emit = defineEmits(['data-changed', 'batch-download'])

// ===== Tab 切换 =====
const tab = ref('global')

// ===== 全局配置 =====
const config = iconStore.config

const previewStyle = computed(() => ({
  color: config.color,
  '--icon-size': `${config.size}px`,
  '--stroke-width': `${config.strokeWidth}px`,
}))

// ===== 单图标配置 =====
const elements = ref([])
const elementPreviewSvg = ref('')
let docRef = null

const shapeTags = ['path', 'circle', 'rect', 'line', 'polyline', 'ellipse', 'polygon']

function parseElements(svgContent) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(svgContent, 'image/svg+xml')
  const svgEl = doc.querySelector('svg')
  if (!svgEl) return []
  docRef = doc
  const result = []
  let idx = 0
  function walk(node) {
    for (const child of node.children) {
      if (shapeTags.includes(child.tagName.toLowerCase())) {
        const tag = child.tagName.toLowerCase()
        const fill = child.getAttribute('fill')
        const stroke = child.getAttribute('stroke')
        const sw = child.getAttribute('stroke-width')
        result.push({
          tag, index: idx++,
          ref: child,
          fill: fill || '#222222',
          stroke: stroke || '#000000',
          strokeWidth: sw ? parseFloat(sw) : null,
          origFill: fill,
          origStroke: stroke,
          origStrokeWidth: sw ? parseFloat(sw) : null,
        })
      }
      walk(child)
    }
  }
  walk(svgEl)
  return result
}

watch(() => props.selectedIcon, (icon) => {
  if (icon && icon.svg_content) {
    elements.value = parseElements(icon.svg_content)
    syncToStore()
  } else {
    elements.value = []
    docRef = null
    elementPreviewSvg.value = ''
  }
})

// 将当前 DOM 状态序列化并存入 iconStore
function syncToStore() {
  if (!docRef || !props.selectedIcon) return
  elementPreviewSvg.value = new XMLSerializer().serializeToString(docRef.documentElement)
  iconStore.perIconSvg[props.selectedIcon.id] = elementPreviewSvg.value
}

function onElementChange(el) {
  if (!el.ref) return
  el.ref.setAttribute('fill', el.fill)
  el.ref.setAttribute('stroke', el.stroke)
  if (el.strokeWidth !== null) {
    el.ref.setAttribute('stroke-width', el.strokeWidth)
  } else {
    el.ref.removeAttribute('stroke-width')
  }
  syncToStore()
}

function resetElement(el) {
  if (el.origFill !== null) {
    el.fill = el.origFill; el.ref.setAttribute('fill', el.origFill)
  } else {
    el.fill = '#222222'; el.ref.removeAttribute('fill')
  }
  if (el.origStroke !== null) {
    el.stroke = el.origStroke; el.ref.setAttribute('stroke', el.origStroke)
  } else {
    el.stroke = '#000000'; el.ref.removeAttribute('stroke')
  }
  if (el.origStrokeWidth !== null) {
    el.strokeWidth = el.origStrokeWidth; el.ref.setAttribute('stroke-width', el.origStrokeWidth)
  } else {
    el.strokeWidth = null; el.ref.removeAttribute('stroke-width')
  }
  syncToStore()
}

// ===== 单图标下载（使用临时修改后的 SVG，不应用全局配置） =====
function downloadSingle(type) {
  if (!props.selectedIcon) return
  const modifiedSvg = iconStore.perIconSvg[props.selectedIcon.id] || props.selectedIcon.svg_content
  const baseName = props.selectedIcon.name_en || props.selectedIcon.name_zh || 'icon'
  if (type === 'svg') {
    downloadBlob(new Blob([modifiedSvg], { type: 'image/svg+xml' }), `${baseName}.svg`)
    message.success('下载成功')
  } else {
    svgToPngBlob(modifiedSvg).then((blob) => {
      downloadBlob(blob, `${baseName}.png`)
      message.success('下载成功')
    }).catch(() => {
      message.error('PNG 转换失败')
    })
  }
}

// ===== 全局单图标下载（应用全局配置） =====
function downloadGlobalSingle(type) {
  if (!props.selectedIcon) return
  const baseName = props.selectedIcon.name_en || props.selectedIcon.name_zh || 'icon'
  const configSvg = applyConfig(props.selectedIcon.svg_content, config)
  if (type === 'svg') {
    downloadBlob(new Blob([configSvg], { type: 'image/svg+xml' }), `${baseName}.svg`)
  } else {
    svgToPngBlob(configSvg).then((blob) => {
      downloadBlob(blob, `${baseName}.png`)
    }).catch(() => {
      message.error('PNG 转换失败')
    })
  }
}

const tagLabel = (el) => `${el.tag} #${el.index + 1}`
</script>

<template>
  <div class="config-panel">
    <!-- Tab 切换 -->
    <div class="tab-bar">
      <button :class="['tab-btn', { active: tab === 'global' }]" @click="tab = 'global'">全局配置</button>
      <button :class="['tab-btn', { active: tab === 'single' }]" @click="tab = 'single'">单图标配置</button>
    </div>

    <!-- ==================== 全局配置 ==================== -->
    <template v-if="tab === 'global'">
      <div v-if="!selectedIcon" class="config-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
        <p>选择图标进行配置</p>
      </div>
      <template v-else>
        <div v-if="selectedCount > 0" class="batch-hint">已选 {{ selectedCount }} 个图标</div>
        <div class="config-section">
          <div class="section-label">预览</div>
          <div class="preview-box" :style="previewStyle">
            <div class="preview-svg" v-html="selectedIcon.svg_content"></div>
          </div>
          <div class="preview-name">{{ selectedIcon.name_zh }}</div>
        </div>
        <div class="config-section">
          <div class="section-label">图标大小 <span class="config-value">{{ config.size }}px</span></div>
          <input type="range" class="config-slider" min="12" max="96" step="2" v-model.number="config.size" />
        </div>
        <div class="config-section">
          <div class="section-label">图标粗细 <span class="config-value">{{ config.strokeWidth }}px</span></div>
          <input type="range" class="config-slider" min="1" max="10" step="0.5" v-model.number="config.strokeWidth" />
        </div>
        <div class="config-section">
          <div class="section-label">图标颜色</div>
          <div class="color-row">
            <input type="color" class="color-picker" v-model="config.color" />
            <span class="color-hex">{{ config.color }}</span>
          </div>
        </div>
        <div class="config-section">
          <button class="app-btn app-btn-ghost app-btn-small" style="width:100%" @click="resetConfig">重置配置</button>
        </div>

        <!-- 批量下载 & 单独下载 -->
        <div class="global-actions">
          <button v-if="selectedCount > 1" class="app-btn app-btn-primary app-btn-small" style="width:100%" @click="emit('batch-download')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            批量下载（{{ selectedCount }}）
          </button>
          <div class="action-row">
            <button class="app-btn app-btn-primary app-btn-small" style="flex:1" @click="downloadGlobalSingle('svg')">下载 SVG</button>
            <button class="app-btn app-btn-primary app-btn-small" style="flex:1" @click="downloadGlobalSingle('png')">下载 PNG</button>
          </div>
        </div>
      </template>
    </template>

    <!-- ==================== 单图标配置 ==================== -->
    <template v-if="tab === 'single'">
      <div v-if="!selectedIcon" class="config-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
        <p>选择图标进行配置</p>
      </div>
      <template v-else-if="elements.length > 0">
        <!-- 预览 -->
        <div class="config-section" style="margin-top:16px">
          <div class="section-label">预览</div>
          <div class="preview-box">
            <div class="preview-svg-raw" v-html="elementPreviewSvg"></div>
          </div>
          <div class="preview-name">{{ selectedIcon.name_zh }}</div>
        </div>

        <!-- 元素列表 -->
        <div class="single-elements-wrap">
          <div v-for="el in elements" :key="el.index" class="single-el-card">
            <div class="single-el-header">{{ tagLabel(el) }}</div>
            <div class="single-el-row">
              <span class="single-el-label">填充</span>
              <input type="color" class="mini-color" :value="el.fill"
                @input="el.fill = $event.target.value; onElementChange(el)" />
              <span class="mini-color-text">{{ el.fill }}</span>
            </div>
            <div class="single-el-row">
              <span class="single-el-label">描边</span>
              <input type="color" class="mini-color" :value="el.stroke"
                @input="el.stroke = $event.target.value; onElementChange(el)" />
              <span class="mini-color-text">{{ el.stroke }}</span>
            </div>
            <div class="single-el-row">
              <span class="single-el-label">粗细</span>
              <input type="number" class="mini-input" :value="el.strokeWidth" min="0" max="20" step="0.5"
                placeholder="继承"
                @input="el.strokeWidth = $event.target.value ? parseFloat($event.target.value) : null; onElementChange(el)" />
              <button class="mini-reset" @click="resetElement(el)">重置</button>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="single-actions">
          <button class="app-btn app-btn-primary app-btn-small" style="flex:1" @click="downloadSingle('svg')">下载 SVG</button>
          <button class="app-btn app-btn-primary app-btn-small" style="flex:1" @click="downloadSingle('png')">下载 PNG</button>
        </div>
        <p class="hint-text">修改仅用于下载预览，不会保存到数据库</p>
      </template>
      <div v-else class="config-empty">
        <p>此图标没有可编辑的形状元素</p>
      </div>
    </template>
  </div>
</template>

<style scoped>
.config-panel {
  display: flex; flex-direction: column;
  height: 100%; overflow: hidden;
}

/* ===== Tab 切换 ===== */
.tab-bar {
  display: flex; gap: 0;
  padding: 8px 8px 0;
  flex-shrink: 0;
}
.tab-btn {
  flex: 1; height: 32px;
  border: none; background: none;
  font-size: 12px; font-weight: 600; color: #6a8ab0;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.25s;
}
.tab-btn:hover { color: #a0bcd8; }
.tab-btn.active {
  color: #3bcfff;
  border-bottom-color: #3bcfff;
}

/* ===== 全局配置 ===== */
.config-empty {
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  flex: 1; gap: 10px;
  color: rgba(160, 190, 220, 0.35);
  padding: 0 14px;
}
.config-empty svg { width: 40px; height: 40px; opacity: 0.45; }
.config-empty p { font-size: 12px; }

.batch-hint {
  font-size: 11px; color: #fbbf24;
  text-align: center; padding: 6px 8px;
  background: rgba(251, 191, 36, 0.1);
  border: 1px solid rgba(251, 191, 36, 0.2);
  border-radius: 6px; margin: 8px 14px 4px;
}
.config-section { margin: 0 14px 16px; }
.config-section:first-of-type { margin-top: 16px; }
.section-label {
  font-size: 12px; font-weight: 600; color: #8a9fc0;
  margin-bottom: 8px;
  display: flex; align-items: center; justify-content: space-between;
}
.config-value { font-size: 11px; color: #3bcfff; font-family: 'JetBrains Mono', monospace; }

.preview-box {
  width: 100%; height: 72px;
  display: flex; align-items: center; justify-content: center;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(100, 200, 255, 0.15);
  border-radius: 10px; margin-bottom: 6px;
}
.preview-svg :deep(svg) {
  width: var(--icon-size, 48px) !important;
  height: var(--icon-size, 48px) !important;
  max-width: 100%; max-height: 100%;
  color: inherit;
}
/* 单图标预览：只控制尺寸，保留 SVG 自身的 fill/stroke 颜色 */
.preview-svg-raw :deep(svg) {
  width: 48px !important;
  height: 48px !important;
  max-width: 100%; max-height: 100%;
}
.preview-svg :deep(svg path),
.preview-svg :deep(svg line),
.preview-svg :deep(svg circle),
.preview-svg :deep(svg rect),
.preview-svg :deep(svg polyline),
.preview-svg :deep(svg ellipse) {
  stroke: currentColor !important; fill: currentColor !important;
  stroke-width: var(--stroke-width) !important;
}
.preview-name { text-align: center; font-size: 12px; color: #a0bcd8; }

.config-slider {
  width: 100%; height: 4px;
  -webkit-appearance: none; appearance: none;
  background: rgba(100, 200, 255, 0.2); border-radius: 2px; outline: none; cursor: pointer;
}
.config-slider::-webkit-slider-thumb {
  -webkit-appearance: none; appearance: none;
  width: 14px; height: 14px; border-radius: 50%;
  background: #3bcfff; cursor: pointer;
  box-shadow: 0 0 8px rgba(59, 207, 255, 0.3);
}
.color-row { display: flex; align-items: center; gap: 10px; }
.color-picker {
  width: 32px; height: 32px;
  border: 1px solid rgba(100, 200, 255, 0.3);
  border-radius: 6px; padding: 2px;
  background: transparent; cursor: pointer;
}
.color-picker::-webkit-color-swatch-wrapper { padding: 0; }
.color-picker::-webkit-color-swatch { border-radius: 4px; border: none; }
.color-hex { font-size: 12px; color: #a0bcd8; font-family: 'JetBrains Mono', monospace; }

/* ===== 全局配置按钮区域 ===== */
.global-actions {
  display: flex; flex-direction: column; gap: 6px;
  padding: 0 14px 12px; flex-shrink: 0;
}
.action-row {
  display: flex; gap: 8px;
}
.global-actions .app-btn svg,
.action-row .app-btn svg { margin-right: 4px; }

/* ===== 单图标配置 ===== */
.single-elements-wrap {
  flex: 1; overflow-y: auto; padding: 8px;
}

.single-el-card {
  background: rgba(35, 55, 88, 0.5);
  border: 1px solid rgba(100, 200, 255, 0.1);
  border-radius: 8px; padding: 8px 10px; margin-bottom: 8px;
}
.single-el-header {
  font-size: 11px; font-weight: 700; color: #3bcfff;
  font-family: 'JetBrains Mono', monospace;
  margin-bottom: 8px;
}
.single-el-row {
  display: flex; align-items: center; gap: 8px; margin-bottom: 6px;
}
.single-el-row:last-child { margin-bottom: 0; }
.single-el-label { width: 28px; font-size: 11px; color: #8a9fc0; flex-shrink: 0; }

.mini-color {
  width: 22px; height: 22px;
  border: 1px solid rgba(100, 200, 255, 0.3);
  border-radius: 4px; padding: 1px;
  background: transparent; cursor: pointer; flex-shrink: 0;
}
.mini-color::-webkit-color-swatch-wrapper { padding: 0; }
.mini-color::-webkit-color-swatch { border-radius: 3px; border: none; }
.mini-color-text {
  font-size: 10px; color: #a0bcd8;
  font-family: 'JetBrains Mono', monospace;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}

.mini-input {
  width: 56px; height: 26px; padding: 0 6px;
  background: rgba(40, 60, 100, 0.5);
  border: 1px solid rgba(100, 200, 255, 0.2);
  border-radius: 5px; color: #eef2f8;
  font-size: 11px; font-family: 'JetBrains Mono', monospace;
  outline: none; transition: border-color 0.3s;
}
.mini-input:focus { border-color: #0ea5e9; }
.mini-input::placeholder { color: rgba(180, 200, 230, 0.35); font-size: 10px; }
.mini-reset {
  height: 24px; padding: 0 8px; border-radius: 4px;
  border: 1px solid rgba(100, 200, 255, 0.15);
  background: none; color: #8a9fc0; font-size: 10px; cursor: pointer;
  transition: all 0.2s;
}
.mini-reset:hover { border-color: #f87171; color: #f87171; }

.single-actions {
  display: flex; gap: 8px; padding: 0 8px 8px; flex-shrink: 0;
}
.single-actions .app-btn svg { margin-right: 4px; }

.hint-text {
  text-align: center; font-size: 10px; color: rgba(160, 190, 220, 0.4);
  padding: 0 8px 8px; flex-shrink: 0;
}
</style>
