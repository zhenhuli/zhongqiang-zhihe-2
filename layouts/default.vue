<template>
  <div class="min-h-screen bg-gray-50">
    <header class="bg-white shadow-sm sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <div class="flex items-center space-x-8">
            <NuxtLink to="/" class="flex items-center space-x-2">
              <div class="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span class="text-white font-bold text-sm">Q</span>
              </div>
              <span class="text-xl font-bold text-gray-900">面试刷题系统</span>
            </NuxtLink>
            <nav class="hidden md:flex space-x-1">
              <NuxtLink 
                to="/" 
                class="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                :class="isActive('/') ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'"
              >
                题库
              </NuxtLink>
              <NuxtLink 
                to="/wrong" 
                class="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                :class="isActive('/wrong') ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'"
              >
                错题本
              </NuxtLink>
              <NuxtLink 
                to="/stats" 
                class="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                :class="isActive('/stats') ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'"
              >
                进度统计
              </NuxtLink>
            </nav>
          </div>
          <div class="flex items-center space-x-4">
            <div class="text-sm text-gray-500">
              <span class="hidden sm:inline">数据保存在内存中，刷新页面会重置</span>
            </div>
          </div>
        </div>
      </div>
      <div class="md:hidden border-t border-gray-200">
        <div class="flex space-x-1 px-2 py-2">
          <NuxtLink 
            to="/" 
            class="flex-1 px-3 py-2 rounded-lg text-sm font-medium text-center transition-colors"
            :class="isActive('/') ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:bg-gray-100'"
          >
            题库
          </NuxtLink>
          <NuxtLink 
            to="/wrong" 
            class="flex-1 px-3 py-2 rounded-lg text-sm font-medium text-center transition-colors"
            :class="isActive('/wrong') ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:bg-gray-100'"
          >
            错题本
          </NuxtLink>
          <NuxtLink 
            to="/stats" 
            class="flex-1 px-3 py-2 rounded-lg text-sm font-medium text-center transition-colors"
            :class="isActive('/stats') ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:bg-gray-100'"
          >
            统计
          </NuxtLink>
        </div>
      </div>
    </header>
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()

const isActive = (path: string) => {
  if (path === '/') {
    return route.path === '/' || route.path.startsWith('/practice')
  }
  return route.path.startsWith(path)
}
</script>
