import { reactive } from 'vue'
import { getUserInfo } from '../api/auth.js'

const TOKEN_KEY = 'iconpark_token'

// 持久化状态管理
export const authStore = reactive({
  token: localStorage.getItem(TOKEN_KEY) || '',
  user: null,
  ready: false,  // 标记恢复登录态是否已完成

  setAuth(token, user) {
    this.token = token
    this.user = user
    this.ready = true
    localStorage.setItem(TOKEN_KEY, token)
  },

  clearAuth() {
    this.token = ''
    this.user = null
    this.ready = true
    localStorage.removeItem(TOKEN_KEY)
  },
})

// 页面刷新时，如果有 token 则验证有效性并获取用户信息
export async function tryRestoreAuth() {
  const token = authStore.token
  console.log('[auth] tryRestoreAuth 开始, token:', token ? token.slice(0, 10) + '...' : '(空)')

  if (token) {
    try {
      const res = await getUserInfo()
      authStore.user = res.data || res
      authStore.ready = true
      console.log('[auth] 恢复成功, user:', authStore.user)
    } catch (e) {
      // /api/auth/me 请求失败时，不清除 token(localStorage 中仍有 token)
      // 仅清空 user 并标记 ready，后续业务 API 若返回 401 再由拦截器统一处理跳转
      console.error('[auth] 恢复失败:', e.message || e)
      authStore.user = null
      authStore.ready = true
    }
  } else {
    authStore.ready = true
    console.log('[auth] 无 token，跳过恢复')
  }
}
