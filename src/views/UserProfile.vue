<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { request } from '../api/request'
import { useDemoStore } from '../stores/demo'

const route = useRoute()
const router = useRouter()
const store = useDemoStore()
const id = computed(() => route.params.id as string)

// 用 TanStack Query：queryKey 里放 id，换用户自动重新请求
const { data, isPending, isError, error, refetch } = useQuery({
  queryKey: ['user', id],
  queryFn: async () => {
    // 故障四复现：顶栏开关勾上时告诉后端 FAIL_USER
    const url = store.mockFail
      ? `http://localhost:8787/api/user/${id.value}`  // 本地 dev 走真实后端 mock
      : `/user/${id.value}`
    const { data } = await request.get(url.startsWith('http') ? url.replace('http://localhost:8787', '') : url)
    return data
  },
  retry: 0,
})

// 故障四：接口失败 → 写进 store，顶栏挂红条
watch(isError, (v) => {
  if (v && error.value) {
    const msg = (error.value as any)?.response?.data?.message || String(error.value)
    store.lastError = `接口失败：${msg}`
  }
})

function edit() { alert('按钮级鉴权：只有 canEdit=true 的用户能看到这个按钮。F12 里删掉 v-if 属性就能看见，但接口层会拦住。') }
</script>

<template>
  <div class="container">
    <div class="card">
      <div v-if="isPending" class="loading">加载中…</div>

      <!-- 故障一修法：可选链 + loading 兜底 -->
      <!-- unsafeNull 开关勾上时，故意不判空 → 白屏复现 -->
      <template v-else-if="!store.unsafeNull">
        <div class="user-info">
          <div class="avatar">{{ data?.avatar ?? '👤' }}</div>
          <div>
            <h2>{{ data?.name ?? '（还没有数据）' }}
              <span class="badge badge-admin" v-if="data?.isAdmin">管理员</span>
            </h2>
            <div class="meta">
              粉丝 {{ data?.fans ?? 0 }} ·
              ID {{ data?.id }}
              <span class="badge badge-green" v-if="data?.canEdit">可编辑</span>
            </div>
          </div>
        </div>
        <div style="margin-top:20px">
          <button class="btn" @click="() => refetch()">🔄 刷新</button>
          <button class="btn btn-secondary" style="margin-left:10px" @click="router.push(`/user/${id}/fans`)">👥 粉丝列表</button>
          <button class="btn btn-danger" style="margin-left:10px" v-if="data?.canEdit" @click="edit">✏️ 编辑资料</button>
        </div>
      </template>

      <!-- 故障一复现：开关勾上，不判空，抛 TypeError → Vue 放弃整块子树 → 白屏 -->
      <template v-else>
        <div class="user-info">
          <div class="avatar">{{ data.name }}</div>
          <div>
            <h2>{{ data.name }}</h2>
            <div class="meta">粉丝 {{ data.fans }} · ID {{ data.id }}</div>
          </div>
        </div>
      </template>
    </div>

    <p style="text-align:center;font-size:13px;color:var(--text-muted)">
      queryKey: ['user', {{ id }}] —— 换人自动重新请求，把 id 放进 key 是关键
    </p>
  </div>
</template>
