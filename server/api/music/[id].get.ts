import { musicLibrary } from '~/server/data/musicLibrary'

export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: '音乐ID不能为空'
    })
  }

  const music = musicLibrary.find(m => m.id === id)
  if (!music) {
    throw createError({
      statusCode: 404,
      statusMessage: '音乐不存在'
    })
  }

  return {
    success: true,
    data: music
  }
})
