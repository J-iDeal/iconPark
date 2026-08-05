import axios from 'axios'

const http = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

// 请求拦截器：自动附带 JWT token
http.interceptors.request.use((config) => {
  const token = localStorage.getItem('iconpark_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器
http.interceptors.response.use(
  (res) => res.data,
  (err) => {
    // 401 清除登录状态并跳转
    if (err.response?.status === 401) {
      localStorage.removeItem('iconpark_token')
      // 动态导入避免循环依赖
      import('../stores/authStore.js').then((m) => m.authStore.clearAuth())
      import('../router').then((m) => m.default.push('/login'))
    }
    const msg = err.response?.data?.message || err.message
    return Promise.reject(new Error(msg))
  }
)

export default http
