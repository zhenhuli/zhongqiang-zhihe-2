import { projectStorage } from '~/server/storage/projectStorage'
import type { VideoProject } from '~/types'

export default defineEventHandler(async (event) => {
  const body = await readBody<Partial<VideoProject>>(event)
  const project = projectStorage.create(body)
  return {
    success: true,
    data: project
  }
})
