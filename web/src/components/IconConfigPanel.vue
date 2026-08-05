<script setup>
import { computed } from 'vue'
import { iconStore, resetConfig } from '../stores/iconStore.js'

const props = defineProps({
  selectedIcon: { type: Object, default: null },
  selectedCount: { type: Number, default: 0 },
})

const config = iconStore.config

const previewStyle = computed(() => ({
  color: config.color,
  '--icon-size': `${config.size}px`,
  '--stroke-width': `${config.strokeWidth}px`,
}))
</script>

<template>
  <div class="config-panel">
    <div class="config-header">图标配置</div>

    <!-- 无选中图标 -->
    <div v-if="!selectedIcon" class="config-empty">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
      <p>选择图标进行配置</p>
    </div>

    <!-- 有选中图标 -->
    <template v-else>
      <!-- 多选提示 -->
      <div v-if="selectedCount > 1" class="batch-hint">已选 {{ selectedCount }} 个图标，配置将应用于全部</div>

      <!-- 预览 -->
      <div class="config-section">
        <div class="section-label">预览</div>
        <div class="preview-box" :style="previewStyle">
          <div class="preview-svg" v-html="selectedIcon.svg_content"></div>
        </div>
        <div class="preview-name">{{ selectedIcon.name_zh }}</div>
      </div>

      <!-- 大小 -->
      <div class="config-section">
        <div class="section-label">图标大小 <span class="config-value">{{ config.size }}px</span></div>
        <input type="range" class="config-slider" min="12" max="96" step="2" v-model.number="config.size" />
      </div>

      <!-- 粗细 -->
      <div class="config-section">
        <div class="section-label">图标粗细 <span class="config-value">{{ config.strokeWidth }}px</span></div>
        <input type="range" class="config-slider" min="1" max="10" step="0.5" v-model.number="config.strokeWidth" />
      </div>

      <!-- 颜色 -->
      <div class="config-section">
        <div class="section-label">图标颜色</div>
        <div class="color-row">
          <input type="color" class="color-picker" v-model="config.color" />
          <span class="color-hex">{{ config.color }}</span>
        </div>
      </div>

      <!-- 重置 -->
      <div class="config-section">
        <button class="app-btn app-btn-ghost app-btn-small" style="width:100%" @click="resetConfig">重置配置</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.config-panel {
  display: flex; flex-direction: column;
  height: 100%; padding: 16px 14px;
  overflow-y: auto;
}
.config-header {
  font-size: 13px; font-weight: 700; color: #a0bcd8;
  letter-spacing: 1px; text-transform: uppercase;
  margin-bottom: 16px;
}
.batch-hint {
  font-size: 11px; color: #fbbf24;
  text-align: center; padding: 6px 8px;
  background: rgba(251, 191, 36, 0.1);
  border: 1px solid rgba(251, 191, 36, 0.2);
  border-radius: 6px; margin-bottom: 14px;
}
.config-empty {
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  flex: 1; gap: 10px;
  color: rgba(160, 190, 220, 0.35);
}
.config-empty svg { width: 40px; height: 40px; opacity: 0.45; }
.config-empty p { font-size: 12px; }

.config-section {
  margin-bottom: 18px;
}
.section-label {
  font-size: 12px; font-weight: 600; color: #8a9fc0;
  margin-bottom: 8px; letter-spacing: 0.3px;
  display: flex; align-items: center; justify-content: space-between;
}
.config-value {
  font-size: 11px; color: #3bcfff;
  font-family: 'JetBrains Mono', monospace;
}

.preview-box {
  width: 100%; height: 72px;
  display: flex; align-items: center; justify-content: center;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(100, 200, 255, 0.15);
  border-radius: 10px;
  margin-bottom: 6px;
}
.preview-svg :deep(svg) {
  width: var(--icon-size);
  height: var(--icon-size);
  color: inherit;
}
.preview-svg :deep(svg path),
.preview-svg :deep(svg line),
.preview-svg :deep(svg circle),
.preview-svg :deep(svg rect),
.preview-svg :deep(svg polyline),
.preview-svg :deep(svg ellipse) {
  stroke: currentColor !important;
  fill: currentColor !important;
  stroke-width: var(--stroke-width) !important;
}
.preview-name {
  text-align: center; font-size: 12px; color: #a0bcd8;
}

.config-slider {
  width: 100%; height: 4px;
  -webkit-appearance: none; appearance: none;
  background: rgba(100, 200, 255, 0.2);
  border-radius: 2px; outline: none;
  cursor: pointer;
}
.config-slider::-webkit-slider-thumb {
  -webkit-appearance: none; appearance: none;
  width: 14px; height: 14px;
  border-radius: 50%;
  background: #3bcfff;
  cursor: pointer;
  box-shadow: 0 0 8px rgba(59, 207, 255, 0.3);
}

.color-row {
  display: flex; align-items: center; gap: 10px;
}
.color-picker {
  width: 32px; height: 32px;
  border: 1px solid rgba(100, 200, 255, 0.3);
  border-radius: 6px; padding: 2px;
  background: transparent; cursor: pointer;
}
.color-picker::-webkit-color-swatch-wrapper { padding: 0; }
.color-picker::-webkit-color-swatch { border-radius: 4px; border: none; }
.color-hex {
  font-size: 12px; color: #a0bcd8;
  font-family: 'JetBrains Mono', monospace;
}
</style>
