<script setup>
import { ref, onMounted } from 'vue'
import { getIcons, updateIcon, deleteIcon, getCategories, createCategory, updateCategory, deleteCategory } from '../api/index.js'
import { message, confirm } from '../utils/message.js'
import AppDialog from '../components/ui/AppDialog.vue'

const activeTab = ref('icons')

// ===== 图标数据 =====
const icons = ref([])
const iconLoading = ref(false)

async function fetchIcons() {
  iconLoading.value = true
  try {
    const res = await getIcons()
    icons.value = res.data.icons
  } catch (e) {
    message.error('获取图标失败')
  } finally {
    iconLoading.value = false
  }
}

// ===== 分类数据 =====
const categories = ref([])
const catLoading = ref(false)

async function fetchCategories() {
  catLoading.value = true
  try {
    const res = await getCategories()
    categories.value = res.data.categories
  } catch (e) {
    message.error('获取分类失败')
  } finally {
    catLoading.value = false
  }
}

function getCategoryName(categoryId) {
  const cat = categories.value.find((c) => String(c.id) === String(categoryId))
  return cat ? cat.name : '未分类'
}

function safeParseTags(tagsStr) {
  try { return JSON.parse(tagsStr) } catch { return [] }
}

// ===== 编辑图标 =====
const editDialogVisible = ref(false)
const editForm = ref({ id: '', name_zh: '', name_en: '', tags: '', category_id: '' })
const editSubmitting = ref(false)

function openEditIcon(icon) {
  editForm.value = {
    id: icon.id,
    name_zh: icon.name_zh || '',
    name_en: icon.name_en || '',
    tags: safeParseTags(icon.tags).join(' '),
    category_id: icon.category_id ? String(icon.category_id) : '',
  }
  editDialogVisible.value = true
}

async function saveEditIcon() {
  if (!editForm.value.name_zh.trim()) { message.warning('中文名称不能为空'); return }
  editSubmitting.value = true
  try {
    const tagsInput = editForm.value.tags.trim()
    await updateIcon(editForm.value.id, {
      name_zh: editForm.value.name_zh.trim(),
      name_en: editForm.value.name_en.trim(),
      tags: tagsInput || '',
      category_id: editForm.value.category_id || null,
    })
    message.success('保存成功')
    editDialogVisible.value = false
    await fetchIcons()
  } catch (e) {
    message.error(e.message || '保存失败')
  } finally {
    editSubmitting.value = false
  }
}

// ===== 删除图标 =====
async function confirmDeleteIcon(icon) {
  const ok = await confirm({ title: '删除图标', message: `确定删除「${icon.name_zh}」？`, type: 'warning', confirmText: '删除' })
  if (!ok) return
  try {
    await deleteIcon(icon.id)
    message.success('删除成功')
    await fetchIcons()
  } catch (e) {
    message.error(e.message || '删除失败')
  }
}

// ===== 分类管理 =====
const catDialogVisible = ref(false)
const editingCat = ref(null)
const catForm = ref({ name: '' })

function openCatManager() {
  editingCat.value = null
  catForm.value.name = ''
  catDialogVisible.value = true
}

function editCat(cat) {
  editingCat.value = { ...cat }
  catForm.value.name = cat.name
  catDialogVisible.value = true
}

async function saveCat() {
  if (!catForm.value.name.trim()) { message.warning('请输入分类名称'); return }
  try {
    if (editingCat.value) {
      await updateCategory(editingCat.value.id, catForm.value.name.trim())
      message.success('更新成功')
    } else {
      await createCategory(catForm.value.name.trim())
      message.success('新增成功')
    }
    catDialogVisible.value = false
    await fetchCategories()
  } catch (e) {
    message.error(e.message || '操作失败')
  }
}

async function confirmDeleteCat(cat) {
  const ok = await confirm({ title: '删除分类', message: `确定删除「${cat.name}」？该分类下的图标将归为未分类`, type: 'warning', confirmText: '删除' })
  if (!ok) return
  try {
    await deleteCategory(cat.id)
    message.success('删除成功')
    await fetchCategories()
    await fetchIcons()
  } catch (e) {
    message.error(e.message || '删除失败')
  }
}

