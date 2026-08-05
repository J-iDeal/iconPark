import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { tryRestoreAuth } from './stores/authStore.js'

const app = createApp(App)

app.use(router)

// 启动时尝试恢复登录态
tryRestoreAuth().finally(() => {
  app.mount('#app')
})
