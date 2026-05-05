<template>
  <div id="app" class="min-h-screen bg-gray-50">
    <NuxtPage />
  </div>
</template>

<script setup lang="ts">
useHead({
  title: '在线视频剪辑工具',
  meta: [
    { name: 'description', content: '在线视频剪辑工具 - 支持片段截取、配乐、字幕添加' }
  ]
})
</script>

<style>
html, body {
  margin: 0;
  padding: 0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
}
</style>
