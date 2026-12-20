import api, { tokenStore } from './api.js'

export async function register({ name, username, email, password, confirmPassword }) {
  const { data } = await api.post('/auth/register/', {
    name,
    username,
    email,
    password,
    confirm_password: confirmPassword
  })
  tokenStore.set({ access: data.access, refresh: data.refresh, user: data.user })
  return data.user
}

export async function login({ username, password }) {
  const { data } = await api.post('/auth/login/', { username, password })
  tokenStore.set({ access: data.access, refresh: data.refresh, user: data.user })
  return data.user
}

export function logout() {
  tokenStore.clear()
}

export async function fetchMe() {
  const { data } = await api.get('/auth/me/')
  tokenStore.set({ user: data })
  return data
}

export function getStoredUser() {
  return tokenStore.getUser()
}

export function isAuthenticated() {
  return Boolean(tokenStore.getAccess())
}
