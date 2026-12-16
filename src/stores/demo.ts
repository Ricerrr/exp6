import { defineStore } from 'pinia'
import { ref } from 'vue'

// 和 exp06 类似：顶栏开关 + lastError 红条
export const useDemoStore = defineStore('demo', () => {
  const unsafeNull = ref(false)    // 开关：触发故障一白屏
  const mockFail = ref(false)      // 开关：触发故障四 500
  const virtualScroll = ref(true)  // 开关：虚拟滚动
  const lastError = ref<string>('')

  const token = ref<string | null>(localStorage.getItem('token'))

  function setToken(t: string | null) {
    token.value = t
    if (t) localStorage.setItem('token', t)
    else localStorage.removeItem('token')
  }

  return { unsafeNull, mockFail, virtualScroll, lastError, token, setToken }
})
