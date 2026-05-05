import { projectStorage, exportPreviewStorage } from '~/server/storage/projectStorage'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ projectId: string }>(event)
  const { projectId } = body

  if (!projectId) {
    throw createError({
      statusCode: 400,
      statusMessage: '项目ID不能为空'
    })
  }

  const project = projectStorage.get(projectId)
  if (!project) {
    throw createError({
      statusCode: 404,
      statusMessage: '项目不存在'
    })
  }

  const preview = exportPreviewStorage.create(projectId)
  
  setImmediate(async () => {
    // 模拟导出过程
    for (let progress = 0; progress <= 100; progress += 10) {
      await new Promise(resolve => setTimeout(resolve, 500))
      exportPreviewStorage.update(preview.id, {
        status: progress === 100 ? 'completed' : 'processing',
        progress
      })
    }
  })

  return {
    success: true,
    data: preview
  }
})
