<template>
  <div class="app-layout">
    <header class="header">
      <div class="container">
        <div class="header-content">
          <NuxtLink to="/" class="logo">
            <h1>🎯 在线竞拍系统</h1>
          </NuxtLink>
          <nav class="nav">
            <NuxtLink to="/" class="nav-link">竞拍列表</NuxtLink>
            <NuxtLink to="/my-participations" class="nav-link">我的参与</NuxtLink>
          </nav>
        </div>
      </div>
    </header>
    
    <main class="main">
      <div class="container">
        <slot />
      </div>
    </main>
    
    <footer class="footer">
      <div class="container">
        <p>&copy; 2026 在线竞拍系统 - 内存存储版本</p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title?: string
}>()
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 15px 0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  text-decoration: none;
  color: white;
}

.logo h1 {
  font-size: 24px;
  margin: 0;
}

.nav {
  display: flex;
  gap: 20px;
}

.nav-link {
  color: white;
  text-decoration: none;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 4px;
  transition: background-color 0.3s ease;
}

.nav-link:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.nav-link.active {
  background-color: rgba(255, 255, 255, 0.3);
}

.main {
  flex: 1;
  padding: 30px 0;
}

.footer {
  background-color: #f8f9fa;
  color: #6c757d;
  padding: 20px 0;
  text-align: center;
  border-top: 1px solid #e9ecef;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 15px;
  }
  
  .nav {
    width: 100%;
    justify-content: center;
  }
}
</style>
