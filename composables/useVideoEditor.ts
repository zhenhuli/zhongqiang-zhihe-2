import type { VideoProject, VideoClip, Subtitle, MusicTrack } from '~/types'

export const useVideoEditor = () => {
  const currentProject = ref<VideoProject | null>(null)
  const musicLibrary = ref<MusicTrack[]>([])
  const isLoading = ref(false)

  // 初始化项目
  const initProject = async () => {
    isLoading.value = true
    try {
      const response = await $fetch<{ success: boolean; data: VideoProject }>('/api/projects', {
        method: 'POST'
      })
      if (response.success) {
        currentProject.value = response.data
      }
    } catch (error) {
      console.error('创建项目失败:', error)
    } finally {
      isLoading.value = false
    }
  }

  // 加载音乐库
  const loadMusicLibrary = async () => {
    try {
      const response = await $fetch<{ success: boolean; data: MusicTrack[] }>('/api/music')
      if (response.success) {
        musicLibrary.value = response.data
      }
    } catch (error) {
      console.error('加载音乐库失败:', error)
    }
  }

  // 保存项目
  const saveProject = async (updates: Partial<VideoProject>) => {
    if (!currentProject.value) return
    
    isLoading.value = true
    try {
      const response = await $fetch<{ success: boolean; data: VideoProject }>(`/api/projects/${currentProject.value.id}`, {
        method: 'PUT',
        body: updates
      })
      if (response.success) {
        currentProject.value = response.data
      }
    } catch (error) {
      console.error('保存项目失败:', error)
    } finally {
      isLoading.value = false
    }
  }

  // 添加视频片段
  const addVideoClip = async (clip: Omit<VideoClip, 'id'>) => {
    if (!currentProject.value) return
    
    const newClip: VideoClip = {
      ...clip,
      id: `clip-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    }
    
    const updatedClips = [...currentProject.value.clips, newClip]
    const totalDuration = updatedClips.reduce((sum, c) => sum + (c.endTime - c.startTime), 0)
    
    await saveProject({
      clips: updatedClips,
      totalDuration
    })
    
    return newClip
  }

  // 更新视频片段
  const updateVideoClip = async (clipId: string, updates: Partial<VideoClip>) => {
    if (!currentProject.value) return
    
    const updatedClips = currentProject.value.clips.map(clip => 
      clip.id === clipId ? { ...clip, ...updates } : clip
    )
    
    const totalDuration = updatedClips.reduce((sum, c) => sum + (c.endTime - c.startTime), 0)
    
    await saveProject({
      clips: updatedClips,
      totalDuration
    })
  }

  // 删除视频片段
  const removeVideoClip = async (clipId: string) => {
    if (!currentProject.value) return
    
    const updatedClips = currentProject.value.clips.filter(clip => clip.id !== clipId)
    const totalDuration = updatedClips.reduce((sum, c) => sum + (c.endTime - c.startTime), 0)
    
    await saveProject({
      clips: updatedClips,
      totalDuration
    })
  }

  // 选择背景音乐
  const selectMusic = async (music: MusicTrack | null) => {
    if (!currentProject.value) return
    
    await saveProject({
      music
    })
  }

  // 添加字幕
  const addSubtitle = async (subtitle: Omit<Subtitle, 'id'>) => {
    if (!currentProject.value) return
    
    const newSubtitle: Subtitle = {
      ...subtitle,
      id: `sub-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    }
    
    await saveProject({
      subtitles: [...currentProject.value.subtitles, newSubtitle]
    })
    
    return newSubtitle
  }

  // 更新字幕
  const updateSubtitle = async (subtitleId: string, updates: Partial<Subtitle>) => {
    if (!currentProject.value) return
    
    const updatedSubtitles = currentProject.value.subtitles.map(sub => 
      sub.id === subtitleId ? { ...sub, ...updates } : sub
    )
    
    await saveProject({
      subtitles: updatedSubtitles
    })
  }

  // 删除字幕
  const removeSubtitle = async (subtitleId: string) => {
    if (!currentProject.value) return
    
    const updatedSubtitles = currentProject.value.subtitles.filter(sub => sub.id !== subtitleId)
    
    await saveProject({
      subtitles: updatedSubtitles
    })
  }

  // 导出视频
  const exportVideo = async () => {
    if (!currentProject.value) return null
    
    try {
      const response = await $fetch<{ success: boolean; data: { id: string } }>('/api/export', {
        method: 'POST',
        body: { projectId: currentProject.value.id }
      })
      if (response.success) {
        return response.data.id
      }
    } catch (error) {
      console.error('导出视频失败:', error)
    }
    return null
  }

  // 获取导出状态
  const getExportStatus = async (exportId: string) => {
    try {
      const response = await $fetch<{ success: boolean; data: { status: string; progress: number } }>(`/api/export/${exportId}`)
      if (response.success) {
        return response.data
      }
    } catch (error) {
      console.error('获取导出状态失败:', error)
    }
    return null
  }

  return {
    currentProject,
    musicLibrary,
    isLoading,
    initProject,
    loadMusicLibrary,
    saveProject,
    addVideoClip,
    updateVideoClip,
    removeVideoClip,
    selectMusic,
    addSubtitle,
    updateSubtitle,
    removeSubtitle,
    exportVideo,
    getExportStatus
  }
}
