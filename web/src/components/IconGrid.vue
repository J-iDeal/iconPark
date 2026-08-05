<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { message, confirm } from '../utils/message.js'
import { getIcons, createIcon, deleteIcon, uploadIcon, uploadBatchIcons, getCategories } from '../api/index.js'
import { iconStore, applyConfig } from '../stores/iconStore.js'
import { svgToPngBlob, downloadBlob } from '../utils/svgToPng.js'
import AppDialog from './ui/AppDialog.vue'
import AppDropdown from './ui/AppDropdown.vue'

const props = defineProps({
  currentCategory: { type: String, default: 'all' },
})

const emit = defineEmits(['selection-change', 'total-change', 'data-changed'])

// ===== 图标数据 =====
const icons = ref([])
const totalCount = ref(0)
const searchKeyword = ref('')
const onlySelected = ref(false)
const selectedIds = ref(new Set())
const loading = ref(false)

async function fetchIcons() {
  loading.value = true
  try {
    const params = {}
    if (props.currentCategory && props.currentCategory !== 'all') params.category_id = props.currentCategory
    if (searchKeyword.value.trim()) params.keyword = searchKeyword.value.trim()
    const res = await getIcons(params)
    icons.value = res.data.icons
    totalCount.value = res.data.total
    emit('total-change', res.data.total)
  } catch (e) {
    console.error('获取图标失败:', e)
  } finally {
    loading.value = false
  }
}

let searchTimer = null
function onSearchInput() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => fetchIcons(), 300)
}

watch(() => props.currentCategory, () => {
  searchKeyword.value = ''
  fetchIcons()
})

const filteredIcons = computed(() => {
  if (!onlySelected.value) return icons.value
  return icons.value.filter((icon) => selectedIds.value.has(icon.id))
})

function toggleSelect(icon) {
  if (selectedIds.value.has(icon.id)) {
    selectedIds.value.delete(icon.id)
  } else {
    selectedIds.value.add(icon.id)
  }
  selectedIds.value = new Set(selectedIds.value)
  emit('selection-change', { count: selectedIds.value.size, ids: [...selectedIds.value] })
}

function isSelected(id) { return selectedIds.value.has(id) }

// ===== 新增图标 =====
const addDialogVisible = ref(false)
const addForm = ref({ nameZh: '', nameEn: '', tags: '', uploadType: 'paste', svgCode: '', categoryId: '' })
const svgFile = ref(null)
const svgPreview = ref('')
const submitting = ref(false)
const categoryOptions = ref([])

async function openAddDialog() {
  addForm.value = { nameZh: '', nameEn: '', tags: '', uploadType: 'paste', svgCode: '', categoryId: '' }
  svgFile.value = null
  svgPreview.value = ''
  addDialogVisible.value = true
  // 加载分类选项，默认选中当前分类
  try {
    const res = await getCategories()
    categoryOptions.value = res.data.categories
    // 默认选中当前分类
    if (props.currentCategory !== 'all' && props.currentCategory !== 'uncategorized') {
      addForm.value.categoryId = String(props.currentCategory)
    }
  } catch (e) {
    categoryOptions.value = []
  }
}

function onSvgCodeInput() { svgPreview.value = addForm.value.svgCode }

function onFileChange(e) {
  const file = e.target.files[0]
  if (!file) return
  svgFile.value = file
  const reader = new FileReader()
  reader.onload = (ev) => { svgPreview.value = ev.target.result }
  reader.readAsText(file)
}

async function submitAddIcon() {
  if (!addForm.value.nameZh.trim()) { message.warning('请输入中文名称'); return }
  submitting.value = true
  try {
    if (addForm.value.uploadType === 'paste') {
      if (!addForm.value.svgCode.trim()) { message.warning('请粘贴 SVG 代码'); submitting.value = false; return }
      await createIcon({
        name_zh: addForm.value.nameZh.trim(),
        name_en: addForm.value.nameEn.trim(),
        tags: addForm.value.tags.trim(),
        svg_content: addForm.value.svgCode.trim(),
        category_id: addForm.value.categoryId || undefined,
      })
    } else {
      if (!svgFile.value) { message.warning('请选择 SVG 文件'); submitting.value = false; return }
      const fd = new FormData()
      fd.append('name_zh', addForm.value.nameZh.trim())
      fd.append('name_en', addForm.value.nameEn.trim())
      fd.append('tags', addForm.value.tags.trim())
      if (addForm.value.categoryId) {
        fd.append('category_id', addForm.value.categoryId)
      }
      fd.append('file', svgFile.value)
      await uploadIcon(fd)
    }
    message.success('新增图标成功')
    addDialogVisible.value = false
    await fetchIcons()
    emit('data-changed')
  } catch (e) {
    message.error(e.message || '新增失败')
  } finally {
    submitting.value = false
  }
}

