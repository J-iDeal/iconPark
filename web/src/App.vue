<script setup>
import AppHeader from './components/AppHeader.vue'
</script>

<template>
  <div class="app-layout">
    <AppHeader />
    <div class="app-body">
      <router-view />
    </div>
  </div>
</template>

<style>
/* ===== 全局重置 & 科幻主题 ===== */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body,
#app {
  height: 100%;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',
    'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  background: #182a4a;
  color: #eef2f8;
}

::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: rgba(30, 50, 80, 0.6);
}
::-webkit-scrollbar-thumb {
  background: rgba(0, 180, 255, 0.35);
  border-radius: 3px;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 180, 255, 0.55);
}

.app-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background:
    radial-gradient(ellipse 80% 50% at 50% -20%, rgba(0, 200, 255, 0.06), transparent),
    radial-gradient(ellipse 60% 40% at 80% 80%, rgba(140, 100, 255, 0.04), transparent),
    #182a4a;
}

.app-body {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  position: relative;
}

.app-body::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
  background-size: 48px 48px;
  pointer-events: none;
  z-index: 0;
}

/* ===== AppButton ===== */
.app-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.25s;
  outline: none;
  white-space: nowrap;
  user-select: none;
  position: relative;
}
.app-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.app-btn-small {
  height: 30px;
  padding: 0 12px;
  font-size: 12px;
}
.app-btn-default {
  height: 36px;
  padding: 0 18px;
  font-size: 14px;
}
.app-btn-large {
  height: 44px;
  padding: 0 28px;
  font-size: 16px;
}

.app-btn-primary {
  background: linear-gradient(135deg, #0ea5e9, #3b82f6);
  border-color: #0ea5e9;
  color: #fff;
  box-shadow: 0 0 18px rgba(14, 165, 233, 0.25);
}
.app-btn-primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #38bdf8, #60a5fa);
  box-shadow: 0 0 28px rgba(14, 165, 233, 0.45);
  transform: translateY(-1px);
}

.app-btn-ghost {
  background: rgba(40, 60, 100, 0.6);
  border-color: rgba(100, 200, 255, 0.3);
  color: #d8e2f4;
}
.app-btn-ghost:hover:not(:disabled) {
  border-color: rgba(100, 200, 255, 0.55);
  color: #3bcfff;
  background: rgba(0, 180, 255, 0.12);
}

.app-btn-danger {
  background: rgba(239, 68, 68, 0.2);
  border-color: rgba(239, 68, 68, 0.4);
  color: #f87171;
}
.app-btn-danger:hover:not(:disabled) {
  background: rgba(239, 68, 68, 0.3);
  box-shadow: 0 0 18px rgba(239, 68, 68, 0.25);
}

.app-btn-text {
  background: transparent;
  border-color: transparent;
  color: #0ea5e9;
  padding-left: 4px;
  padding-right: 4px;
}
.app-btn-text:hover:not(:disabled) {
  color: #38bdf8;
  text-shadow: 0 0 10px rgba(14, 165, 233, 0.4);
}

.btn-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.25);
  border-top-color: #fff;
  border-radius: 50%;
  animation: btn-spin 0.6s linear infinite;
}
@keyframes btn-spin {
  to {
    transform: rotate(360deg);
  }
}

/* ===== AppInput ===== */
.app-input-wrap {
  display: flex;
  align-items: center;
  background: rgba(40, 60, 100, 0.5);
  border: 1px solid rgba(100, 200, 255, 0.25);
  border-radius: 8px;
  transition: border-color 0.3s, box-shadow 0.3s;
  padding: 0 12px;
  height: 38px;
  gap: 8px;
}
.app-input-wrap:hover {
  border-color: rgba(100, 200, 255, 0.45);
}
.app-input-wrap.is-focus {
  border-color: #0ea5e9;
  box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.15);
}
.app-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #eef2f8;
  font-size: 14px;
  font-family: inherit;
  min-width: 0;
}
.app-input::placeholder {
  color: rgba(180, 200, 230, 0.45);
}
.input-prefix {
  display: flex;
  align-items: center;
  color: rgba(100, 200, 255, 0.55);
  flex-shrink: 0;
}
.input-prefix svg {
  width: 18px;
  height: 18px;
}
.input-password-toggle,
.input-clear {
  display: flex;
  align-items: center;
  background: none;
  border: none;
  color: rgba(160, 180, 210, 0.5);
  cursor: pointer;
  flex-shrink: 0;
  padding: 2px;
}
.input-password-toggle svg,
.input-clear svg {
  width: 18px;
  height: 18px;
}
.input-password-toggle:hover,
.input-clear:hover {
  color: #00d4ff;
}

