<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()
function goToIcons() { router.push('/icons') }
</script>

<template>
  <div class="home-page">
    <div class="hero-content">
      <div class="hero-icon-wrap">
        <svg class="hero-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="3" y="3" width="18" height="18" rx="5"/>
          <circle cx="8.5" cy="8.5" r="2"/>
          <path d="M21 15l-5-5L5 21"/>
        </svg>
      </div>
      <h1 class="hero-title">IconPark 图标管理平台</h1>
      <p class="hero-desc">高效管理、在线配置、批量导出图标资源的团队协作工具</p>
      <button class="app-btn app-btn-primary app-btn-large" @click="goToIcons">
        进入图标库
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.home-page {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  position: relative;
  z-index: 1;
}
.home-page::before {
  content: '';
  position: absolute;
  width: 320px; height: 320px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(0, 212, 255, 0.1), transparent 70%);
  top: -80px; left: 20%;
  pointer-events: none;
}
.home-page::after {
  content: '';
  position: absolute;
  width: 260px; height: 260px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(124, 92, 252, 0.08), transparent 70%);
  bottom: -40px; right: 15%;
  pointer-events: none;
}
.hero-content { text-align: center; padding: 60px 40px; position: relative; }
.hero-icon-wrap { margin-bottom: 24px; }
.hero-icon {
  width: 72px; height: 72px;
  color: #00d4ff;
  filter: drop-shadow(0 0 20px rgba(0, 212, 255, 0.5));
  animation: float 3s ease-in-out infinite;
}
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}
.hero-title {
  font-size: 36px; font-weight: 800; letter-spacing: 1px;
  background: linear-gradient(135deg, #e0e6f0 0%, #00d4ff 50%, #7c5cfc 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0 0 16px;
}
.hero-desc {
  font-size: 16px; color: #7a90b8;
  margin: 0 0 40px; letter-spacing: 0.5px;
}
</style>
