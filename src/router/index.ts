import { createRouter, createWebHistory } from 'vue-router'
import UserProfile from '../views/UserProfile.vue'
import FansList from '../views/FansList.vue'
import Login from '../views/Login.vue'
import SecurityDemo from '../views/SecurityDemo.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/user/42' },
    { path: '/login', component: Login },
    { path: '/user/:id(\\d+)', component: UserProfile, meta: { requiresAuth: true } },
    { path: '/user/:id(\\d+)/fans', component: FansList, meta: { requiresAuth: true } },
    { path: '/security', component: SecurityDemo },
  ],
})

// 第一层：守卫管"进不进得来"
router.beforeEach((to) => {
  const token = localStorage.getItem('token')
  if (to.meta.requiresAuth && !token) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (to.path === '/login' && token) {
    return { path: (to.query.redirect as string) || '/user/42' }
  }
})

export default router
