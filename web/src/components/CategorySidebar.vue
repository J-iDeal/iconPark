<script setup>
import { ref, computed, onMounted } from 'vue'
import { getCategories, createCategory, updateCategory, deleteCategory } from '../api/index.js'
import { message, confirm } from '../utils/message.js'
import AppDialog from './ui/AppDialog.vue'

const emit = defineEmits(['category-change'])

const categories = ref([])
const uncategorizedCount = ref(0)
const totalCount = ref(0)
const activeCategory = ref('all')
const loading = ref(false)

async function fetchCategories() {
  loading.value = true
  try {
    const res = await getCategories()
    categories.value = res.data.categories
    uncategorizedCount.value = res.data.uncategorizedCount
    totalCount.value = res.data.total
  } catch (e) {
    console.error('获取分类失败:', e)
  } finally {
    loading.value = false
  }
}

const categoryList = computed(() => {
  return [
    { id: 'all', name: '全部', count: totalCount.value },
    { id: 'uncategorized', name: '未分类', count: uncategorizedCount.value },
    ...categories.value.map((c) => ({ id: String(c.id), name: c.name, count: c.icon_count })),
  ]
})

function selectCategory(id) {
  activeCategory.value = id
  emit('category-change', id)
}

const dialogVisible = ref(false)
const editingCategory = ref(null)
const categoryForm = ref({ name: '' })
const dialogTitle = ref('分类管理')

function openCategoryManager() {
  editingCategory.value = null
  categoryForm.value = { name: '' }
  dialogTitle.value = '分类管理'
  dialogVisible.value = true
}

function editCategory(cat) {
  editingCategory.value = { ...cat }
  categoryForm.value.name = cat.name
  dialogTitle.value = '编辑分类'
  dialogVisible.value = true
}

async function saveCategory() {
  if (!categoryForm.value.name.trim()) {
    message.warning('请输入分类名称')
    return
  }
  try {
    if (editingCategory.value) {
      await updateCategory(editingCategory.value.id, categoryForm.value.name.trim())
      message.success('更新成功')
    } else {
      await createCategory(categoryForm.value.name.trim())
      message.success('新增成功')
    }
    dialogVisible.value = false
    await fetchCategories()
  } catch (e) {
    message.error(e.message || '操作失败')
  }
}

async function removeCategory(cat) {
  const ok = await confirm({ title: '删除分类', message: '确定删除该分类？', type: 'warning', confirmText: '删除' })
  if (!ok) return
  try {
    await deleteCategory(cat.id)
    message.success('删除成功')
    if (activeCategory.value === String(cat.id)) {
      activeCategory.value = 'all'
      emit('category-change', 'all')
    }
    await fetchCategories()
  } catch (e) {
    message.error(e.message || '删除失败')
  }
}

onMounted(() => fetchCategories())
defineExpose({ fetchCategories })
</script>

<template>
  <div class="category-sidebar">
    <div class="sidebar-title">图标分类</div>
    <div class="category-list">
      <div
        v-for="cat in categoryList"
        :key="cat.id"
        class="category-item"
        :class="{ active: activeCategory === cat.id }"
        @click="selectCategory(cat.id)"
      >
        <span class="category-name">{{ cat.name }}</span>
        <span class="app-tag">{{ cat.count }}</span>
      </div>
    </div>
    <div class="sidebar-footer">
      <button class="app-btn app-btn-ghost app-btn-small" style="width:100%" @click="openCategoryManager">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
        分类管理
      </button>
    </div>

    <AppDialog v-model="dialogVisible" :title="dialogTitle">
      <div class="category-form-row">
        <div class="app-input-wrap" style="flex:1">
          <input
            class="app-input"
            v-model="categoryForm.name"
            placeholder="输入分类名称"
            maxlength="20"
            @keyup.enter="saveCategory"
          />
        </div>
        <button class="app-btn app-btn-primary app-btn-default" @click="saveCategory">
          {{ editingCategory ? '保存' : '新增' }}
        </button>
      </div>

      <table class="app-table" style="margin-top:16px" v-if="categories.length > 0">
        <thead>
          <tr><th>分类名称</th><th style="width:80px;text-align:center">图标数</th><th style="width:140px;text-align:center">操作</th></tr>
        </thead>
        <tbody>
          <tr v-for="row in categories" :key="row.id">
            <td>{{ row.name }}</td>
            <td style="text-align:center">{{ row.icon_count }}</td>
            <td style="text-align:center">
              <button class="app-btn app-btn-text app-btn-small" @click="editCategory(row)">编辑</button>
              <button class="app-btn app-btn-text app-btn-small" style="color:#f87171" @click="removeCategory(row)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="app-empty"><p>暂无自定义分类</p></div>
    </AppDialog>
  </div>
</template>

<style scoped>
.category-sidebar { display: flex; flex-direction: column; height: 100%; padding: 16px 0; }
.sidebar-title {
  font-size: 13px; font-weight: 700; color: #a0bcd8;
  padding: 0 16px 14px; letter-spacing: 1px; text-transform: uppercase;
}
.category-list { flex: 1; overflow-y: auto; padding: 0 8px; }
.category-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 9px 14px; margin-bottom: 3px; border-radius: 8px;
  cursor: pointer; transition: all 0.25s; font-size: 14px;
  color: #b8cde0; border: 1px solid transparent;
}
.category-item:hover {
  background: rgba(0, 180, 255, 0.1);
  border-color: rgba(100, 200, 255, 0.2);
  box-shadow: 0 0 12px rgba(0, 180, 255, 0.08);
  color: #dce8f4;
}
.category-item.active {
  background: rgba(0, 180, 255, 0.14);
  border-color: rgba(100, 200, 255, 0.4);
  color: #3bcfff; font-weight: 600;
  box-shadow: 0 0 16px rgba(0, 180, 255, 0.12), inset 0 0 8px rgba(0, 180, 255, 0.04);
}
.category-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sidebar-footer {
  padding: 14px 16px 0; border-top: 1px solid rgba(100, 200, 255, 0.15); margin-top: 8px;
}
.category-form-row { display: flex; gap: 10px; }
</style>
