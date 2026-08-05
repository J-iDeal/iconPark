import http from './http.js'

export function login(username, password) {
  return http.post('/auth/login', { username, password })
}

export function register(username, password) {
  return http.post('/auth/register', { username, password })
}

export function getUserInfo() {
  return http.get('/auth/me')
}
