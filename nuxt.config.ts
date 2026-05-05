export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  modules: ['@nuxt/ui', '@nuxtjs/tailwindcss'],
  nitro: {
    storage: {
      'data': {
        driver: 'memory'
      }
    }
  }
})
