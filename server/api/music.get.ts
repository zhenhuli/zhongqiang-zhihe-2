import { musicLibrary } from '~/server/data/musicLibrary'

export default defineEventHandler(() => {
  return {
    success: true,
    data: musicLibrary
  }
})
