import type { MusicTrack } from '~/types'

export const musicLibrary: MusicTrack[] = [
  {
    id: 'music-1',
    name: '欢乐时光',
    artist: '轻松工作室',
    duration: 180,
    url: '/music/happy-time.mp3',
    volume: 0.8
  },
  {
    id: 'music-2',
    name: '宁静夜晚',
    artist: '舒缓音乐',
    duration: 240,
    url: '/music/peaceful-night.mp3',
    volume: 0.7
  },
  {
    id: 'music-3',
    name: '动感节奏',
    artist: '能量音乐',
    duration: 150,
    url: '/music/energetic-beat.mp3',
    volume: 0.9
  },
  {
    id: 'music-4',
    name: '浪漫旋律',
    artist: '情感音乐',
    duration: 200,
    url: '/music/romantic-melody.mp3',
    volume: 0.8
  },
  {
    id: 'music-5',
    name: '自然之声',
    artist: '环境音效',
    duration: 300,
    url: '/music/nature-sounds.mp3',
    volume: 0.6
  }
]
