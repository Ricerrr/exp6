<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { request } from '../api/request'
import { useDemoStore } from '../stores/demo'

const route = useRoute()
const router = useRouter()
const store = useDemoStore()
const loading = ref(false)
const err = ref('')

async function login() {
  loading.value = true
  err.value = ''
  try {
    const { data } = await request.post('/login')
    store.setToken(data.token)
    const redirect = (route.query.redirect as string) || '/user/42'
    router.replace(redirect)
  } catch (e: any) {
    err.value = e?.response?.data?.message || '登录失败'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="container">
    <div class="card">
      <h1 class="page-title">🔐 登录</h1>
      <p style="color:var(--text-muted);margin-bottom:20px">点按钮就行，后端返回固定 token。</p>
      <button class="btn" @click="login" :disabled="loading">
        {{ loading ? '登录中…' : '一键登录' }}
      </button>
      <p v-if="err" style="color:var(--danger);margin-top:12px">{{ err }}</p>
      <p style="margin-top:20px;font-size:13px;color:var(--text-muted)">
        登录后会回到你原来要去的页面（redirect 参数）。
      </p>
    </div>
  </div>
</template>
