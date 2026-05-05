<template>
  <div class="max-w-3xl mx-auto">
    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
    </div>

    <div v-else-if="!question" class="card p-8 text-center">
      <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p class="text-gray-500 mb-4">题目不存在</p>
      <NuxtLink to="/" class="btn btn-primary">返回题库</NuxtLink>
    </div>

    <div v-else class="space-y-6">
      <div class="flex items-center justify-between">
        <NuxtLink 
          to="/" 
          class="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
          <span>返回题库</span>
        </NuxtLink>
        <div class="flex items-center space-x-2">
          <span
            class="px-2 py-1 rounded text-xs font-medium"
            :class="getDifficultyClass(question.difficulty)"
          >
            {{ getDifficultyText(question.difficulty) }}
          </span>
          <span class="px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-600">
            {{ question.categoryName }}
          </span>
          <span class="px-2 py-1 rounded text-xs font-medium" :class="getTypeClass(question.type)">
            {{ getTypeText(question.type) }}
          </span>
        </div>
      </div>

      <div class="card p-6">
        <div class="flex items-start space-x-3 mb-6">
          <span class="flex-shrink-0 w-8 h-8 bg-primary text-white rounded-lg flex items-center justify-center font-bold text-sm">
            {{ question.id }}
          </span>
          <div class="flex-1">
            <h1 class="text-lg font-medium text-gray-900 leading-relaxed">
              {{ question.title }}
            </h1>
            <p v-if="question.type === 'multiple'" class="text-sm text-gray-500 mt-2">
              提示：本题为多选题，请选择所有正确答案
            </p>
          </div>
        </div>

        <div class="space-y-3">
          <button
            v-for="(option, index) in question.options"
            :key="index"
            @click="toggleOption(index)"
            :disabled="submitted"
            class="w-full text-left p-4 rounded-xl border-2 transition-all"
            :class="getOptionClass(index)"
          >
            <div class="flex items-center space-x-3">
              <span 
                class="flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center font-medium text-sm"
                :class="getOptionLabelClass(index)"
              >
                {{ String.fromCharCode(65 + index) }}
              </span>
              <span class="text-gray-700">{{ option }}</span>
              <span 
                v-if="submitted && isCorrectAnswer(index)"
                class="ml-auto text-success"
              >
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                </svg>
              </span>
              <span 
                v-if="submitted && isWrongAnswer(index)"
                class="ml-auto text-danger"
              >
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                </svg>
              </span>
            </div>
          </button>
        </div>

        <div class="mt-8 flex items-center justify-between">
          <button
            v-if="!submitted"
            @click="clearSelection"
            class="btn btn-secondary"
          >
            清除选择
          </button>
          <div v-else class="flex-1"></div>
          
          <div class="flex items-center space-x-3">
            <button
              @click="goToPrevQuestion"
              :disabled="!hasPrevQuestion"
              class="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              上一题
            </button>
            <button
              v-if="!submitted"
              @click="submitAnswer"
              :disabled="userAnswer.length === 0"
              class="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              提交答案
            </button>
            <button
              v-if="submitted"
              @click="goToNextQuestion"
              :disabled="!hasNextQuestion"
              class="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              下一题
            </button>
          </div>
        </div>
      </div>

      <div v-if="submitted" class="card p-6">
        <div class="flex items-center space-x-3 mb-4">
          <div 
            class="w-10 h-10 rounded-full flex items-center justify-center"
            :class="result.isCorrect ? 'bg-success/10' : 'bg-danger/10'"
          >
            <svg 
              class="w-6 h-6" 
              :class="result.isCorrect ? 'text-success' : 'text-danger'"
              fill="currentColor" 
              viewBox="0 0 20 20"
            >
              <path 
                v-if="result.isCorrect"
                fill-rule="evenodd" 
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                clip-rule="evenodd" 
              />
              <path 
                v-else
                fill-rule="evenodd" 
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" 
                clip-rule="evenodd" 
              />
            </svg>
          </div>
          <div>
            <h3 class="text-lg font-medium" :class="result.isCorrect ? 'text-success' : 'text-danger'">
              {{ result.isCorrect ? '回答正确！' : '回答错误' }}
            </h3>
            <p class="text-sm text-gray-500">
              正确答案：{{ result.correctAnswer.map((i: number) => String.fromCharCode(65 + i)).join('、') }}
            </p>
          </div>
        </div>

        <div class="bg-gray-50 rounded-xl p-4">
          <h4 class="text-sm font-medium text-gray-700 mb-2">解析</h4>
          <p class="text-gray-600 text-sm leading-relaxed">
            {{ result.explanation }}
          </p>
        </div>

        <div v-if="!result.isCorrect" class="mt-4 flex items-center justify-between">
          <p class="text-sm text-gray-500">
            本题已自动加入错题本
          </p>
          <NuxtLink to="/wrong" class="text-sm text-primary hover:text-primary/80">
            查看错题本 →
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()