/* ===== AppDialog ===== */
.app-dialog-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
}
.app-dialog {
  background: rgba(28, 44, 70, 0.98);
  border: 1px solid rgba(100, 200, 255, 0.2);
  border-radius: 14px;
  box-shadow: 0 0 80px rgba(0, 150, 255, 0.15), 0 20px 60px rgba(0, 0, 0, 0.5);
  max-height: 80vh;
  display: flex;
  flex-direction: column;
}
.app-dialog-small {
  width: 400px;
}
.app-dialog-default {
  width: 520px;
}
.app-dialog-large {
  width: 680px;
}
.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 24px 14px;
  border-bottom: 1px solid rgba(0, 200, 255, 0.1);
}
.dialog-title {
  font-size: 17px;
  font-weight: 600;
  color: #e0e6f0;
}
.dialog-close {
  background: none;
  border: none;
  color: rgba(160, 180, 210, 0.6);
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
  transition: all 0.2s;
}
.dialog-close svg {
  width: 20px;
  height: 20px;
  stroke: currentColor;
}
.dialog-close:hover {
  color: #00d4ff;
  background: rgba(0, 200, 255, 0.08);
}
.dialog-body {
  padding: 20px 24px;
  overflow-y: auto;
  flex: 1;
}
.dialog-footer {
  padding: 14px 24px 18px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid rgba(0, 200, 255, 0.08);
}
.dialog-fade-enter-active,
.dialog-fade-leave-active {
  transition: opacity 0.3s;
}
.dialog-fade-enter-active .app-dialog,
.dialog-fade-leave-active .app-dialog {
  transition: transform 0.3s;
}
.dialog-fade-enter-from,
.dialog-fade-leave-to {
  opacity: 0;
}
.dialog-fade-enter-from .app-dialog {
  transform: translateY(-20px) scale(0.96);
}
.dialog-fade-leave-to .app-dialog {
  transform: translateY(-10px) scale(0.98);
}

/* ===== Toast ===== */
.app-toast-container {
  position: fixed;
  top: 32px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 300;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  pointer-events: none;
}
.app-toast {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  backdrop-filter: blur(12px);
  border: 1px solid;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  pointer-events: auto;
}
.toast-icon svg {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}
.toast-success {
  background: rgba(16, 40, 30, 0.95);
  border-color: rgba(34, 197, 94, 0.3);
  color: #4ade80;
}
.toast-error {
  background: rgba(40, 16, 20, 0.95);
  border-color: rgba(239, 68, 68, 0.3);
  color: #f87171;
}
.toast-warning {
  background: rgba(40, 35, 16, 0.95);
  border-color: rgba(251, 191, 36, 0.3);
  color: #fbbf24;
}
.toast-info {
  background: rgba(16, 25, 45, 0.95);
  border-color: rgba(14, 165, 233, 0.3);
  color: #38bdf8;
}
.toast-slide-enter-active,
.toast-slide-leave-active {
  transition: all 0.35s;
}
.toast-slide-enter-from {
  opacity: 0;
  transform: translateY(-20px);
}
.toast-slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* ===== Confirm ===== */
.app-confirm-overlay {
  position: fixed;
  inset: 0;
  z-index: 250;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
}
.app-confirm-card {
  background: rgba(28, 44, 70, 0.98);
  border: 1px solid rgba(100, 200, 255, 0.2);
  border-radius: 14px;
  padding: 24px;
  width: 380px;
  box-shadow: 0 0 60px rgba(0, 150, 255, 0.12), 0 20px 60px rgba(0, 0, 0, 0.5);
}
.confirm-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}
.confirm-icon svg {
  width: 24px;
  height: 24px;
}
.icon-warning {
  color: #fbbf24;
}
.icon-info {
  color: #38bdf8;
}
.icon-error {
  color: #f87171;
}
.confirm-title {
  font-size: 17px;
  font-weight: 600;
  color: #e0e6f0;
}
.confirm-body {
  font-size: 14px;
  color: #8a9fc0;
  line-height: 1.6;
  margin-bottom: 20px;
}
.confirm-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
.confirm-fade-enter-active,
.confirm-fade-leave-active {
  transition: opacity 0.25s;
}
.confirm-fade-enter-from,
.confirm-fade-leave-to {
  opacity: 0;
}