// ===== 批量上传 =====
const batchDialogVisible = ref(false)
const batchFiles = ref([])
const batchCategoryId = ref('')
const batchSubmitting = ref(false)
const batchFileInput = ref(null)

function openBatchDialog() {
  batchFiles.value = []
  batchCategoryId.value = ''
  batchDialogVisible.value = true
  // 默认选中当前分类
  if (categoryOptions.value.length === 0) {
    getCategories().then((res) => { categoryOptions.value = res.data.categories }).catch(() => { })
  }
  if (props.currentCategory !== 'all' && props.currentCategory !== 'uncategorized') {
    batchCategoryId.value = String(props.currentCategory)
  }
}

function onBatchFilesChange(e) {
  batchFiles.value = Array.from(e.target.files).filter((f) => f.name.endsWith('.svg'))
}

function removeBatchFile(index) {
  batchFiles.value.splice(index, 1)
}

async function submitBatchUpload() {
  if (batchFiles.value.length === 0) { message.warning('请选择 SVG 文件'); return }
  batchSubmitting.value = true
  try {
    const fd = new FormData()
    batchFiles.value.forEach((f) => fd.append('files', f))
    if (batchCategoryId.value) fd.append('category_id', batchCategoryId.value)
    const res = await uploadBatchIcons(fd)
    const { success, fail, errors } = res.data
    if (errors && errors.length > 0) {
      message.warning(`上传成功 ${success} 个，失败 ${fail} 个（${errors.map((e) => e.name).join('、')}）`)
    } else {
      message.success(`批量上传成功，共 ${success} 个图标`)
    }
    batchDialogVisible.value = false
    await fetchIcons()
    emit('data-changed')
  } catch (e) {
    message.error(e.message || '批量上传失败')
  } finally {
    batchSubmitting.value = false
  }
}

// ===== 删除图标 =====
async function confirmDelete(icon) {
  const ok = await confirm({ title: '删除确认', message: '确定删除该图标？', type: 'warning', confirmText: '删除' })
  if (!ok) return
  try {
    await deleteIcon(icon.id)
    message.success('删除成功')
    if (selectedIds.value.has(icon.id)) {
      selectedIds.value.delete(icon.id)
      selectedIds.value = new Set(selectedIds.value)
      emit('selection-change', { count: selectedIds.value.size, ids: [...selectedIds.value] })
    }
    await fetchIcons()
    emit('data-changed')
  } catch (e) {
    message.error(e.message || '删除失败')
  }
}

// ===== 复制 =====
async function handleCopy(type, icon) {
  try {
    switch (type) {
      case 'svg':
        await copyText(icon.svg_content)
        break
      case 'vue':
        await copyText(`<template>\n  ${icon.svg_content.replace(/</g, '\n    <')}\n</template>\n\n<script setup>\n// ${icon.name_zh || icon.name_en} icon\n<\/script>`)
        break
      case 'png': {
        const blob = await svgToPngBlob(icon.svg_content)
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
        message.success('已复制 PNG 到剪贴板')
        return
      }
    }
  } catch (e) {
    message.error('复制失败: ' + (e.message || ''))
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    message.success('已复制到剪贴板')
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'; ta.style.left = '-9999px'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    message.success('已复制到剪贴板')
  }
}

// ===== 下载 =====
async function handleDownload(type, icon) {
  const baseName = icon.name_en || icon.name_zh || 'icon'
  const configSvg = applyConfig(icon.svg_content, iconStore.config)
  switch (type) {
    case 'svg': {
      downloadBlob(new Blob([configSvg], { type: 'image/svg+xml' }), `${baseName}.svg`)
      message.success('下载成功')
      break
    }
    case 'png': {
      try {
        const blob = await svgToPngBlob(configSvg)
        downloadBlob(blob, `${baseName}.png`)
        message.success('下载成功')
      } catch (e) {
        message.error('PNG 转换失败')
      }
      break
    }
  }
}

function getSelectedIcons() {
  return icons.value.filter((icon) => selectedIds.value.has(icon.id))
}

onMounted(() => fetchIcons())
defineExpose({ fetchIcons, getSelectedIcons })

// 图标列表同步配置颜色
const gridColorStyle = computed(() => ({
  '--icon-color': iconStore.config.color,
}))