const questionId = computed(() => parseInt(route.params.id as string) || 0)
const question = ref<any>(null)
const loading = ref(true)
const userAnswer = ref<number[]>([])
const submitted = ref(false)
const result = ref<any>(null)
const hasPrevQuestion = ref(false)
const hasNextQuestion = ref(false)

const loadQuestion = async () => {
  loading.value = true
  submitted.value = false
  result.value = null
  userAnswer.value = []
  
  try {
    const { data } = await $fetch(`/api/questions/${questionId.value}`)
    question.value = data
    
    const { data: allData } = await $fetch('/api/questions', { params: { pageSize: 1000 } })
    const allQuestions = allData.questions
    const currentIndex = allQuestions.findIndex((q: any) => q.id === questionId.value)
    hasPrevQuestion.value = currentIndex > 0
    hasNextQuestion.value = currentIndex < allQuestions.length - 1
    
    if (data.isAnswered) {
      userAnswer.value = data.lastRecord?.userAnswer || []
    }
  } catch (error) {
    console.error('加载题目失败:', error)
    question.value = null
  } finally {
    loading.value = false
  }
}

const toggleOption = (index: number) => {
  if (question.value.type === 'single' || question.value.type === 'judge') {
    userAnswer.value = [index]
  } else {
    const indexPos = userAnswer.value.indexOf(index)
    if (indexPos > -1) {
      userAnswer.value.splice(indexPos, 1)
    } else {
      userAnswer.value.push(index)
    }
  }
}

const clearSelection = () => {
  userAnswer.value = []
}

const submitAnswer = async () => {
  if (userAnswer.value.length === 0) return
  
  try {
    const { data } = await $fetch('/api/answers', {
      method: 'POST',
      body: {
        questionId: questionId.value,
        userAnswer: userAnswer.value
      }
    })
    
    result.value = data
    submitted.value = true
  } catch (error) {
    console.error('提交答案失败:', error)
  }
}

const goToPrevQuestion = async () => {
  const { data } = await $fetch('/api/questions', { params: { pageSize: 1000 } })
  const allQuestions = data.questions
  const currentIndex = allQuestions.findIndex((q: any) => q.id === questionId.value)
  if (currentIndex > 0) {
    router.push(`/practice/${allQuestions[currentIndex - 1].id}`)
  }
}

const goToNextQuestion = async () => {
  const { data } = await $fetch('/api/questions', { params: { pageSize: 1000 } })
  const allQuestions = data.questions
  const currentIndex = allQuestions.findIndex((q: any) => q.id === questionId.value)
  if (currentIndex < allQuestions.length - 1) {
    router.push(`/practice/${allQuestions[currentIndex + 1].id}`)
  }
}

const isSelected = (index: number) => {
  return userAnswer.value.includes(index)
}

const isCorrectAnswer = (index: number) => {
  return submitted.value && result.value?.correctAnswer.includes(index)
}

const isWrongAnswer = (index: number) => {
  return submitted.value && userAnswer.value.includes(index) && !result.value?.correctAnswer.includes(index)
}

const getOptionClass = (index: number) => {
  if (submitted.value) {
    if (isCorrectAnswer(index)) {
      return 'border-success bg-success/5'
    }
    if (isWrongAnswer(index)) {
      return 'border-danger bg-danger/5'
    }
    return 'border-gray-200 bg-gray-50 opacity-60'
  }
  
  if (isSelected(index)) {
    return 'border-primary bg-primary/5'
  }
  return 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
}

const getOptionLabelClass = (index: number) => {
  if (submitted.value) {
    if (isCorrectAnswer(index)) {
      return 'border-success bg-success text-white'
    }
    if (isWrongAnswer(index)) {
      return 'border-danger bg-danger text-white'
    }
    return 'border-gray-200 text-gray-400'
  }
  
  if (isSelected(index)) {
    return 'border-primary bg-primary text-white'
  }
  return 'border-gray-300 text-gray-600'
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

watch(questionId, () => {
  loadQuestion()
})

onMounted(() => {
  loadQuestion()
})
</script>
