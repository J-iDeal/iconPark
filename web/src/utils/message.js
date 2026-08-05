/**
 * 自定义消息提示 & 确认框（替代 Element Plus ElMessage / ElMessageBox）
 */
import { createApp, h, Transition } from 'vue'

// ========== Toast ==========
let toastContainer = null
let toastTimer = null

function ensureContainer() {
  if (toastContainer) return toastContainer
  toastContainer = document.createElement('div')
  toastContainer.className = 'app-toast-container'
  document.body.appendChild(toastContainer)
  return toastContainer
}

function showToast(message, type = 'info', duration = 2500) {
  const container = ensureContainer()
  const toastApp = createApp({
    setup() {
      return () =>
        h(Transition, { name: 'toast-slide' }, {
          default: () =>
            h('div', { class: `app-toast toast-${type}` }, [
              h('span', { class: 'toast-icon', innerHTML: ICONS[type] || ICONS.info }),
              h('span', { class: 'toast-text' }, message),
            ]),
        })
    },
  })
  const mountEl = document.createElement('div')
  container.appendChild(mountEl)
  toastApp.mount(mountEl)

  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastApp.unmount()
    container.removeChild(mountEl)
  }, duration)
}

const ICONS = {
  success: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-5"/></svg>`,
  error: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
  warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
}

export const message = {
  success: (msg) => showToast(msg, 'success'),
  error: (msg) => showToast(msg, 'error'),
  warning: (msg) => showToast(msg, 'warning'),
  info: (msg) => showToast(msg, 'info'),
}

// ========== Confirm 弹窗 ==========
export function confirm(options) {
  const { title = '提示', message: msg, confirmText = '确定', cancelText = '取消', type = 'warning' } =
    typeof options === 'string' ? { message: options } : options

  return new Promise((resolve) => {
    const container = document.createElement('div')
    container.className = 'app-confirm-overlay'
    document.body.appendChild(container)

    const confirmApp = createApp({
      setup() {
        const close = (result) => {
          confirmApp.unmount()
          container.remove()
          resolve(result)
        }
        return () =>
          h(Transition, { name: 'confirm-fade' }, {
            default: () =>
              h('div', { class: 'app-confirm-card' }, [
                h('div', { class: 'confirm-header' }, [
                  h('span', { class: `confirm-icon icon-${type}`, innerHTML: ICONS[type] || ICONS.info }),
                  h('span', { class: 'confirm-title' }, title),
                ]),
                h('div', { class: 'confirm-body' }, msg),
                h('div', { class: 'confirm-footer' }, [
                  h('button', {
                    class: 'app-btn app-btn-ghost app-btn-default',
                    onClick: () => close(false),
                  }, cancelText),
                  h('button', {
                    class: `app-btn app-btn-default ${type === 'warning' ? 'app-btn-danger' : 'app-btn-primary'}`,
                    onClick: () => close(true),
                  }, confirmText),
                ]),
              ]),
          })
      },
    })
    confirmApp.mount(container)
  })
}
