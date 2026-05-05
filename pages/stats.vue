<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-gray-900">进度统计</h1>
      <p class="text-gray-500 mt-1">查看您的刷题进度和正确率</p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="card p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">总题目数</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.totalQuestions }}</p>
          </div>
          <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
        </div>
      </div>

      <div class="card p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">已作答</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.answeredQuestions }}</p>
          </div>
          <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
        <div class="mt-3">
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div 
              class="bg-green-500 h-2 rounded-full transition-all duration-500"
              :style="{ width: completionRate + '%' }"
            ></div>
          </div>
          <p class="text-xs text-gray-500 mt-1">完成率 {{ completionRate }}%</p>
        </div>
      </div>

      <div class="card p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">正确率</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.accuracy }}%</p>
          </div>
          <div class="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
        </div>
        <div class="mt-3 flex items-center space-x-4 text-sm">
          <span class="text-green-600">答对 {{ stats.correctAnswers }}</span>
          <span class="text-red-600">答错 {{ stats.wrongAnswers }}</span>
        </div>
      </div>

      <div class="card p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">错题数</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.wrongQuestionsCount }}</p>
          </div>
          <div class="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
        </div>
        <NuxtLink 
          to="/wrong" 
          class="mt-3 block text-sm text-primary hover:text-primary/80"
        >
          查看错题本 →
        </NuxtLink>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="card p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">分类进度</h3>
        <div class="space-y-4">
          <div
            v-for="category in stats.categories"
            :key="category.id"
            class="space-y-2"
          >
            <div class="flex items-center justify-between text-sm">
              <span class="font-medium text-gray-700">{{ category.name }}</span>
              <span class="text-gray-500">
                {{ category.answered }} / {{ category.total }}
              </span>
            </div>
            <div class="flex items-center space-x-3">
              <div class="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  class="bg-primary h-2 rounded-full transition-all duration-500"
                  :style="{ width: getCategoryProgress(category) + '%' }"
                ></div>
              </div>
              <span class="text-xs text-gray-500 w-12 text-right">
                {{ getCategoryProgress(category) }}%
              </span>
            </div>
            <div class="flex items-center space-x-4 text-xs text-gray-500">
              <span class="text-green-600">
                正确率: {{ category.total > 0 && category.answered > 0 
                  ? Math.round((category.correct / category.answered) * 100) 
                  : 0 }}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="card p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">难度分布</h3>
        <div class="space-y-6">
          <div
            v-for="difficulty in ['easy', 'medium', 'hard']"
            :key="difficulty"
            class="space-y-3"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-2">
                <span
                  class="px-2 py-1 rounded text-xs font-medium"
                  :class="getDifficultyClass(difficulty)"
                >
                  {{ getDifficultyText(difficulty) }}
                </span>
              </div>
              <span class="text-sm text-gray-600">
                {{ getDifficultyStats(difficulty).answered }} / {{ getDifficultyStats(difficulty).total }} 题
              </span>
            </div>
            <div class="grid grid-cols-3 gap-2 text-center">
              <div class="bg-gray-50 rounded-lg p-2">
                <p class="text-xs text-gray-500">总题数</p>
                <p class="text-lg font-bold text-gray-900">{{ getDifficultyStats(difficulty).total }}</p>
              </div>
              <div class="bg-green-50 rounded-lg p-2">
                <p class="text-xs text-green-600">答对</p>
                <p class="text-lg font-bold text-green-600">{{ getDifficultyStats(difficulty).correct }}</p>
              </div>
              <div class="bg-orange-50 rounded-lg p-2">
                <p class="text-xs text-orange-600">正确率</p>
                <p class="text-lg font-bold text-orange-600">
                  {{ getDifficultyStats(difficulty).answered > 0 
                    ? Math.round((getDifficultyStats(difficulty).correct / getDifficultyStats(difficulty).answered) * 100) 
                    : 0 }}%
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card p-6">
      <h3 class="text-lg font-medium text-gray-900 mb-4">学习建议</h3>
      <div class="space-y-3">
        <div 
          v-if="stats.answeredQuestions === 0"
          class="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg"
        >
          <div class="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p class="font-medium text-blue-900">开始您的刷题之旅</p>
            <p class="text-sm text-blue-700 mt-1">
              建议先从简单难度的题目开始，逐步提升难度。您可以点击"随机刷题"开始练习。
            </p>
          </div>
        </div>

        <div 
          v-if="stats.accuracy < 60 && stats.answeredQuestions > 0"
          class="flex items-start space-x-3 p-4 bg-yellow-50 rounded-lg"
        >
          <div class="flex-shrink-0 w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
            <svg class="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <p class="font-medium text-yellow-900">正确率有待提升</p>
            <p class="text-sm text-yellow-700 mt-1">
              您当前的正确率为 {{ stats.accuracy }}%，建议多复习错题本中的题目，仔细阅读解析，理解知识点后再继续刷题。
            </p>
          </div>
        </div>

        <div 
          v-if="stats.wrongQuestionsCount > 0"
          class="flex items-start space-x-3 p-4 bg-red-50 rounded-lg"
        >
          <div class="flex-shrink-0 w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
            <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
          </div>
          <div>
            <p class="font-medium text-red-900">有待复习的错题</p>
            <p class="text-sm text-red-700 mt-1">
              您有 {{ stats.wrongQuestionsCount }} 道错题待复习。建议定期复习错题本，巩固薄弱知识点。
            </p>
            <NuxtLink to="/wrong" class="inline-block mt-2 text-sm text-red-600 hover:text-red-800 font-medium">
              立即复习错题 →
            </NuxtLink>
          </div>
        </div>

        <div 
          v-if="stats.accuracy >= 80 && stats.answeredQuestions > 10"
          class="flex items-start space-x-3 p-4 bg-green-50 rounded-lg"
        >
          <div class="flex-shrink-0 w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
            </svg>
          </div>
          <div>
            <p class="font-medium text-green-900">学习状态良好！</p>
            <p class="text-sm text-green-700 mt-1">
              您的正确率达到了 {{ stats.accuracy }}%，已作答 {{ stats.answeredQuestions }} 道题。继续保持！建议挑战更高难度的题目。
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const stats = ref<any>({
  totalQuestions: 0,
  answeredQuestions: 0,
  correctAnswers: 0,
  wrongAnswers: 0,
  wrongQuestionsCount: 0,
  accuracy: 0,
  categories: []
})

const completionRate = computed(() => {
  if (stats.value.totalQuestions === 0) return 0
  return Math.round((stats.value.answeredQuestions / stats.value.totalQuestions) * 100)
})

const getCategoryProgress = (category: any) => {
  if (category.total === 0) return 0
  return Math.round((category.answered / category.total) * 100)
}

const getDifficultyStats = (difficulty: string) => {
  return stats.value.difficultyProgress?.[difficulty] || {
    total: 0,
    answered: 0,
    correct: 0
  }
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

const loadStats = async () => {
  try {
    const { data } = await $fetch('/api/stats')
    stats.value = data
  } catch (error) {
    console.error('加载统计失败:', error)
  }
}

onMounted(() => {
  loadStats()
})
</script>
