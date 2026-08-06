<script setup>
import { ref } from 'vue'
import CategorySidebar from '../components/CategorySidebar.vue'
import IconGrid from '../components/IconGrid.vue'
import IconConfigPanel from '../components/IconConfigPanel.vue'
import { iconStore, applyConfig } from '../stores/iconStore.js'
import { message } from '../utils/message.js'
import { downloadBlob } from '../utils/svgToPng.js'

const currentCategory = ref('all')
const iconGridRef = ref(null)
const sidebarRef = ref(null)

// 当前选中用于配置预览的图标
const selectedIcon = ref(null)
const selectedCount = ref(0)

function onCategoryChange(categoryId) { currentCategory.value = categoryId }
function onSelectionChange({ count, ids }) {
  iconStore.selectedCount = count
  selectedCount.value = count
  if (ids && ids.length > 0) {
    const icons = iconGridRef.value?.getSelectedIcons()
    selectedIcon.value = icons?.find((i) => i.id === ids[0]) || null
  } else {
    selectedIcon.value = null
  }
}
function onTotalChange(total) { iconStore.totalCount = total }
function onDataChanged() {
  sidebarRef.value?.fetchCategories()
  iconGridRef.value?.fetchIcons()
}

// 批量下载（从全局配置区域触发）
async function onBatchDownload() {
  const icons = iconGridRef.value?.getSelectedIcons()
  if (!icons || icons.length === 0) {
    message.warning('请先选择图标')
    return
  }
  try {
    const { default: JSZip } = await import('jszip')
    const zip = new JSZip()
    const usedNames = new Set()
    icons.forEach((icon) => {
      let baseName = icon.name_en || icon.name_zh || 'icon'
      let fileName = `${baseName}.svg`
      let counter = 1
      while (usedNames.has(fileName)) {
        fileName = `${baseName}_${counter}.svg`
        counter++
      }
      usedNames.add(fileName)
      zip.file(fileName, applyConfig(icon.svg_content, iconStore.config))
    })
    const blob = await zip.generateAsync({ type: 'blob' })
    downloadBlob(blob, `icons_${icons.length}.zip`)
    message.success(`已打包下载 ${icons.length} 个图标`)
  } catch (e) {
    message.error('打包下载失败')
  }
}
</script>

<template>
  <div class="icon-library">
    <div class="left-panel">
      <CategorySidebar ref="sidebarRef" @category-change="onCategoryChange" />
    </div>
    <div class="center-panel">
      <IconGrid
        ref="iconGridRef"
        :current-category="currentCategory"
        @selection-change="onSelectionChange"
        @total-change="onTotalChange"
        @data-changed="onDataChanged"
      />
    </div>
    <div class="right-panel">
      <IconConfigPanel
        :selected-icon="selectedIcon"
        :selected-count="selectedCount"
        @data-changed="onDataChanged"
        @batch-download="onBatchDownload"
      />
    </div>
  </div>
</template>

<style scoped>
.icon-library {
  display: flex; height: 100%;
  position: relative; z-index: 1;
}
.left-panel {
  width: 200px; flex-shrink: 0; overflow: hidden;
  border-right: 1px solid rgba(100, 200, 255, 0.15);
  background: rgba(22, 38, 62, 0.6);
  backdrop-filter: blur(8px);
}
.center-panel { flex: 1; min-width: 0; overflow: hidden; }
.right-panel {
  width: 260px; flex-shrink: 0; overflow: hidden;
  border-left: 1px solid rgba(100, 200, 255, 0.15);
  background: rgba(22, 38, 62, 0.5);
  backdrop-filter: blur(8px);
}
</style>