// ===== SVG 图标 =====
const searchIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`
const plusIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`
const moreIcon = `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>`
const uploadIconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`
</script>

<template>
  <div class="icon-grid-area">
    <!-- 筛选栏 -->
    <div class="filter-bar">
      <div class="app-input-wrap search-input">
        <span class="input-prefix" v-html="searchIcon"></span>
        <input class="app-input" v-model="searchKeyword" placeholder="搜索图标（支持中英文）" @input="onSearchInput" />
        <span v-if="searchKeyword" class="input-clear" @click="searchKeyword = ''; fetchIcons()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </span>
      </div>

      <label class="app-checkbox" :class="{ 'is-checked': onlySelected }">
        <span class="check-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
        <input type="checkbox" v-model="onlySelected" style="display:none" />
        只看已选
      </label>

      <span class="selected-count">{{ onlySelected ? `已筛选 ${selectedIds.size} 个` : `已选 ${selectedIds.size} /
        ${totalCount}` }}</span>

      <button class="app-btn app-btn-primary app-btn-default" @click="openAddDialog">
        <span v-html="plusIcon" style="display:flex;width:16px;height:16px"></span>
        新增图标
      </button>
      <button class="app-btn app-btn-ghost app-btn-default" @click="openBatchDialog">
        <span v-html="uploadIconSvg" style="display:flex;width:16px;height:16px"></span>
        批量上传
      </button>
    </div>

    <!-- 图标网格 -->
    <div v-if="loading" class="app-empty" style="flex:1">
      <div class="loading-ring-big"></div>
    </div>
    <div v-else-if="filteredIcons.length > 0" class="icon-grid">
      <div v-for="icon in filteredIcons" :key="icon.id" class="icon-card" :class="{ selected: isSelected(icon.id) }"
        @click="toggleSelect(icon)">
        <div class="icon-preview" :style="gridColorStyle" v-html="icon.svg_content"></div>
        <div class="icon-info">
          <div class="icon-name-zh">{{ icon.name_zh }}</div>
          <div class="icon-name-en">{{ icon.name_en }}</div>
        </div>

        <AppDropdown class="icon-more">
          <template #trigger>
            <button class="icon-more-btn" v-html="moreIcon"></button>
          </template>
          <template #menu="{ close }">
            <div class="dropdown-item" @click="close(); handleCopy('svg', icon)">复制 SVG</div>
            <div class="dropdown-item" @click="close(); handleCopy('vue', icon)">复制 Vue 代码</div>
            <div class="dropdown-item" @click="close(); handleCopy('png', icon)">复制 PNG</div>
            <div class="dropdown-divider"></div>
            <div class="dropdown-item" @click="close(); handleDownload('svg', icon)">下载 SVG</div>
            <div class="dropdown-item" @click="close(); handleDownload('png', icon)">下载 PNG</div>
            <div class="dropdown-divider"></div>
            <div class="dropdown-item danger" @click="close(); confirmDelete(icon)">删除图标</div>
          </template>
        </AppDropdown>
      </div>
    </div>
    <div v-else class="app-empty" style="flex:1">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="9" cy="9" r="1.5" />
        <path d="M21 14l-4-4L5 20" />
      </svg>
      <p>暂无匹配的图标</p>
    </div>

    <!-- 新增图标弹窗 -->
    <AppDialog v-model="addDialogVisible" title="新增图标" size="default">
      <div class="add-form">
        <div class="form-item">
          <label class="form-label">中文名称 <span class="required">*</span></label>
          <div class="app-input-wrap">
            <input class="app-input" v-model="addForm.nameZh" placeholder="请输入图标中文名称" maxlength="20" />
          </div>
        </div>
        <div class="form-item">
          <label class="form-label">英文名称</label>
          <div class="app-input-wrap">
            <input class="app-input" v-model="addForm.nameEn" placeholder="请输入图标英文名称" maxlength="40" />
          </div>
        </div>
        <div class="form-item">
          <label class="form-label">搜索标签</label>
          <div class="app-input-wrap">
            <input class="app-input" v-model="addForm.tags" placeholder="空格分隔，如：share 分享 fx" maxlength="100" />
          </div>
        </div>
        <div class="form-item">
          <label class="form-label">所属分类</label>
          <select class="app-select" v-model="addForm.categoryId">
            <option value="">未分类</option>
            <option v-for="cat in categoryOptions" :key="cat.id" :value="String(cat.id)">{{ cat.name }}</option>
          </select>
        </div>
        <div class="form-item">
          <label class="form-label">上传方式</label>
          <div class="app-radio-group">
            <label class="app-radio" :class="{ 'is-checked': addForm.uploadType === 'paste' }">
              <span class="radio-dot"></span>
              <input type="radio" value="paste" v-model="addForm.uploadType" style="display:none" />
              粘贴 SVG 代码
            </label>
            <label class="app-radio" :class="{ 'is-checked': addForm.uploadType === 'file' }">
              <span class="radio-dot"></span>
              <input type="radio" value="file" v-model="addForm.uploadType" style="display:none" />
              上传 SVG 图片
            </label>
          </div>
        </div>
        <div v-if="addForm.uploadType === 'paste'" class="form-item">
          <label class="form-label">SVG 代码</label>
          <textarea class="app-textarea" v-model="addForm.svgCode" rows="5" placeholder="粘贴 SVG 代码"
            @input="onSvgCodeInput"></textarea>
        </div>
        <div v-else class="form-item">
          <label class="form-label">SVG 文件</label>
          <div class="app-upload-area" @click="$refs.fileInput.click()">
            <span v-html="uploadIconSvg"
              style="display:block;width:36px;height:36px;margin:0 auto 10px;color:#0ea5e9"></span>
            <p>拖拽或点击上传 SVG 文件</p>
            <input ref="fileInput" type="file" accept=".svg" style="display:none" @change="onFileChange" />
          </div>
        </div>
        <div v-if="svgPreview" class="form-item">
          <label class="form-label">图标预览</label>
          <div class="svg-preview-box" v-html="svgPreview"></div>
        </div>
      </div>
      <template #footer>
        <button class="app-btn app-btn-ghost app-btn-default" @click="addDialogVisible = false">取消</button>
        <button class="app-btn app-btn-primary app-btn-default" :disabled="submitting" @click="submitAddIcon">
          <span v-if="submitting" class="btn-spinner"></span>
          确认新增
        </button>
      </template>
    </AppDialog>

    <!-- 批量上传弹窗 -->
    <AppDialog v-model="batchDialogVisible" title="批量上传图标" size="large">
      <div class="add-form">
        <div class="form-item">
          <label class="form-label">所属分类</label>
          <select class="app-select" v-model="batchCategoryId">
            <option value="">未分类</option>
            <option v-for="cat in categoryOptions" :key="cat.id" :value="String(cat.id)">{{ cat.name }}</option>
          </select>
        </div>
        <div class="form-item">
          <label class="form-label">选择 SVG 文件（可多选，名称取文件名）</label>
          <div class="app-upload-area" @click="batchFileInput?.click()">
            <span v-html="uploadIconSvg"
              style="display:block;width:36px;height:36px;margin:0 auto 10px;color:#0ea5e9"></span>
            <p>点击选择多个 SVG 文件</p>
            <input ref="batchFileInput" type="file" accept=".svg" multiple style="display:none"
              @change="onBatchFilesChange" />
          </div>
        </div>
        <div v-if="batchFiles.length > 0" class="form-item">
          <label class="form-label">待上传文件（{{ batchFiles.length }} 个）</label>
          <div class="batch-file-list">
            <div v-for="(f, i) in batchFiles" :key="i" class="batch-file-item">
              <span class="batch-file-name">{{ f.name }}</span>
              <button class="batch-file-remove" @click="removeBatchFile(i)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <button class="app-btn app-btn-ghost app-btn-default" @click="batchDialogVisible = false">取消</button>
        <button class="app-btn app-btn-primary app-btn-default" :disabled="batchSubmitting || batchFiles.length === 0"
          @click="submitBatchUpload">
          <span v-if="batchSubmitting" class="btn-spinner"></span>
          {{ batchFiles.length > 0 ? `上传 ${batchFiles.length} 个` : '上传' }}
        </button>
      </template>
    </AppDialog>
  </div>
</template>

<style scoped>
.icon-grid-area {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.filter-bar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 24px;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(100, 200, 255, 0.15);
  background: rgba(25, 42, 68, 0.5);
  backdrop-filter: blur(6px);
  flex-wrap: wrap;
}

.search-input {
  width: 280px;
}

.selected-count {
  font-size: 13px;
  color: #a0bcd8;
  white-space: nowrap;
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  letter-spacing: 0.5px;
}

.icon-grid {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(148px, 1fr));
  gap: 14px;
  align-content: start;
  position: relative;
}

.icon-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 18px 10px 14px;
  background: rgba(35, 55, 88, 0.7);
  border: 1px solid rgba(100, 200, 255, 0.18);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.icon-card:hover {
  z-index: 1;
  border-color: rgba(100, 200, 255, 0.5);
  background: rgba(42, 64, 100, 0.85);
  box-shadow: 0 0 24px rgba(0, 180, 255, 0.2), 0 4px 16px rgba(0, 0, 0, 0.25);
  transform: translateY(-2px);
}

.icon-card.selected {
  border-color: #3bcfff;
  background: rgba(0, 180, 255, 0.18);
  box-shadow: 0 0 28px rgba(0, 180, 255, 0.3), inset 0 0 18px rgba(0, 180, 255, 0.06);
}

.icon-preview {
  width: 52px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
  border-radius: 8px;
  padding: 6px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.icon-preview :deep(svg) {
  width: 36px; height: 36px;
}
.icon-preview :deep(svg path),
.icon-preview :deep(svg line),
.icon-preview :deep(svg circle),
.icon-preview :deep(svg rect),
.icon-preview :deep(svg polyline),
.icon-preview :deep(svg ellipse) {
  stroke: var(--icon-color, currentColor);
  fill: var(--icon-color, currentColor);
}

.icon-info { text-align: center; width: 100%; }

.icon-name-zh {
  font-size: 13px;
  color: #d0ddf0;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.icon-name-en {
  font-size: 11px;
  color: #7a90b8;
  margin-top: 3px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.icon-more {
  position: absolute;
  top: 6px;
  right: 6px;
  opacity: 0;
  transition: opacity 0.25s;
}

.icon-card:hover .icon-more {
  opacity: 1;
}

.icon-more-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid rgba(100, 200, 255, 0.3);
  background: rgba(50, 70, 105, 0.9);
  color: #a0bcd8;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.icon-more-btn:hover {
  border-color: #3bcfff;
  color: #3bcfff;
}

.icon-more-btn svg {
  width: 16px;
  height: 16px;
}

/* Dropdown items */
.dropdown-item {
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  color: #d0ddf0;
  transition: all 0.2s;
}

.dropdown-item:hover {
  background: rgba(0, 180, 255, 0.1);
}

.dropdown-item.danger {
  color: #f87171;
}

.dropdown-item.danger:hover {
  background: rgba(239, 68, 68, 0.12);
}

.dropdown-divider {
  height: 1px;
  background: rgba(100, 200, 255, 0.12);
  margin: 4px 0;
}

/* Form */
.add-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 13px;
  font-weight: 500;
  color: #a0bcd8;
}

.required {
  color: #f87171;
}

.app-select {
  width: 100%;
  height: 38px;
  padding: 0 12px;
  background: rgba(40, 60, 100, 0.5);
  border: 1px solid rgba(100, 200, 255, 0.25);
  border-radius: 8px;
  color: #eef2f8;
  font-size: 14px;
  font-family: inherit;
  outline: none;
  cursor: pointer;
  transition: border-color 0.3s, box-shadow 0.3s;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 24 24' fill='none' stroke='%230ea5e9' stroke-width='2' xmlns='http://www.w3.org/2000/svg'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  background-size: 16px;
}

.app-select:hover {
  border-color: rgba(100, 200, 255, 0.45);
}

.app-select:focus {
  border-color: #0ea5e9;
  box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.15);
}

.app-select option {
  background: #213658;
  color: #eef2f8;
}

.app-textarea {
  width: 100%;
  min-height: 120px;
  background: rgba(40, 60, 100, 0.5);
  border: 1px solid rgba(100, 200, 255, 0.25);
  border-radius: 8px;
  color: #eef2f8;
  font-size: 13px;
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  padding: 10px 12px;
  resize: vertical;
  outline: none;
  transition: border-color 0.3s, box-shadow 0.3s;
}

.app-textarea:focus {
  border-color: #0ea5e9;
  box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.15);
}

.app-textarea::placeholder {
  color: rgba(180, 200, 230, 0.45);
}

.svg-preview-box {
  width: 64px;
  height: 64px;
  border: 1px dashed rgba(100, 200, 255, 0.3);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.9);
}

.svg-preview-box :deep(svg) {
  width: 48px;
  height: 48px;
}

/* Loading ring */
.loading-ring-big {
  width: 36px;
  height: 36px;
  border: 2px solid rgba(0, 200, 255, 0.15);
  border-top-color: #00d4ff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Batch upload */
.batch-file-list {
  max-height: 260px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.batch-file-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px;
  background: rgba(24, 44, 76, 0.6);
  border: 1px solid rgba(0, 180, 255, 0.15);
  border-radius: 6px;
}

.batch-file-name {
  font-size: 13px;
  color: #c8d8f0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.batch-file-remove {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: none;
  background: none;
  color: #f87171;
  cursor: pointer;
  border-radius: 4px;
  flex-shrink: 0;
}

.batch-file-remove:hover {
  background: rgba(239, 68, 68, 0.15);
}
</style>
