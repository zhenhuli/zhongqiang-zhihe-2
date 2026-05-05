<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">题库</h1>
        <p class="text-gray-500 mt-1">共 {{ totalQuestions }} 道题目，已作答 {{ answeredQuestions }} 道</p>
      </div>
      <button
        @click="startRandomPractice"
        class="btn btn-primary flex items-center space-x-2"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        <span>随机刷题</span>
      </button>
    </div>

    <div class="card p-4">
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">分类筛选</label>
          <div class="flex flex-wrap gap-2">
            <button
              @click="filter.categoryId = null"
              class="px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
              :class="filter.categoryId === null ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
            >
              全部
            </button>
            <button
              v-for="category in categories"
              :key="category.id"
              @click="filter.categoryId = category.id"
              class="px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
              :class="filter.categoryId === category.id ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
            >
              {{ category.name }}
              <span class="text-xs ml-1 opacity-75">({{ category.totalQuestions }})</span>
            </button>
          </div>
        </div>

        <div class="flex flex-wrap gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">难度</label>
            <select
              v-model="filter.difficulty"
              class="input w-36"
            >
              <option :value="null">全部难度</option>
              <option value="easy">简单</option>
              <option value="medium">中等</option>
              <option value="hard">困难</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">状态</label>
            <select
              v-model="filter.status"
              class="input w-36"
            >
              <option value="all">全部状态</option>
              <option value="unanswered">未作答</option>
              <option value="wrong">已答错</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <div v-if="questions.length > 0" class="space-y-4">
      <div
        v-for="question in questions"
        :key="question.id"
        class="card p-4 hover:shadow-md transition-shadow cursor-pointer"
        @click="goToPractice(question.id)"
      >
        <div class="flex items-start justify-between">
          <div class="flex-1">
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
              <span
                v-if="question.isAnswered"
                class="px-2 py-0.5 rounded text-xs font-medium"
                :class="question.isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
              >
                {{ question.isCorrect ? '已答对' : '已答错' }}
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
          <div class="ml-4 flex items-center">
            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="card p-8 text-center">
      <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      <p class="text-gray-500">暂无符合条件的题目</p>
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
const route = useRoute()
const router = useRouter()

const categories = ref<any[]>([])
const questions = ref<any[]>([])
const pagination = ref<any>(null)
const totalQuestions = ref(0)
const answeredQuestions = ref(0)

const filter = ref({
  categoryId: null as number | null,
  difficulty: null as string | null,
  status: 'all' as 'all' | 'unanswered' | 'wrong'
})

const loadCategories = async () => {
  try {
    const { data } = await $fetch('/api/categories')
    categories.value = data
  } catch (error) {
    console.error('加载分类失败:', error)
  }
}

const loadStats = async () => {
  try {
    const { data } = await $fetch('/api/stats')
    totalQuestions.value = data.totalQuestions
    answeredQuestions.value = data.answeredQuestions
  } catch (error) {
    console.error('加载统计失败:', error)
  }
}

const loadQuestions = async (page = 1) => {
  try {
    const params: Record<string, any> = {
      page,
      pageSize: 10
    }
    
    if (filter.value.categoryId !== null) {
      params.categoryId = filter.value.categoryId
    }
    if (filter.value.difficulty) {
      params.difficulty = filter.value.difficulty
    }
    if (filter.value.status === 'unanswered') {
      params.isUnanswered = true
    } else if (filter.value.status === 'wrong') {
      params.isWrong = true
    }
    
    const { data } = await $fetch('/api/questions', { params })
    questions.value = data.questions
    pagination.value = data.pagination
  } catch (error) {
    console.error('加载题目失败:', error)
  }
}

const loadPage = (page: number) => {
  if (page < 1 || (pagination.value && page > pagination.value.totalPages)) {
    return
  }
  loadQuestions(page)
}

const startRandomPractice = async () => {
  try {
    const params: Record<string, any> = {
      isRandom: true,
      pageSize: 1
    }
    
    if (filter.value.categoryId !== null) {
      params.categoryId = filter.value.categoryId
    }
    if (filter.value.difficulty) {
      params.difficulty = filter.value.difficulty
    }
    
    const { data } = await $fetch('/api/questions', { params })
    if (data.questions.length > 0) {
      goToPractice(data.questions[0].id)
    }
  } catch (error) {
    console.error('随机刷题失败:', error)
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

watch(filter, () => {
  loadQuestions(1)
}, { deep: true })

onMounted(() => {
  loadCategories()
  loadStats()
  loadQuestions(1)
})
</script>
