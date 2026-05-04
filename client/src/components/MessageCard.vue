<template>
  <div class="message-card">
    <div class="message-header">
      <span class="message-author">{{ message.user.username }}</span>
      <span class="message-time">{{ formattedTime }}</span>
    </div>
    <div class="message-content">{{ message.content }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { MessageWithUser } from '@/types/message'

interface Props {
  message: MessageWithUser
}

const props = defineProps<Props>()

const formattedTime = computed(() => {
  return new Date(props.message.createdAt).toLocaleString('zh-CN')
})
</script>