/* ===== 自定义 Checkbox ===== */
.app-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 13px;
  color: #d0ddf0;
  user-select: none;
  height: 34px;
  padding: 0 14px;
  border-radius: 8px;
  border: 1px solid rgba(100, 200, 255, 0.25);
  background: rgba(40, 60, 100, 0.45);
  transition: all 0.25s;
}
.app-checkbox:hover {
  border-color: rgba(100, 200, 255, 0.45);
}
.app-checkbox.is-checked {
  border-color: #00d4ff;
  background: rgba(0, 180, 255, 0.1);
  color: #00d4ff;
}
.app-checkbox .check-box {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  border: 1.5px solid rgba(0, 180, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}
.app-checkbox.is-checked .check-box {
  background: #0ea5e9;
  border-color: #0ea5e9;
}
.app-checkbox .check-box svg {
  width: 12px;
  height: 12px;
  stroke: #fff;
  opacity: 0;
  transition: opacity 0.2s;
}
.app-checkbox.is-checked .check-box svg {
  opacity: 1;
}

/* ===== 自定义 Tag ===== */
.app-tag {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  background: rgba(40, 60, 100, 0.5);
  border: 1px solid rgba(120, 160, 200, 0.3);
  color: #9ab8d8;
}

/* ===== 自定义 Empty ===== */
.app-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: rgba(180, 200, 230, 0.5);
}
.app-empty svg {
  width: 72px;
  height: 72px;
  margin-bottom: 16px;
  opacity: 0.4;
}
.app-empty p {
  font-size: 14px;
}

/* ===== 自定义 Radio ===== */
.app-radio-group {
  display: flex;
  gap: 16px;
}
.app-radio {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  color: #8a9fc0;
}
.app-radio .radio-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1.5px solid rgba(0, 200, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}
.app-radio.is-checked .radio-dot {
  border-color: #0ea5e9;
}
.app-radio.is-checked .radio-dot::after {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #0ea5e9;
}
.app-radio.is-checked {
  color: #e0e6f0;
}

/* ===== 自定义 Upload 区域 ===== */
.app-upload-area {
  border: 1px dashed rgba(100, 200, 255, 0.3);
  border-radius: 12px;
  padding: 32px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  background: rgba(40, 60, 100, 0.3);
}
.app-upload-area:hover {
  border-color: rgba(100, 200, 255, 0.55);
  background: rgba(0, 180, 255, 0.08);
}
.app-upload-area svg {
  width: 36px;
  height: 36px;
  color: #0ea5e9;
  margin-bottom: 10px;
}
.app-upload-area p {
  font-size: 13px;
  color: #7a90b8;
}

/* ===== 表格 ===== */
.app-table {
  width: 100%;
  border-collapse: collapse;
}
.app-table th {
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: #7a90b8;
  padding: 10px 12px;
  border-bottom: 1px solid rgba(0, 200, 255, 0.12);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.app-table td {
  padding: 10px 12px;
  font-size: 13px;
  color: #c8d8f0;
  border-bottom: 1px solid rgba(0, 200, 255, 0.08);
}
.app-table tbody tr:hover td {
  background: rgba(0, 180, 255, 0.03);
}
</style>
