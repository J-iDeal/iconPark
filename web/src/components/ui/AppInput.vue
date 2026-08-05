<template>
  <div :class="['app-input-wrap', { 'is-focus': focused, 'has-prefix': !!prefixIcon }]">
    <span v-if="prefixIcon" class="input-prefix" v-html="prefixIcon"></span>
    <input
      ref="inputRef"
      class="app-input"
      :type="inputType"
      :value="modelValue"
      :placeholder="placeholder"
      :maxlength="maxlength"
      :disabled="disabled"
      @input="$emit('update:modelValue', $event.target.value)"
      @focus="focused = true"
      @blur="focused = false"
      @keyup.enter="$emit('enter')"
    />
    <button
      v-if="showPasswordToggle"
      class="input-password-toggle"
      @click="togglePassword"
      v-html="passwordVisible ? eyeOffIcon : eyeIcon"
    ></button>
    <span v-if="showClear && modelValue" class="input-clear" @click="onClear">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
    </span>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  maxlength: [String, Number],
  disabled: { type: Boolean, default: false },
  showPassword: { type: Boolean, default: false },
  clearable: { type: Boolean, default: false },
  prefixIcon: { type: String, default: '' }, // SVG string
})
const emit = defineEmits(['update:modelValue', 'enter', 'clear'])

const focused = ref(false)
const passwordVisible = ref(false)

const showPasswordToggle = computed(() => props.type === 'password' && props.showPassword)
const showClear = computed(() => props.clearable)
const inputType = computed(() => {
  if (props.type === 'password' && passwordVisible.value) return 'text'
  return props.type
})

function togglePassword() { passwordVisible.value = !passwordVisible.value }

const eyeIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`
const eyeOffIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`

function onClear() {
  emit('update:modelValue', '')
  emit('clear')
}
</script>
