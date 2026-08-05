<script setup>
import { useRouter, useRoute } from 'vue-router'
import { authStore } from '../stores/authStore.js'
import { iconStore } from '../stores/iconStore.js'
import AppDropdown from './ui/AppDropdown.vue'

const router = useRouter()
const route = useRoute()

const navItems = [
  { label: '首页', path: '/' },
  { label: '图标库', path: '/icons' },
  { label: '数据维护', path: '/maintenance' },
]

function goTo(path) { router.push(path) }
function goToLogin() { router.push('/login') }
function handleLogout() {
  authStore.clearAuth()
  iconStore.selectedCount = 0
  router.push('/')
}
</script>

<template>
  <header class="app-header">
    <div class="header-left">
      <span class="logo" @click="goTo('/')">
        <svg class="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <rect x="3" y="3" width="18" height="18" rx="4"/>
          <circle cx="9" cy="9" r="2.5"/>
          <path d="M21 15l-5-5L5 21"/>
        </svg>
        IconPark
      </span>
      <nav class="header-nav">
        <button
          v-for="item in navItems" :key="item.path"
          :class="['nav-item', { active: route.path === item.path }]"
          @click="goTo(item.path)"
        >
          {{ item.label }}
        </button>
      </nav>
    </div>

    <div class="header-right">
      <button
        v-if="route.path === '/icons' && iconStore.selectedCount > 0"
        class="app-btn app-btn-primary app-btn-default"
        @click="iconStore.batchDownloadTrigger++"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        批量下载 SVG（{{ iconStore.selectedCount }}）
      </button>

      <button v-if="!(authStore.token && authStore.user)" class="app-btn app-btn-primary app-btn-default" @click="goToLogin">
        登录
      </button>

      <AppDropdown v-else>
        <template #trigger>
          <span class="user-avatar-area">
            <span class="user-avatar">{{ authStore.user?.username?.charAt(0) || 'U' }}</span>
            <svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><polyline points="6 9 12 15 18 9"/></svg>
          </span>
        </template>
        <template #menu>
          <div class="dropdown-info">
            <div class="dropdown-username">{{ authStore.user?.username || '' }}</div>
            <div class="dropdown-uid">ID: {{ authStore.user?.id || '' }}</div>
          </div>
          <div class="dropdown-divider"></div>
          <div class="dropdown-item danger" @click="handleLogout">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            退出登录
          </div>
        </template>
      </AppDropdown>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  padding: 0 24px;
  background: rgba(20, 36, 62, 0.92);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(100, 200, 255, 0.22);
  position: relative;
  z-index: 10;
}
.app-header::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 5%;
  width: 90%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(100, 200, 255, 0.35), transparent);
}

.header-left { display: flex; align-items: center; gap: 8px; }

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 19px;
  font-weight: 800;
  letter-spacing: 0.5px;
  background: linear-gradient(135deg, #00d4ff, #7c5cfc);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  cursor: pointer;
  white-space: nowrap;
  margin-right: 24px;
  transition: filter 0.3s;
}
.logo:hover { filter: brightness(1.3); }
.logo-icon {
  width: 22px; height: 22px;
  color: #00d4ff;
  flex-shrink: 0;
}

.header-nav { display: flex; gap: 4px; }
.nav-item {
  background: none;
  border: none;
  height: 56px;
  padding: 0 16px;
  font-size: 14px;
  font-weight: 500;
  color: #9aafcc;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.25s;
}
.nav-item:hover {
  color: #00d4ff;
  text-shadow: 0 0 10px rgba(0, 212, 255, 0.4);
}
.nav-item.active {
  color: #00d4ff;
  border-bottom-color: #00d4ff;
  text-shadow: 0 0 12px rgba(0, 212, 255, 0.5);
  font-weight: 600;
}

.header-right { display: flex; align-items: center; gap: 12px; }

.user-avatar-area {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 8px;
  transition: background 0.3s;
}
.user-avatar-area:hover { background: rgba(0, 180, 255, 0.08); }
.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #0ea5e9, #7c5cfc);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}
.arrow-icon { color: #8a9fc0; }
.user-avatar-area:hover .arrow-icon { color: #00d4ff; }

.dropdown-info { text-align: center; padding: 8px 12px 6px; }
.dropdown-username { font-size: 14px; color: #e0e6f0; font-weight: 500; }
.dropdown-uid { font-size: 12px; color: #7a90b8; margin-top: 2px; }
.dropdown-divider { height: 1px; background: rgba(0, 200, 255, 0.1); margin: 4px 6px; }
.dropdown-item {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 12px; border-radius: 6px; cursor: pointer;
  font-size: 13px; color: #c0d6f0; transition: all 0.2s;
}
.dropdown-item:hover { background: rgba(0, 180, 255, 0.08); }
.dropdown-item.danger { color: #f87171; }
.dropdown-item.danger:hover { background: rgba(239, 68, 68, 0.1); }
.dropdown-item svg { width: 16px; height: 16px; }
</style>