onMounted(() => {
  fetchIcons()
  fetchCategories()
})
</script>

<template>
  <div class="maintenance-page">
    <div class="page-header">
      <h2 class="page-title">数据维护</h2>
      <div class="tab-bar">
        <button :class="['tab-btn', { active: activeTab === 'icons' }]" @click="activeTab = 'icons'">图标管理</button>
        <button :class="['tab-btn', { active: activeTab === 'categories' }]" @click="activeTab = 'categories'">分类管理</button>
      </div>
    </div>

    <!-- 图标管理 -->
    <div v-if="activeTab === 'icons'" class="table-wrap">
      <table class="app-table" v-if="icons.length > 0">
        <thead>
          <tr>
            <th style="width:48px">预览</th>
            <th>中文名称</th>
            <th>英文名称</th>
            <th style="width:180px">标签</th>
            <th style="width:100px">分类</th>
            <th style="width:120px;text-align:center">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="icon in icons" :key="icon.id">
            <td>
              <div class="table-preview" v-html="icon.svg_content"></div>
            </td>
            <td class="cell-name">{{ icon.name_zh }}</td>
            <td class="cell-name">{{ icon.name_en }}</td>
            <td>
              <span v-if="icon.tags && icon.tags !== '[]'" class="tag-list">
                <span v-for="(t, i) in safeParseTags(icon.tags)" :key="i" class="app-tag">{{ t }}</span>
              </span>
              <span v-else class="cell-empty">-</span>
            </td>
            <td>{{ getCategoryName(icon.category_id) }}</td>
            <td style="text-align:center">
              <button class="app-btn app-btn-text app-btn-small" @click="openEditIcon(icon)">编辑</button>
              <button class="app-btn app-btn-text app-btn-small" style="color:#f87171" @click="confirmDeleteIcon(icon)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else-if="!iconLoading" class="app-empty"><p>暂无图标</p></div>
      <div v-else class="app-empty"><div class="loading-ring-big"></div></div>
    </div>

    <!-- 分类管理 -->
    <div v-if="activeTab === 'categories'" class="table-wrap">
      <div style="display:flex;justify-content:flex-end;margin-bottom:12px">
        <button class="app-btn app-btn-primary app-btn-default" @click="openCatManager">新增分类</button>
      </div>
      <table class="app-table" v-if="categories.length > 0">
        <thead>
          <tr>
            <th>分类名称</th>
            <th style="width:80px;text-align:center">图标数</th>
            <th style="width:140px;text-align:center">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="cat in categories" :key="cat.id">
            <td>{{ cat.name }}</td>
            <td style="text-align:center">{{ cat.icon_count }}</td>
            <td style="text-align:center">
              <button class="app-btn app-btn-text app-btn-small" @click="editCat(cat)">编辑</button>
              <button class="app-btn app-btn-text app-btn-small" style="color:#f87171" @click="confirmDeleteCat(cat)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="app-empty"><p>暂无分类</p></div>
    </div>

    <!-- 编辑图标弹窗 -->
    <AppDialog v-model="editDialogVisible" title="编辑图标" size="default">
      <div class="add-form" v-if="editForm.id">
        <div class="form-item">
          <label class="form-label">SVG 预览</label>
          <div class="svg-preview-box" v-html="icons.find(i => i.id === editForm.id)?.svg_content"></div>
        </div>
        <div class="form-item">
          <label class="form-label">中文名称</label>
          <div class="app-input-wrap">
            <input class="app-input" v-model="editForm.name_zh" placeholder="中文名称" maxlength="20" />
          </div>
        </div>
        <div class="form-item">
          <label class="form-label">英文名称</label>
          <div class="app-input-wrap">
            <input class="app-input" v-model="editForm.name_en" placeholder="英文名称" maxlength="40" />
          </div>
        </div>
        <div class="form-item">
          <label class="form-label">搜索标签（空格分隔）</label>
          <div class="app-input-wrap">
            <input class="app-input" v-model="editForm.tags" placeholder="如：share 分享 fx" maxlength="100" />
          </div>
        </div>
        <div class="form-item">
          <label class="form-label">所属分类</label>
          <select class="app-select" v-model="editForm.category_id">
            <option value="">未分类</option>
            <option v-for="cat in categories" :key="cat.id" :value="String(cat.id)">{{ cat.name }}</option>
          </select>
        </div>
      </div>
      <template #footer>
        <button class="app-btn app-btn-ghost app-btn-default" @click="editDialogVisible = false">取消</button>
        <button class="app-btn app-btn-primary app-btn-default" :disabled="editSubmitting" @click="saveEditIcon">
          <span v-if="editSubmitting" class="btn-spinner"></span>
          保存
        </button>
      </template>
    </AppDialog>

    <!-- 分类管理弹窗 -->
    <AppDialog v-model="catDialogVisible" :title="editingCat ? '编辑分类' : '新增分类'" size="small">
      <div class="category-form-row">
        <div class="app-input-wrap" style="flex:1">
          <input class="app-input" v-model="catForm.name" placeholder="输入分类名称" maxlength="20" @keyup.enter="saveCat" />
        </div>
        <button class="app-btn app-btn-primary app-btn-default" @click="saveCat">
          {{ editingCat ? '保存' : '新增' }}
        </button>
      </div>
    </AppDialog>
  </div>
