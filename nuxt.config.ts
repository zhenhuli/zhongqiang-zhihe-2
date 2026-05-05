export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: [],
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      title: '在线竞拍系统',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '在线竞拍系统 - 商品竞拍、出价记录、倒计时、封顶功能' }
      ]
    }
  },
  nitro: {
    preset: 'node-server'
  },
  compatibilityDate: '2026-05-05'
})
