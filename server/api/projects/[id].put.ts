import { projectStorage } from '~/server/storage/projectStorage'
import type { VideoProject } from '~/types'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: '项目ID不能为空'
    })
  }

  const body = await readBody<Partial<VideoProject>>(event)
  const project = projectStorage.update(id, body)
  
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
