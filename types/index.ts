export interface VideoClip {
  id: string
  name: string
  duration: number
  startTime: number
  endTime: number
  url?: string
}

export interface Subtitle {
  id: string
  text: string
  startTime: number
  endTime: number
  positionX: number
  positionY: number
  fontSize: number
  color: string
  fontWeight: 'normal' | 'bold'
}

export interface MusicTrack {
  id: string
  name: string
  artist: string
  duration: number
  url: string
  volume: number
}

export interface VideoProject {
  id: string
  name: string
  createdAt: Date
  updatedAt: Date
  clips: VideoClip[]
  music: MusicTrack | null
  subtitles: Subtitle[]
  totalDuration: number
}

export interface MusicLibrary {
  tracks: MusicTrack[]
}

export interface ExportPreview {
  id: string
  projectId: string
  status: 'pending' | 'processing' | 'completed' | 'error'
  progress: number
  previewUrl?: string
  error?: string
}
