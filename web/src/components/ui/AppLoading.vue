<template>
  <div v-if="loading" class="app-loading-wrap">
    <div class="app-loading">
      <span class="loading-ring"></span>
    </div>
  </div>
</template>

<script setup>
defineProps({ loading: { type: Boolean, default: false } })
</script>

<style scoped>
.app-loading-wrap {
  position: absolute; inset: 0; z-index: 50;
  display: flex; align-items: center; justify-content: center;
  background: rgba(7, 11, 26, 0.5);
  backdrop-filter: blur(2px);
}
.app-loading {
  width: 36px; height: 36px;
  display: flex; align-items: center; justify-content: center;
}
.loading-ring {
  width: 28px; height: 28px;
  border: 2px solid rgba(0, 200, 255, 0.15);
  border-top-color: #00d4ff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