</template>

<style scoped>
.maintenance-page {
  height: 100%; display: flex; flex-direction: column;
  position: relative; z-index: 1; padding: 0 24px;
}
.page-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 0; border-bottom: 1px solid rgba(100, 200, 255, 0.12);
  flex-shrink: 0;
}
.page-title {
  font-size: 20px; font-weight: 700; color: #e0e6f0;
}
.tab-bar { display: flex; gap: 4px; }
.tab-btn {
  height: 34px; padding: 0 18px; border-radius: 8px;
  border: 1px solid transparent; background: none;
  font-size: 13px; color: #8a9fc0; cursor: pointer; transition: all 0.25s;
}
.tab-btn:hover { color: #c8d8f0; }
.tab-btn.active {
  background: rgba(0, 180, 255, 0.12);
  border-color: rgba(100, 200, 255, 0.3);
  color: #3bcfff; font-weight: 600;
}
.table-wrap {
  flex: 1; overflow-y: auto; padding-top: 16px; padding-bottom: 24px;
}
.table-preview {
  width: 32px; height: 32px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 4px; background: rgba(255, 255, 255, 0.9);
  padding: 3px;
}
.table-preview :deep(svg) { width: 22px; height: 22px; }
.cell-name { font-weight: 500; }
.cell-empty { color: #5a7098; }
.tag-list { display: flex; flex-wrap: wrap; gap: 4px; }

/* Form */
.add-form { display: flex; flex-direction: column; gap: 16px; }
.form-item { display: flex; flex-direction: column; gap: 6px; }
.form-label { font-size: 13px; font-weight: 500; color: #a0bcd8; }
.category-form-row { display: flex; gap: 10px; }

.svg-preview-box {
  width: 48px; height: 48px;
  border: 1px dashed rgba(100, 200, 255, 0.25);
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.9);
}
.svg-preview-box :deep(svg) { width: 36px; height: 36px; }

.app-select {
  width: 100%; height: 38px; padding: 0 12px;
  background: rgba(40, 60, 100, 0.5);
  border: 1px solid rgba(100, 200, 255, 0.25);
  border-radius: 8px;
  color: #eef2f8; font-size: 14px; font-family: inherit;
  outline: none; cursor: pointer;
  transition: border-color 0.3s;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 24 24' fill='none' stroke='%230ea5e9' stroke-width='2' xmlns='http://www.w3.org/2000/svg'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: right 10px center; background-size: 16px;
}
.app-select:hover { border-color: rgba(100, 200, 255, 0.45); }
.app-select:focus { border-color: #0ea5e9; box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.15); }
.app-select option { background: #213658; color: #eef2f8; }

.loading-ring-big {
  width: 36px; height: 36px;
  border: 2px solid rgba(0, 200, 255, 0.15);
  border-top-color: #3bcfff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
