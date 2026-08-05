<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { message } from '../utils/message.js'
import { login, register } from '../api/auth.js'
import { authStore } from '../stores/authStore.js'

const router = useRouter()
const route = useRoute()

const isLogin = ref(true)

const form = reactive({
  username: '纪十七',
  password: '123456',
  confirmPassword: '',
})

const submitting = ref(false)

function toggleMode() {
  isLogin.value = !isLogin.value
  form.username = ''
  form.password = ''
  form.confirmPassword = ''
}

async function handleSubmit() {
  if (!form.username.trim() || !form.password) {
    message.warning('请填写完整')
    return
  }
  if (!isLogin.value) {
    if (form.username.trim().length < 2) { message.warning('用户名至少 2 个字符'); return }
    if (form.password.length < 6) { message.warning('密码至少 6 个字符'); return }
    if (form.password !== form.confirmPassword) { message.warning('两次密码不一致'); return }
  }

  submitting.value = true
  try {
    const fn = isLogin.value ? login : register
    const res = await fn(form.username.trim(), form.password)
    authStore.setAuth(res.data.token, res.data.user)
    message.success(isLogin.value ? '登录成功' : '注册成功')
    const redirect = route.query.redirect || '/icons'
    router.push(redirect)
  } catch (e) {
    message.error(e.message || '操作失败')
  } finally {
    submitting.value = false
  }
}

const userIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`
const lockIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>`
</script>

<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-header">
        <svg class="login-logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <rect x="3" y="3" width="18" height="18" rx="4"/>
          <circle cx="9" cy="9" r="2.5"/>
          <path d="M21 15l-5-5L5 21"/>
        </svg>
        <h2 class="login-title">{{ isLogin ? '登录' : '注册' }}</h2>
        <p class="login-subtitle">IconPark 图标管理平台</p>
      </div>

      <div class="login-form" @keyup.enter="handleSubmit">
        <div class="app-input-wrap form-item">
          <span class="input-prefix" v-html="userIcon"></span>
          <input class="app-input" v-model="form.username" placeholder="用户名" maxlength="20" />
        </div>

        <div class="app-input-wrap form-item">
          <span class="input-prefix" v-html="lockIcon"></span>
          <input class="app-input" type="password" v-model="form.password" placeholder="密码" />
        </div>

        <div v-if="!isLogin" class="app-input-wrap form-item">
          <span class="input-prefix" v-html="lockIcon"></span>
          <input class="app-input" type="password" v-model="form.confirmPassword" placeholder="确认密码" />
        </div>

        <button
          class="app-btn app-btn-primary app-btn-large"
          style="width:100%;margin-top:8px"
          :disabled="submitting"
          @click="handleSubmit"
        >
          <span v-if="submitting" class="btn-spinner"></span>
          {{ isLogin ? '登录' : '注册' }}
        </button>
      </div>

      <div class="login-footer">
        <span>{{ isLogin ? '没有账号？' : '已有账号？' }}</span>
        <button class="app-btn app-btn-text" @click="toggleMode">
          {{ isLogin ? '立即注册' : '去登录' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  display: flex; align-items: center; justify-content: center;
  height: 100%; position: relative; z-index: 1;
}
.login-card {
  width: 400px; padding: 40px 36px 32px;
  background: rgba(20, 34, 58, 0.92);
  border: 1px solid rgba(0, 200, 255, 0.15);
  border-radius: 16px;
  box-shadow: 0 0 60px rgba(0, 150, 255, 0.1), 0 20px 60px rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(16px);
}
.login-header { text-align: center; margin-bottom: 32px; }
.login-logo {
  width: 44px; height: 44px; color: #00d4ff;
  filter: drop-shadow(0 0 12px rgba(0, 212, 255, 0.4));
}
.login-title {
  margin: 12px 0 6px; font-size: 24px; font-weight: 700;
  background: linear-gradient(135deg, #e0e6f0, #00d4ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.login-subtitle { font-size: 13px; color: #7a90b8; margin: 0; }
.login-form { margin-bottom: 18px; }
.form-item { margin-bottom: 14px; }
.login-footer { text-align: center; font-size: 14px; color: #8a9fc0; }
.login-footer span { margin-right: 4px; }
</style>
