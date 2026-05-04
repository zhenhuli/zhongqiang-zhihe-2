<template>
  <div class="app">
    <header class="header">
      <h1 class="logo">📝 在线留言板</h1>
      <div class="user-info">
        <template v-if="authStore.isLoggedIn">
          <span class="user-display">👋 {{ authStore.user?.username }}</span>
          <button class="btn btn-secondary" @click="handleLogout">退出</button>
        </template>
        <template v-else>
          <button class="btn btn-secondary" @click="showAuthModal = true">登录 / 注册</button>
        </template>
      </div>
    </header>

    <main class="main">
      <section class="post-section">
        <h2>发表留言</h2>
        <form class="message-form" @submit.prevent="handleSubmitMessage">
          <textarea
            v-model="messageContent"
            class="message-textarea"
            placeholder="写下你的留言..."
            required
          ></textarea>
          <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
            {{ isSubmitting ? '提交中...' : '提交留言' }}
          </button>
        </form>
      </section>

      <section class="messages-section">
        <div class="section-header">
          <h2>所有人的留言</h2>
          <span class="refresh-indicator">🔄 自动刷新中</span>
        </div>
        <div class="messages-list">
          <MessageCard v-for="message in messages" :key="message.id" :message="message" />
          <div v-if="messages.length === 0 && !isLoading" class="empty-message">
            暂无留言，快来发表第一条吧！
          </div>
          <div v-if="isLoading" class="loading">加载中...</div>
        </div>
        <div class="pagination" v-if="totalPages > 1">
          <button
            class="pagination-btn"
            :disabled="currentPage === 1"
            @click="handlePageChange(currentPage - 1)"
          >上一页</button>
          <span class="pagination-info">第 {{ currentPage }} / {{ totalPages }} 页</span>
          <button
            class="pagination-btn"
            :disabled="currentPage === totalPages"
            @click="handlePageChange(currentPage + 1)"
          >下一页</button>
        </div>
      </section>
    </main>

    <AuthModal
      v-model:visible="showAuthModal"
      :initial-mode="authMode"
      @success="handleAuthSuccess"
      @submit-message="handleSubmitAfterAuth"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { getMessages, getLatestMessages, createMessage } from '@/api/message'
import type { MessageWithUser } from '@/types/message'
import MessageCard from '@/components/MessageCard.vue'
import AuthModal from '@/components/AuthModal.vue'

const authStore = useAuthStore()

const messageContent = ref('')
const messages = ref<MessageWithUser[]>([])
const currentPage = ref(1)
const totalPages = ref(1)
const isLoading = ref(false)
const isSubmitting = ref(false)
const showAuthModal = ref(false)
const authMode = ref<'login' | 'register'>('login')
const pendingMessageContent = ref('')
let latestTimestamp = new Date(0)
let refreshInterval: number | null = null

const loadMessages = async (page: number = 1) => {
  isLoading.value = true
  try {
    const response = await getMessages(page, 10)
    messages.value = response.data
    currentPage.value = response.page
    totalPages.value = Math.ceil(response.total / response.limit)
    
    if (messages.value.length > 0) {
      latestTimestamp = new Date(messages.value[0].createdAt)
    }
  } catch (error) {
    console.error('Failed to load messages:', error)
  } finally {
    isLoading.value = false
  }
}

const refreshNewMessages = async () => {
  try {
    const newMessages = await getLatestMessages(latestTimestamp)
    
    if (newMessages.length > 0) {
      latestTimestamp = new Date(newMessages[0].createdAt)
      
      if (currentPage.value === 1) {
        const existingIds = new Set(messages.value.map(m => m.id))
        const uniqueNewMessages = newMessages.filter(m => !existingIds.has(m.id))
        messages.value = [...uniqueNewMessages, ...messages.value]
      }
    }
  } catch (error) {
    console.error('Failed to refresh messages:', error)
  }
}

const handlePageChange = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    loadMessages(page)
  }
}

const handleSubmitMessage = async () => {
  if (!messageContent.value.trim()) return
  
  if (!authStore.isLoggedIn) {
    pendingMessageContent.value = messageContent.value
    authMode.value = 'login'
    showAuthModal.value = true
    return
  }
  
  isSubmitting.value = true
  try {
    await createMessage({ content: messageContent.value.trim() })
    messageContent.value = ''
    
    if (currentPage.value === 1) {
      await loadMessages(1)
    }
  } catch (error: any) {
    if (error.response?.status === 401) {
      authStore.logout()
      pendingMessageContent.value = messageContent.value
      authMode.value = 'login'
      showAuthModal.value = true
    } else {
      alert('提交失败：' + (error.message || '未知错误'))
    }
  } finally {
    isSubmitting.value = false
  }
}

const handleLogout = () => {
  authStore.logout()
}

const handleAuthSuccess = () => {
  showAuthModal.value = false
}

const handleSubmitAfterAuth = async () => {
  if (pendingMessageContent.value.trim()) {
    messageContent.value = pendingMessageContent.value
    pendingMessageContent.value = ''
    await handleSubmitMessage()
  }
}

watch(showAuthModal, (val) => {
  if (!val) {
    pendingMessageContent.value = ''
  }
})

onMounted(() => {
  loadMessages(1)
  refreshInterval = window.setInterval(refreshNewMessages, 5000)
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>
