<script setup lang="ts">
import { useDemoStore } from './stores/demo'
const store = useDemoStore()

function dismissError() { store.lastError = '' }
function logout() { store.setToken(null); location.href = '/login' }
</script>

<template>
  <div class="app-header">
    <div class="title">🧪 调试实战 · Exp6</div>
    <nav>
      <router-link to="/user/42">用户42</router-link>
      <router-link to="/user/43">用户43</router-link>
      <router-link to="/user/44">用户44</router-link>
      <router-link to="/security">安全演示</router-link>
      <router-link to="/login" v-if="!store.token">登录</router-link>
      <a href="#" v-else @click.prevent="logout">退出</a>
    </nav>
    <div class="switches">
      <label><input type="checkbox" v-model="store.unsafeNull" /> 故障一白屏</label>
      <label><input type="checkbox" v-model="store.mockFail" /> 故障四500</label>
      <label><input type="checkbox" v-model="store.virtualScroll" /> 虚拟滚动</label>
    </div>
  </div>
  <div class="error-bar" v-if="store.lastError">
    <span>⚠️ {{ store.lastError }}</span>
    <button @click="dismissError">知道了</button>
  </div>
  <router-view />
</template>
