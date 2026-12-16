<script setup lang="ts">
import { ref } from 'vue'
import DOMPurify from 'dompurify'
import { request } from '../api/request'

// 洞一：危险 payload —— 图片加载失败时 onerror 执行
const malicious = '<img src=x onerror="document.body.style.background=\'#fecaca\';this.nextElementSibling.textContent=\'onerror 里的代码被执行了！\'" /><span></span>'

// 洞二：前端密钥 —— 只要写在 VITE_ 变量里就会被打包进前端产物
const exposedKey = ref('VITE_FAKE_KEY=sk-exposed-1234567890')

// 洞二：安全做法 —— 密钥在服务端，前端调接口
const chatReply = ref('')
async function callChat() {
  const { data } = await request.get('/chat')
  chatReply.value = data.reply
}
</script>

<template>
  <div class="container">
    <h1 class="page-title">🛡️ 安全三洞对照</h1>

    <!-- 洞一：v-html 注入 -->
    <div class="card">
      <h2 style="font-size:16px;margin-bottom:12px">洞一 · v-html 注入</h2>
      <div class="security-section">
        <div class="security-card danger">
          <h4>❌ 危险写法 v-html</h4>
          <div class="content" v-html="malicious"></div>
          <div class="code">v-html="malicious"</div>
        </div>
        <div class="security-card safe">
          <h4>✅ 安全写法 插值</h4>
          <div class="content">{{ malicious }}</div>
          <div class="code">{{ malicious }}</div>
        </div>
        <div class="security-card safe">
          <h4>✅ 必须富文本 → DOMPurify</h4>
          <div class="content" v-html="DOMPurify.sanitize(malicious)"></div>
          <div class="code">DOMPurify.sanitize()</div>
        </div>
      </div>
    </div>

    <!-- 洞二：密钥进前端 -->
    <div class="card">
      <h2 style="font-size:16px;margin-bottom:12px">洞二 · 密钥进前端</h2>
      <div class="security-section">
        <div class="security-card danger">
          <h4>❌ 前端密钥（VITE_ 前缀）</h4>
          <div class="content">{{ exposedKey }}…</div>
          <p style="font-size:12px;color:var(--danger);margin-top:8px">npm run build 后在产物里能搜到原封不动的字符串。</p>
        </div>
        <div class="security-card safe" style="grid-column: span 2">
          <h4>✅ 密钥留服务端</h4>
          <button class="btn" @click="callChat">调一次 /api/chat</button>
          <div class="content" style="margin-top:10px">{{ chatReply || '点按钮看后端怎么藏密钥' }}</div>
        </div>
      </div>
    </div>

    <!-- 洞三：依赖投毒 -->
    <div class="card">
      <h2 style="font-size:16px;margin-bottom:12px">洞三 · 依赖投毒</h2>
      <div class="security-section">
        <div class="security-card">
          <h4>🔍 查漏洞</h4>
          <div class="code">npm audit</div>
          <p style="font-size:12px;margin-top:8px">列出 high / critical</p>
        </div>
        <div class="security-card">
          <h4>🛠 自动修</h4>
          <div class="code">npm audit fix</div>
          <p style="font-size:12px;margin-top:8px">能升的自动升</p>
        </div>
        <div class="security-card">
          <h4>📝 核对拼写</h4>
          <div class="code">lodash ≠ lodahs</div>
          <p style="font-size:12px;margin-top:8px">少一个横杠都装到仿冒包</p>
        </div>
      </div>
    </div>
  </div>
</template>
