<template>
  <div class="app-container">
    <header class="app-header">
      <div class="header-content">
        <h1 class="app-title">在线课程选课系统</h1>
        <div class="student-info">
          <UInput
            v-model="studentIdInput"
            placeholder="请输入学号"
            class="student-id-input"
            @keyup.enter="setStudentId"
          />
          <UButton 
            color="primary" 
            :disabled="!studentIdInput"
            @click="setStudentId"
          >
            登录
          </UButton>
        </div>
      </div>
    </header>

    <main class="app-main">
      <div v-if="!studentId" class="welcome-section">
        <div class="welcome-card">
          <h2>欢迎使用在线课程选课系统</h2>
          <p>请输入您的学号开始选课</p>
        </div>
      </div>

      <div v-else class="main-content">
        <div class="sidebar">
          <CountdownTimer
            :status="registrationStatus.status"
            :time-remaining="registrationStatus.timeRemaining"
          />
          
          <div class="my-courses-section">
            <h3 class="section-title">我的课程</h3>
            <div class="my-courses-stats">
              <div class="stat-item">
                <span class="stat-value">{{ myCoursesCount }}</span>
                <span class="stat-label">已选课程</span>
              </div>
              <div class="stat-divider"></div>
              <div class="stat-item">
                <span class="stat-value">{{ maxCoursesAllowed }}</span>
                <span class="stat-label">最多可选</span>
              </div>
            </div>
            
            <div v-if="myCourses.length > 0" class="my-courses-list">
              <div 
                v-for="course in myCourses" 
                :key="course.id" 
                class="my-course-item"
              >
                <div class="my-course-info">
                  <div class="my-course-name">{{ course.name }}</div>
                  <div class="my-course-meta">
                    <span>{{ course.teacher }}</span>
                    <span>{{ course.time }}</span>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="no-courses-msg">
              暂无已选课程
            </div>
          </div>
          
          <div class="admin-section" v-if="showAdmin">
            <h3 class="section-title">管理功能</h3>
            <div class="admin-buttons">
              <UButton 
                color="secondary" 
                size="sm" 
                class="admin-btn"
                @click="resetRegistration"
              >
                重置选课时间
              </UButton>
              <UButton 
                color="secondary" 
                size="sm" 
                class="admin-btn"
                @click="resetCourses"
              >
                重置课程数据
              </UButton>
            </div>
          </div>
        </div>

        <div class="content-area">
          <div class="section-header">
            <h2 class="section-title">可选课程</h2>
            <div class="refresh-info">
              <span class="refresh-text">自动刷新中</span>
              <UButton 
                color="primary" 
                variant="soft" 
                size="sm"
                @click="refreshData"
              >
                手动刷新
              </UButton>
            </div>
          </div>
          
          <div v-if="loading" class="loading-state">
            <div class="loading-spinner"></div>
            <p>加载中...</p>
          </div>
          
          <div v-else class="courses-grid">
            <CourseCard
              v-for="course in courses" 
              :key="course.id"
              :course="course"
              :is-enrolled="isCourseEnrolled(course.id)"
              :can-enroll="canEnrollMore"
              :registration-active="registrationActive"
              :loading="loadingCourseId === course.id"
              @enroll="handleEnroll(course.id)"
              @drop="handleDrop(course.id)"
            />
          </div>
        </div>
      </div>
    </main>

    <div v-if="message" class="message-toast" :class="message.type">
      {{ message.text }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

interface Course {
  id: number
  name: string
  teacher: string
  remaining: number
  total: number
  time: string
  room: string
}

interface RegistrationStatus {
  status: 'not_started' | 'active' | 'ended'
  message: string
  timeRemaining: number
}

const api = useApi()

interface Message {
  text: string
  type: 'success' | 'error' | 'info'
}

const message = ref<Message | null>(null)
let messageTimeout: NodeJS.Timeout | null = null

const showMessage = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
  if (messageTimeout) {
    clearTimeout(messageTimeout)
  }
  
  message.value = { text, type }
  
  messageTimeout = setTimeout(() => {
    message.value = null
  }, 3000)
}

const studentId = ref<string>('')
const studentIdInput = ref<string>('')
const courses = ref<Course[]>([])
const myCourses = ref<Course[]>([])
const registrationStatus = ref<RegistrationStatus>({
  status: 'not_started',
  message: '',
  timeRemaining: 0
})
const loading = ref(false)
const loadingCourseId = ref<number | null>(null)
const showAdmin = ref(true)
const maxCoursesAllowed = ref(4)

let refreshInterval: NodeJS.Timeout | null = null

const registrationActive = computed(() => {
  return registrationStatus.value.status === 'active'
})

const myCoursesCount = computed(() => {
  return myCourses.value.length
})

const canEnrollMore = computed(() => {
  return myCourses.value.length < maxCoursesAllowed.value
})

const isCourseEnrolled = (courseId: number) => {
  return myCourses.value.some(c => c.id === courseId)
}

const setStudentId = () => {
  if (studentIdInput.value.trim()) {
    studentId.value = studentIdInput.value.trim()
    loadAllData()
    startAutoRefresh()
  }
}

const loadCourses = async () => {
  try {
    const response = await api.fetchCourses()
    if (response.success) {
      courses.value = response.data
    } else {
      console.error('加载课程失败:', response)
    }
  } catch (error) {
    console.error('加载课程失败:', error)
    showMessage('加载课程失败，请检查后端服务是否正常运行', 'error')
  }
}

