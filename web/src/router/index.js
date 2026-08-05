import { createRouter, createWebHistory } from 'vue-router'
import { authStore } from '../stores/authStore.js'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../pages/HomePage.vue'),
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../pages/LoginPage.vue'),
    meta: { guest: true }, // 仅未登录用户可访问
  },
  {
    path: '/icons',
    name: 'IconLibrary',
    component: () => import('../pages/IconLibrary.vue'),
    meta: { requiresAuth: true }, // 需登录
  },
  {
    path: '/maintenance',
    name: 'DataMaintenance',
    component: () => import('../pages/DataMaintenance.vue'),
    meta: { requiresAuth: true }, // 需登录
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const loggedIn = !!authStore.token
  console.log('[router] guard:', to.path, '| token:', !!authStore.token, '| loggedIn:', loggedIn)

  // 需要登录的页面，未登录则跳转到登录页
  if (to.meta.requiresAuth && !loggedIn) {
    console.log('[router] 未登录，重定向到 /login')
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }

  // 仅限未登录用户访问的页面（如登录页），已登录则跳回首页
  if (to.meta.guest && loggedIn) {
    return next({ path: '/' })
  }

  next()
})

export default router
