import { projectStorage } from '~/server/storage/projectStorage'

export default defineEventHandler(() => {
  const projects = projectStorage.getAll()
  return {
    success: true,
    data: projects
  }
})
