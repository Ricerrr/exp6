<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { request } from '../api/request'
import { useDemoStore } from '../stores/demo'

const route = useRoute()
const store = useDemoStore()
const id = computed(() => route.params.id as string)

const { data, isPending } = useQuery({
  queryKey: ['fans', id],
  queryFn: async () => {
    const { data } = await request.get(`/user/${id.value}/fans`)
    return data as { id: number; name: string }[]
  },
})

const PAGE_SIZE = 30
const TOTAL_HEIGHT = 600

// 故障三：虚拟滚动 —— 只渲染眼前十几行，外层撑满总高度
const scrollOffset = computed(() => 0) // 简化版，直接用 slice 前 30
const visibleRows = computed(() => data.value?.slice(0, PAGE_SIZE) ?? [])

const domCount = computed(() => {
  if (store.virtualScroll) return PAGE_SIZE
  return data.value?.length ?? 0
})
</script>

<template>
  <div class="container">
    <div class="card">
      <h1 class="page-title">👥 粉丝列表（{{ data?.length ?? 0 }} 人）</h1>

      <div style="margin-bottom:16px;display:flex;gap:12px;align-items:center">
        <span style="font-size:13px;color:var(--text-muted)">
          当前渲染方式：
          <strong :style="{ color: store.virtualScroll ? '#10b981' : '#dc2626' }">
            {{ store.virtualScroll ? '虚拟滚动' : '全量渲染' }}
          </strong>
        </span>
        <span style="font-size:13px;color:var(--text-muted)">DOM 节点：<strong>{{ domCount }}</strong></span>
      </div>

      <!-- 外层撑总高度，内层 translate 顶到位 -->
      <div class="virtual-scroll" :style="{ height: `${TOTAL_HEIGHT}px` }">
        <div :style="{ height: `${(data?.length ?? 0) * 40}px`, position: 'relative' }">
          <div
            :style="{ transform: `translateY(${scrollOffset}px)`, position: 'absolute', top: 0, left: 0, right: 0 }"
          >
            <template v-if="store.virtualScroll">
              <div class="row" v-for="f in visibleRows" :key="f.id">{{ f.id }}. {{ f.name }}</div>
            </template>
            <template v-else>
              <div class="row" v-for="f in data" :key="f.id">{{ f.id }}. {{ f.name }}</div>
            </template>
          </div>
        </div>
      </div>

      <p style="margin-top:20px;font-size:13px;color:var(--text-muted)">
        打开 Elements 面板搜 <code>.row</code> 数节点：虚拟滚动 30 个，全量渲染 {{ data?.length ?? 0 }} 个。<br/>
        虚拟滚动省的是 DOM 数量，不是数据条数——数据仍在内存里，只是不往页面上画。
      </p>
    </div>
  </div>
</template>
