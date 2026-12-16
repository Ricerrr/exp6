// 零依赖 mock 接口：node server/index.mjs
// 和 exp06 技术栈一样（node:http），但我加了 44 号用户、isAdmin、stats 接口
import { createServer } from 'node:http'

const PORT = process.env.PORT || 8787
const TOKEN = 'demo-token-abc'

// 洞二的安全写法：密钥只在服务端
const AI_KEY = process.env.AI_KEY || 'sk-server-side-only'

// FAIL_USER=1 → /api/user/42 返回 500
const FAIL_USER = process.env.FAIL_USER === '1'

const USERS = {
  42: { id: 42, name: '李雷', fans: 5000, canEdit: true, isAdmin: true, avatar: '🧑‍💼' },
  43: { id: 43, name: '韩梅梅', fans: 1200, canEdit: false, isAdmin: false, avatar: '👩‍🎓' },
  44: { id: 44, name: '王小明', fans: 88, canEdit: false, isAdmin: false, avatar: '🧑‍🔬' },
}

function makeFans(count, prefix) {
  return Array.from({ length: count }, (_, i) => ({ id: i + 1, name: prefix + (i + 1) }))
}

function ok(res, data, code = 200) {
  res.statusCode = code
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.end(JSON.stringify(data))
}

createServer((req, res) => {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    return res.end()
  }

  const url = new URL(req.url, 'http://localhost')
  const path = url.pathname
  const auth = req.headers.authorization || ''

  if (path === '/api/login') {
    return ok(res, { token: TOKEN })
  }

  // 洞二的正确姿势：密钥不出服务端
  if (path === '/api/chat') {
    return ok(res, {
      reply: '（服务端拿着密钥调模型）部署密钥长度 ' + AI_KEY.length + '，前端从来没拿到它',
    })
  }

  // 额外接口：统计（不用鉴权）
  if (path === '/api/stats') {
    return ok(res, { users: 3, totalFans: 6288 })
  }

  if (path.startsWith('/api/')) {
    if (auth !== `Bearer ${TOKEN}`) {
      return ok(res, { message: '未授权：收到的 Authorization 是「' + auth + '」' }, 401)
    }
  }

  if (FAIL_USER && path === '/api/user/42') {
    return ok(res, { message: '服务器开小差了' }, 500)
  }

  const m = path.match(/^\/api\/user\/(\d+)(\/fans)?$/)
  if (m) {
    const user = USERS[m[1]]
    if (!user) return ok(res, { message: '用户不存在' }, 404)
    if (m[2]) return ok(res, makeFans(user.fans, user.name.slice(0, 1) + '的粉'))
    return ok(res, user)
  }

  return ok(res, { message: 'not found' }, 404)
}).listen(PORT, () => {
  console.log(`[server] http://localhost:${PORT}`)
})
