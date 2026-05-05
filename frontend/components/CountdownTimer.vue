<template>
  <div class="countdown-timer" :class="status">
    <div class="status-badge">
      <UBadge 
        :color="badgeColor" 
        :variant="status === 'active' ? 'solid' : 'soft'"
        size="lg"
      >
        {{ statusText }}
      </UBadge>
    </div>
    
    <div v-if="showCountdown" class="countdown-display">
      <div class="countdown-label">{{ countdownLabel }}</div>
      <div class="time-display">
        <div class="time-unit">
          <span class="time-value">{{ formattedTime.hours }}</span>
          <span class="time-label">时</span>
        </div>
        <span class="time-separator">:</span>
        <div class="time-unit">
          <span class="time-value">{{ formattedTime.minutes }}</span>
          <span class="time-label">分</span>
        </div>
        <span class="time-separator">:</span>
        <div class="time-unit">
          <span class="time-value">{{ formattedTime.seconds }}</span>
          <span class="time-label">秒</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

interface Props {
  status: 'not_started' | 'active' | 'ended'
  timeRemaining: number
}

const props = defineProps<Props>()

const currentTime = ref(props.timeRemaining)
let timer: NodeJS.Timeout | null = null

const showCountdown = computed(() => {
  return props.status !== 'ended'
})

const statusText = computed(() => {
  switch (props.status) {
    case 'not_started':
      return '选课尚未开始'
    case 'active':
      return '选课进行中'
    case 'ended':
      return '选课已结束'
    default:
      return ''
  }
})

const badgeColor = computed(() => {
  switch (props.status) {
    case 'not_started':
      return 'orange'
    case 'active':
      return 'primary'
    case 'ended':
      return 'gray'
    default:
      return 'gray'
  }
})

const countdownLabel = computed(() => {
  return props.status === 'not_started' ? '距离开始' : '距离结束'
})

const formattedTime = computed(() => {
  const totalSeconds = Math.floor(currentTime.value / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  
  return {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0')
  }
})

onMounted(() => {
  currentTime.value = props.timeRemaining
  
  timer = setInterval(() => {
    if (currentTime.value > 0) {
      currentTime.value -= 1000
    } else {
      if (timer) {
        clearInterval(timer)
      }
    }
  }, 1000)
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})
</script>

<style scoped>
.countdown-timer {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.countdown-timer.active {
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
}

.countdown-timer.not_started {
  background: linear-gradient(135deg, #fff7ed 0%, #fed7aa 100%);
}

.countdown-timer.ended {
  background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
}

.status-badge {
  margin-bottom: 16px;
}

.countdown-display {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.countdown-label {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 12px;
}

.time-display {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.time-unit {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: white;
  padding: 12px 16px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  min-width: 60px;
}

.time-value {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  line-height: 1;
}

.time-label {
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
}

.time-separator {
  font-size: 24px;
  font-weight: 700;
  color: #3b82f6;
  line-height: 1;
}
</style>
