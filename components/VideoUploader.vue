<template>
  <div class="space-y-3">
    <div 
      @click="triggerUpload"
      @dragenter.prevent="isDragging = true"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="handleDrop"
      :class="[
        'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all',
        isDragging
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
      ]"
    >
      <input 
        ref="fileInput"
        type="file"
        accept="video/*"
        @change="handleFileChange"
        class="hidden"
      />
      
      <div class="flex flex-col items-center">
        <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
          <svg class="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
          </svg>
        </div>
        <p class="text-sm font-medium text-gray-700 mb-1">点击或拖拽上传视频</p>
        <p class="text-xs text-gray-500">支持 MP4, MOV, AVI 等格式</p>
      </div>
    </div>
    
    <!-- 上传进度 -->
    <div v-if="isUploading" class="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-medium text-blue-700">正在上传...</span>
        <span class="text-sm text-blue-600">{{ uploadProgress }}%</span>
      </div>
      <div class="w-full bg-blue-200 rounded-full h-2">
        <div 
          class="bg-blue-500 h-2 rounded-full transition-all duration-300"
          :style="{ width: `${uploadProgress}%` }"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  upload: [file: File]
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const isUploading = ref(false)
const uploadProgress = ref(0)

const triggerUpload = () => {
  fileInput.value?.click()
}

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file && file.type.startsWith('video/')) {
    handleVideoFile(file)
  }
  if (target) {
    target.value = ''
  }
}

const handleDrop = (event: DragEvent) => {
  isDragging.value = false
  const file = event.dataTransfer?.files?.[0]
  if (file && file.type.startsWith('video/')) {
    handleVideoFile(file)
  }
}

const handleVideoFile = async (file: File) => {
  // 模拟上传进度
  isUploading.value = true
  uploadProgress.value = 0
  
  const interval = setInterval(() => {
    uploadProgress.value += 10
    if (uploadProgress.value >= 100) {
      clearInterval(interval)
      isUploading.value = false
      emit('upload', file)
    }
  }, 100)
}
</script>
