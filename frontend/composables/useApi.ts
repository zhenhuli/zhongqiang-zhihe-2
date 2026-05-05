export const useApi = () => {
  const config = useRuntimeConfig()
  const baseUrl = config.public.apiBase

  const fetchCourses = async () => {
    try {
      const response = await $fetch(`${baseUrl}/courses`)
      return response
    } catch (error) {
      console.error('获取课程列表失败:', error)
      throw error
    }
  }

  const getRegistrationStatus = async () => {
    try {
      const response = await $fetch(`${baseUrl}/registration-status`)
      return response
    } catch (error) {
      console.error('获取选课状态失败:', error)
      throw error
    }
  }

  const enrollCourse = async (studentId: string, courseId: number) => {
    try {
      const response = await $fetch(`${baseUrl}/enroll`, {
        method: 'POST',
        body: {
          studentId,
          courseId
        }
      })
      return response
    } catch (error) {
      console.error('选课失败:', error)
      throw error
    }
  }

  const dropCourse = async (studentId: string, courseId: number) => {
    try {
      const response = await $fetch(`${baseUrl}/drop`, {
        method: 'POST',
        body: {
          studentId,
          courseId
        }
      })
      return response
    } catch (error) {
      console.error('退课失败:', error)
      throw error
    }
  }

  const getMyCourses = async (studentId: string) => {
    try {
      const response = await $fetch(`${baseUrl}/my-courses/${studentId}`)
      return response
    } catch (error) {
      console.error('获取个人选课失败:', error)
      throw error
    }
  }

  const resetRegistration = async (startTime?: number, endTime?: number, maxCourses?: number) => {
    try {
      const response = await $fetch(`${baseUrl}/reset-registration`, {
        method: 'POST',
        body: {
          startTime,
          endTime,
          maxCourses
        }
      })
      return response
    } catch (error) {
      console.error('重置选课配置失败:', error)
      throw error
    }
  }

  const resetCourses = async () => {
    try {
      const response = await $fetch(`${baseUrl}/reset-courses`, {
        method: 'POST'
      })
      return response
    } catch (error) {
      console.error('重置课程数据失败:', error)
      throw error
    }
  }

  return {
    fetchCourses,
    getRegistrationStatus,
    enrollCourse,
    dropCourse,
    getMyCourses,
    resetRegistration,
    resetCourses
  }
}
