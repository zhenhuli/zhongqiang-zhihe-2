<template>
  <Teleport to="body">
    <div v-if="visible" class="modal" @click.self="handleClose">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ mode === 'login' ? '登录' : '注册' }}</h2>
          <button class="modal-close" @click="handleClose">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="handleSubmit">
            <div class="form-group">
              <label for="auth-username">用户名</label>
              <input
                v-model="form.username"
                id="auth-username"
                type="text"
                class="form-input"
                required
                placeholder="请输入用户名"
              />
            </div>
            <div class="form-group">
              <label for="auth-password">密码</label>
              <input
                v-model="form.password"
                id="auth-password"
                type="password"
                class="form-input"
                required
                placeholder="请输入密码"
              />
            </div>
            <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
                {{ isSubmitting ? (mode === 'login' ? '登录中...' : '注册中...') : (mode === 'login' ? '登录' : '注册') }}
              </button>
            </div>
            <div class="auth-switch">
              <span>{{ mode === 'login' ? '还没有账号？' : '已有账号？' }}</span>
              <button type="button" class="btn btn-link" @click="toggleMode">
                {{ mode === 'login' ? '立即注册' : '立即登录' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { login, register } from '@/api/auth'

interface Props {
  visible: boolean
  initialMode?: 'login' | 'register'
}

const props = withDefaults(defineProps<Props>(), {
  initialMode: 'login'
})

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'success'): void
  (e: 'submit-message'): void
}>()

const authStore = useAuthStore()

const mode = ref<'login' | 'register'>(props.initialMode)
const form = ref({
  username: '',
  password: ''
})
const errorMessage = ref('')
const isSubmitting = ref(false)

const toggleMode = () => {
  mode.value = mode.value === 'login' ? 'register' : 'login'
  errorMessage.value = ''
}

const handleClose = () => {
  emit('update:visible', false)
}

const handleSubmit = async () => {
  if (!form.value.username.trim() || !form.value.password) {
    errorMessage.value = '请填写用户名和密码'
    return
  }
  
  if (mode.value === 'register' && form.value.password.length < 6) {
    errorMessage.value = '密码至少需要6位'
    return
  }
  
  isSubmitting.value = true
  errorMessage.value = ''
  
  try {
    const data = mode.value === 'login'
      ? await login(form.value)
      : await register(form.value)
    
    authStore.setAuth(data)
    emit('success')
    
    if (mode.value === 'login') {
      emit('submit-message')
    }
    
    handleClose()
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || (mode.value === 'login' ? '登录失败' : '注册失败')
  } finally {
    isSubmitting.value = false
  }
}

watch(() => props.visible, (val) => {
  if (val) {
    mode.value = props.initialMode
    form.value = { username: '', password: '' }
    errorMessage.value = ''
  }
})
</script>
