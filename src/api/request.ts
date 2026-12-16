import axios from 'axios'

export const request = axios.create({
  baseURL: import.meta.env.PROD
    ? 'https://se3306-exp6.up.railway.app/api'
    : '/api',
})

request.interceptors.request.use((config: any) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

request.interceptors.response.use(
  (res: any) => res,
  (err: any) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      if (!location.pathname.includes('/login')) {
        alert('登录状态已失效，请重新登录')
      }
    }
    return Promise.reject(err)
  }
)
