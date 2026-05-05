<template>
  <div class="countdown-timer" :class="statusClass">
    <div class="timer-display">
      <template v-if="isUpcoming">
        <div class="timer-label">距离开始</div>
      </template>
      <template v-else-if="isActive">
        <div class="timer-label">剩余时间</div>
      </template>
      <template v-else>
        <div class="timer-label">竞拍已结束</div>
      </template>
      
      <div v-if="!isEnded" class="timer-value">
        <span class="time-unit">{{ days }}</span>
        <span class="time-separator">:</span>
        <span class="time-unit">{{ hours }}</span>
        <span class="time-separator">:</span>
        <span class="time-unit">{{ minutes }}</span>
        <span class="time-separator">:</span>
        <span class="time-unit">{{ seconds }}</span>
      </div>
      
      <div v-else class="ended-message">
        <template v-if="hasWinner">
          <span class="winner-text">🏆 获胜者: {{ winnerName }}</span>
        </template>
        <template v-else>
          <span class="no-winner-text">无人竞拍</span>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);

const props = defineProps<{
  startTime: string | Date;
  endTime: string | Date;
  status: 'upcoming' | 'active' | 'ended';
  winnerName?: string;
}>();

const currentTime = ref(dayjs());
let intervalId: ReturnType<typeof setInterval> | null = null;

const startDate = computed(() => dayjs(props.startTime));
const endDate = computed(() => dayjs(props.endTime));

const isUpcoming = computed(() => props.status === 'upcoming');
const isActive = computed(() => props.status === 'active');
const isEnded = computed(() => props.status === 'ended');
const hasWinner = computed(() => !!props.winnerName);

const targetTime = computed(() => {
  if (isUpcoming.value) {
    return startDate.value;
  }
  return endDate.value;
});

const remainingTime = computed(() => {
  const diff = targetTime.value.diff(currentTime.value);
  if (diff <= 0) {
    return dayjs.duration(0);
  }
  return dayjs.duration(diff);
});

const days = computed(() => String(remainingTime.value.days()).padStart(2, '0'));
const hours = computed(() => String(remainingTime.value.hours()).padStart(2, '0'));
const minutes = computed(() => String(remainingTime.value.minutes()).padStart(2, '0'));
const seconds = computed(() => String(remainingTime.value.seconds()).padStart(2, '0'));

const statusClass = computed(() => {
  if (isEnded.value) return 'ended';
  if (isActive.value) return 'active';
  return 'upcoming';
});

onMounted(() => {
  intervalId = setInterval(() => {
    currentTime.value = dayjs();
  }, 1000);
});

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId);
  }
});
</script>

<style scoped>
.countdown-timer {
  padding: 20px;
  border-radius: 8px;
  text-align: center;
  transition: all 0.3s ease;
}

.countdown-timer.upcoming {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

.countdown-timer.active {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
  animation: pulse 2s infinite;
}

.countdown-timer.ended {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  color: white;
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(79, 172, 254, 0.4);
  }
  50% {
    box-shadow: 0 0 0 10px rgba(79, 172, 254, 0);
  }
}

.timer-label {
  font-size: 14px;
  margin-bottom: 10px;
  font-weight: 500;
  opacity: 0.9;
}

.timer-value {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 5px;
}

.time-unit {
  background: rgba(0, 0, 0, 0.2);
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 24px;
  font-weight: bold;
  font-family: 'Courier New', monospace;
  min-width: 45px;
}

.time-separator {
  font-size: 24px;
  font-weight: bold;
}

.ended-message {
  font-size: 18px;
  font-weight: 500;
}

.winner-text {
  display: block;
  font-size: 20px;
}

.no-winner-text {
  opacity: 0.8;
}

@media (max-width: 768px) {
  .time-unit {
    font-size: 18px;
    padding: 6px 8px;
    min-width: 35px;
  }
  
  .time-separator {
    font-size: 18px;
  }
}
</style>
