import { projectStorage } from '~/server/storage/projectStorage'

export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: '项目ID不能为空'
    })
  }

  const project = projectStorage.get(id)
  if (!project) {
    throw createError({
      statusCode: 404,
      statusMessage: '项目不存在'
    })
  }

  return {
    success: true,
    data: project
  }
})
