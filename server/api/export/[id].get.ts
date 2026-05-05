import { exportPreviewStorage } from '~/server/storage/projectStorage'

export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: '导出任务ID不能为空'
    })
  }

  const preview = exportPreviewStorage.get(id)
  if (!preview) {
    throw createError({
      statusCode: 404,
      statusMessage: '导出任务不存在'
    })
  }

  return {
    success: true,
    data: preview
  }
})
