<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">错题本</h1>
        <p class="text-gray-500 mt-1">共 {{ wrongCount }} 道错题，答错会自动加入错题本</p>
      </div>
      <button
        v-if="wrongCount > 0"
        @click="startWrongPractice"
        class="btn btn-primary flex items-center space-x-2"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>练习错题</span>
      </button>
    </div>

    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
    </div>

    <div v-else-if="questions.length > 0" class="space-y-4">
      <div
        v-for="question in questions"
        :key="question.id"
        class="card p-4 hover:shadow-md transition-shadow"
      >
        <div class="flex items-start justify-between">
          <div class="flex-1 cursor-pointer" @click="goToPractice(question.id)">
            <div class="flex items-center gap-2 mb-2">
              <span
                class="px-2 py-0.5 rounded text-xs font-medium"
                :class="getDifficultyClass(question.difficulty)"
              >
                {{ getDifficultyText(question.difficulty) }}
              </span>
              <span class="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
                {{ question.categoryName }}
              </span>
              <span class="px-2 py-0.5 rounded text-xs font-medium" :class="getTypeClass(question.type)">
                {{ getTypeText(question.type) }}
              </span>
              <span class="px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">
                答错 {{ question.wrongCount }} 次
              </span>
              <span
                v-if="question.isCorrect"
                class="px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700"
              >
                已答对
              </span>
            </div>
            <h3 class="text-gray-900 font-medium line-clamp-2">
              {{ question.id }}. {{ question.title }}
            </h3>
            <div class="mt-2 flex flex-wrap gap-4 text-sm text-gray-500">
              <span v-for="(option, index) in question.options.slice(0, 4)" :key="index" class="truncate max-w-[150px]">
                {{ String.fromCharCode(65 + index) }}. {{ option }}
              </span>
            </div>
          </div>
          <div class="ml-4 flex items-center gap-2">
            <button
              @click="removeFromWrong(question.id)"
              class="p-2 text-gray-400 hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"
              title="从错题本移除"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="card p-8 text-center">
      <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <h3 class="text-lg font-medium text-gray-900 mb-2">暂无错题</h3>
      <p class="text-gray-500 mb-4">继续加油！答错的题目会自动加入错题本</p>
      <NuxtLink to="/" class="btn btn-primary">
        去刷题
      </NuxtLink>
    </div>

    <div v-if="pagination && pagination.totalPages > 1" class="flex justify-center items-center space-x-2">
      <button
        @click="loadPage(pagination.page - 1)"
        :disabled="pagination.page <= 1"
        class="px-3 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        :class="pagination.page <= 1 ? 'bg-gray-100 text-gray-400' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
      >
        上一页
      </button>
      <span class="text-sm text-gray-600">
        第 {{ pagination.page }} / {{ pagination.totalPages }} 页，共 {{ pagination.total }} 题
      </span>
      <button
        @click="loadPage(pagination.page + 1)"
        :disabled="pagination.page >= pagination.totalPages"
        class="px-3 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        :class="pagination.page >= pagination.totalPages ? 'bg-gray-100 text-gray-400' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
      >
        下一页
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter()

const questions = ref<any[]>([])
const pagination = ref<any>(null)
const wrongCount = ref(0)
const loading = ref(false)

const loadWrongQuestions = async (page = 1) => {
  loading.value = true
  try {
    const { data } = await $fetch('/api/wrong-questions', {
      params: { page, pageSize: 10 }
    })
    questions.value = data.questions
    pagination.value = data.pagination
    wrongCount.value = data.pagination.total
  } catch (error) {
    console.error('加载错题本失败:', error)
  } finally {
    loading.value = false
  }
}

const loadPage = (page: number) => {
  if (page < 1 || (pagination.value && page > pagination.value.totalPages)) {
    return
  }
  loadWrongQuestions(page)
}

const removeFromWrong = async (questionId: number) => {
  try {
    await $fetch(`/api/wrong-questions/${questionId}`, {
      method: 'DELETE'
    })
    loadWrongQuestions(pagination.value?.page || 1)
  } catch (error) {
    console.error('移除错题失败:', error)
  }
}

const startWrongPractice = async () => {
  try {
    const { data } = await $fetch('/api/wrong-questions', {
      params: { pageSize: 1000 }
    })
    if (data.questions.length > 0) {
      goToPractice(data.questions[0].id)
    }
  } catch (error) {
    console.error('练习错题失败:', error)
  }
}

const goToPractice = (questionId: number) => {
  router.push(`/practice/${questionId}`)
}

const getDifficultyClass = (difficulty: string) => {
  switch (difficulty) {
    case 'easy': return 'bg-green-100 text-green-700'
    case 'medium': return 'bg-yellow-100 text-yellow-700'
    case 'hard': return 'bg-red-100 text-red-700'
    default: return 'bg-gray-100 text-gray-700'
  }
}

const getDifficultyText = (difficulty: string) => {
  switch (difficulty) {
    case 'easy': return '简单'
    case 'medium': return '中等'
    case 'hard': return '困难'
    default: return '未知'
  }
}

const getTypeClass = (type: string) => {
  switch (type) {
    case 'single': return 'bg-blue-100 text-blue-700'
    case 'multiple': return 'bg-purple-100 text-purple-700'
    case 'judge': return 'bg-orange-100 text-orange-700'
    default: return 'bg-gray-100 text-gray-700'
  }
}

const getTypeText = (type: string) => {
  switch (type) {
    case 'single': return '单选'
    case 'multiple': return '多选'
    case 'judge': return '判断'
    default: return '未知'
  }
}

onMounted(() => {
  loadWrongQuestions(1)
})
</script>