const loadRegistrationStatus = async () => {
  try {
    const response = await api.getRegistrationStatus()
    if (response.success) {
      registrationStatus.value = response.data
    } else {
      console.error('加载选课状态失败:', response)
    }
  } catch (error) {
    console.error('加载选课状态失败:', error)
  }
}

const loadMyCourses = async () => {
  if (!studentId.value) return
  
  try {
    const response = await api.getMyCourses(studentId.value)
    if (response.success) {
      myCourses.value = response.data.enrolledCourses
      maxCoursesAllowed.value = response.data.maxAllowed
    } else {
      console.error('加载个人课程失败:', response)
    }
  } catch (error) {
    console.error('加载个人课程失败:', error)
  }
}

const loadAllData = async () => {
  loading.value = true
  await Promise.all([
    loadCourses(),
    loadRegistrationStatus(),
    loadMyCourses()
  ])
  loading.value = false
}

const refreshData = () => {
  loadAllData()
}

const handleEnroll = async (courseId: number) => {
  if (!registrationActive.value) {
    showMessage('选课失败：选课时间未到或已结束', 'error')
    return
  }
  
  if (!canEnrollMore.value) {
    showMessage('选课失败：已达到最大选课数量限制', 'error')
    return
  }
  
  loadingCourseId.value = courseId
  
  try {
    const response = await api.enrollCourse(studentId.value, courseId)
    if (response.success) {
      showMessage('选课成功：您已成功选择该课程', 'success')
      await loadAllData()
    }
  } catch (error: any) {
    const errorMessage = error.data?.message || '选课失败，请重试'
    showMessage('选课失败：' + errorMessage, 'error')
  } finally {
    loadingCourseId.value = null
  }
}

const handleDrop = async (courseId: number) => {
  if (!registrationActive.value) {
    showMessage('退课失败：选课时间未到或已结束', 'error')
    return
  }
  
  loadingCourseId.value = courseId
  
  try {
    const response = await api.dropCourse(studentId.value, courseId)
    if (response.success) {
      showMessage('退课成功：您已成功退选该课程', 'success')
      await loadAllData()
    }
  } catch (error: any) {
    const errorMessage = error.data?.message || '退课失败，请重试'
    showMessage('退课失败：' + errorMessage, 'error')
  } finally {
    loadingCourseId.value = null
  }
}

const resetRegistration = async () => {
  try {
    const startTime = Date.now() + 60000
    const endTime = Date.now() + 3600000
    const response = await api.resetRegistration(startTime, endTime)
    if (response.success) {
      showMessage('重置成功：选课时间已重置', 'success')
      await loadRegistrationStatus()
    }
  } catch (error) {
    showMessage('重置失败：重置选课时间失败', 'error')
  }
}

const resetCourses = async () => {
  try {
    const response = await api.resetCourses()
    if (response.success) {
      showMessage('重置成功：课程数据已重置', 'success')
      await loadAllData()
    }
  } catch (error) {
    showMessage('重置失败：重置课程数据失败', 'error')
  }
}

const startAutoRefresh = () => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
  
  refreshInterval = setInterval(() => {
    loadCourses()
    loadRegistrationStatus()
    if (studentId.value) {
      loadMyCourses()
    }
  }, 5000)
}

onMounted(() => {
  loadCourses()
  loadRegistrationStatus()
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  background: #f3f4f6;
}

.app-header {
  background: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.app-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
}

.student-info {
  display: flex;
  gap: 12px;
  align-items: center;
}

.student-id-input {
  width: 200px;
}

.app-main {
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px;
}

.welcome-section {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
}

.welcome-card {
  background: white;
  padding: 48px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.welcome-card h2 {
  margin: 0 0 12px 0;
  font-size: 24px;
  color: #1f2937;
}

.welcome-card p {
  margin: 0;
  color: #6b7280;
}

.main-content {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 24px;
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.my-courses-section {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 16px 0;
}

.my-courses-stats {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
  margin-bottom: 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #3b82f6;
}

.stat-label {
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
}

.stat-divider {
  width: 1px;
  height: 40px;
  background: #e5e7eb;
}

.my-courses-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.my-course-item {
  padding: 12px;
  background: #f9fafb;
  border-radius: 8px;
  border-left: 3px solid #3b82f6;
}

.my-course-name {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
}

.my-course-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #6b7280;
}

.no-courses-msg {
  text-align: center;
  color: #9ca3af;
  font-size: 14px;
  padding: 16px;
}

.admin-section {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.admin-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.admin-btn {
  width: 100%;
}

.content-area {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.refresh-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.refresh-text {
  font-size: 13px;
  color: #6b7280;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-state p {
  margin-top: 12px;
  color: #6b7280;
}

.courses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
}

.message-toast {
  position: fixed;
  top: 80px;
  right: 24px;
  padding: 16px 24px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  font-weight: 500;
  animation: slideIn 0.3s ease-out;
}

.message-toast.success {
  background: #d1fae5;
  color: #065f46;
  border-left: 4px solid #10b981;
}

.message-toast.error {
  background: #fee2e2;
  color: #991b1b;
  border-left: 4px solid #ef4444;
}

.message-toast.info {
  background: #dbeafe;
  color: #1e40af;
  border-left: 4px solid #3b82f6;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
</style>
