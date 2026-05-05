<template>
  <div class="course-card" :class="{ 'is-enrolled': isEnrolled, 'is-full': course.remaining === 0 }">
    <div class="course-header">
      <h3 class="course-name">{{ course.name }}</h3>
      <UBadge 
        :variant="course.remaining > 0 ? 'primary' : 'danger'"
        size="sm"
      >
        {{ course.remaining > 0 ? `剩余 ${course.remaining}/${course.total}` : '已满' }}
      </UBadge>
    </div>
    
    <div class="course-info">
      <div class="info-item">
        <span class="info-label">老师：</span>
        <span class="info-value">{{ course.teacher }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">时间：</span>
        <span class="info-value">{{ course.time }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">地点：</span>
        <span class="info-value">{{ course.room }}</span>
      </div>
    </div>
    
    <div class="course-actions">
      <UButton
        v-if="!isEnrolled && course.remaining > 0 && canEnroll"
        color="primary"
        size="sm"
        :loading="loading"
        @click="$emit('enroll')"
      >
        选课
      </UButton>
      
      <UButton
        v-else-if="!isEnrolled && course.remaining === 0"
        color="gray"
        size="sm"
        disabled
      >
        已满
      </UButton>
      
      <UButton
        v-else-if="!isEnrolled && !canEnroll"
        color="gray"
        size="sm"
        disabled
      >
        {{ !registrationActive ? '选课未开放' : '已达上限' }}
      </UButton>
      
      <UButton
        v-else
        color="danger"
        variant="soft"
        size="sm"
        :loading="loading"
        @click="$emit('drop')"
      >
        退课
      </UButton>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Course {
  id: number
  name: string
  teacher: string
  remaining: number
  total: number
  time: string
  room: string
}

interface Props {
  course: Course
  isEnrolled: boolean
  canEnroll: boolean
  registrationActive: boolean
  loading: boolean
}

defineProps<Props>()
defineEmits<{
  (e: 'enroll'): void
  (e: 'drop'): void
}>()
</script>

<style scoped>
.course-card {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.course-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.course-card.is-enrolled {
  border-color: #3b82f6;
  background: linear-gradient(135deg, #eff6ff 0%, #ffffff 100%);
}

.course-card.is-full {
  opacity: 0.7;
}

.course-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.course-name {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.course-info {
  margin-bottom: 16px;
}

.info-item {
  display: flex;
  margin-bottom: 8px;
  font-size: 14px;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-label {
  color: #6b7280;
  min-width: 60px;
}

.info-value {
  color: #374151;
  font-weight: 500;
}

.course-actions {
  display: flex;
  justify-content: flex-end;
}
</style>
