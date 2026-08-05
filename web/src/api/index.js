import http from './http.js'

// ===== 分类 =====
export function getCategories() {
  return http.get('/categories')
}

export function createCategory(name) {
  return http.post('/categories', { name })
}

export function updateCategory(id, name) {
  return http.put(`/categories/${id}`, { name })
}

export function deleteCategory(id) {
  return http.delete(`/categories/${id}`)
}

// ===== 图标 =====
export function getIcons(params = {}) {
  return http.get('/icons', { params })
}

export function getIcon(id) {
  return http.get(`/icons/${id}`)
}

export function createIcon(data) {
  return http.post('/icons', data)
}

export function updateIcon(id, data) {
  return http.put(`/icons/${id}`, data)
}

export function deleteIcon(id) {
  return http.delete(`/icons/${id}`)
}

// 上传 SVG 文件
export function uploadIcon(formData) {
  return http.post('/icons/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

// 批量上传 SVG 文件
export function uploadBatchIcons(formData) {
  return http.post('/icons/upload-batch', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}
