import type { VideoProject, ExportPreview } from '~/types'

// 内存存储
const projects: Map<string, VideoProject> = new Map()
const exportPreviews: Map<string, ExportPreview> = new Map()

// 生成唯一ID
const generateId = (): string => {
  return `id-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

// 项目存储操作
export const projectStorage = {
  // 创建新项目
  create(projectData: Partial<VideoProject> = {}): VideoProject {
    const now = new Date()
    const project: VideoProject = {
      id: generateId(),
      name: projectData.name || '未命名项目',
      createdAt: now,
      updatedAt: now,
      clips: projectData.clips || [],
      music: projectData.music || null,
      subtitles: projectData.subtitles || [],
      totalDuration: projectData.totalDuration || 0
    }
    projects.set(project.id, project)
    return project
  },

  // 获取项目
  get(id: string): VideoProject | undefined {
    return projects.get(id)
  },

  // 获取所有项目
  getAll(): VideoProject[] {
    return Array.from(projects.values())
  },

  // 更新项目
  update(id: string, updates: Partial<VideoProject>): VideoProject | undefined {
    const project = projects.get(id)
    if (!project) return undefined

    const updatedProject = {
      ...project,
      ...updates,
      updatedAt: new Date()
    }
    projects.set(id, updatedProject)
    return updatedProject
  },

  // 删除项目
  delete(id: string): boolean {
    return projects.delete(id)
  }
}

// 导出预览存储操作
export const exportPreviewStorage = {
  // 创建导出预览任务
  create(projectId: string): ExportPreview {
    const preview: ExportPreview = {
      id: generateId(),
      projectId,
      status: 'pending',
      progress: 0
    }
    exportPreviews.set(preview.id, preview)
    return preview
  },

  // 获取导出预览状态
  get(id: string): ExportPreview | undefined {
    return exportPreviews.get(id)
  },

  // 更新导出预览状态
  update(id: string, updates: Partial<ExportPreview>): ExportPreview | undefined {
    const preview = exportPreviews.get(id)
    if (!preview) return undefined

    const updatedPreview = { ...preview, ...updates }
    exportPreviews.set(id, updatedPreview)
    return updatedPreview
  }
}
