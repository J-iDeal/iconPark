<template>
  <div class="app-dropdown" ref="dropdownRef">
    <div class="dropdown-trigger" @click.stop="toggle">
      <slot name="trigger" />
    </div>
    <Transition name="dropdown-fade">
      <div v-if="visible" class="dropdown-menu">
        <slot name="menu" :close="close" />
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const visible = ref(false)
const dropdownRef = ref(null)

function toggle() { visible.value = !visible.value }
function close() { visible.value = false }

function onClickOutside(e) {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
    visible.value = false
  }
}

onMounted(() => document.addEventListener('click', onClickOutside, true))
onUnmounted(() => document.removeEventListener('click', onClickOutside, true))
</script>

<style scoped>
.app-dropdown { position: relative; display: inline-block; }
.dropdown-trigger { cursor: pointer; }
.dropdown-menu {
  position: absolute; right: 0; top: calc(100% + 6px);
  min-width: 160px; background: rgba(32, 50, 80, 0.98);
  border: 1px solid rgba(100, 200, 255, 0.25);
  border-radius: 10px; padding: 6px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5), 0 0 20px rgba(0, 180, 255, 0.12);
  z-index: 100;
  backdrop-filter: blur(16px);
}
.dropdown-fade-enter-active, .dropdown-fade-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}
.dropdown-fade-enter-from, .dropdown-fade-leave-to {
  opacity: 0; transform: translateY(-6px);
}
</style>
