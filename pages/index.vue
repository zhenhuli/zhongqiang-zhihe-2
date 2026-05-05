<template>
  <div class="flex flex-col h-screen">
    <!-- 顶部导航栏 -->
    <header class="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <div class="flex items-center space-x-3">
        <div class="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
          </svg>
        </div>
        <div>
          <h1 class="text-xl font-bold text-gray-900">在线视频剪辑工具</h1>
          <p class="text-sm text-gray-500">{{ currentProject?.name || '未命名项目' }}</p>
        </div>
      </div>
      
      <div class="flex items-center space-x-4">
        <button 
          @click="handleSave"
          class="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2"
          :disabled="isLoading"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path>
          </svg>
          <span>保存项目</span>
        </button>
        <button 
          @click="handleExport"
          class="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center space-x-2"
          :disabled="isLoading || !hasClips"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
          </svg>
          <span>导出视频</span>
        </button>
      </div>
    </header>

    <!-- 主要内容区域 -->
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧面板 -->
      <div class="w-80 bg-white border-r border-gray-200 flex flex-col overflow-hidden">
        <!-- 标签页 -->
        <div class="border-b border-gray-200">
          <div class="flex">
            <button 
              @click="activeTab = 'clips'"
              :class="[
                'flex-1 px-4 py-3 text-sm font-medium transition-colors',
                activeTab === 'clips' 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              ]"
            >
              视频片段
            </button>
            <button 
              @click="activeTab = 'music'"
              :class="[
                'flex-1 px-4 py-3 text-sm font-medium transition-colors',
                activeTab === 'music' 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              ]"
            >
              背景音乐
            </button>
            <button 
              @click="activeTab = 'subtitles'"
              :class="[
                'flex-1 px-4 py-3 text-sm font-medium transition-colors',
                activeTab === 'subtitles' 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              ]"
            >
              字幕
            </button>
          </div>
        </div>

        <!-- 内容区域 -->
        <div class="flex-1 overflow-y-auto p-4">
          <!-- 视频片段标签页 -->
          <div v-if="activeTab === 'clips'" class="space-y-4">
            <VideoUploader @upload="handleVideoUpload" />
            
            <div class="space-y-3">
              <h3 class="text-sm font-medium text-gray-700">已添加的片段</h3>
              <div 
                v-if="currentProject?.clips?.length === 0"
                class="text-center py-8 text-gray-400 text-sm"
              >
                暂无视频片段，请上传
              </div>
              <div v-else class="space-y-2">
                <div 
                  v-for="clip in currentProject?.clips" 
                  :key="clip.id"
                  @click="selectClip(clip)"
                  :class="[
                    'border rounded-lg p-3 cursor-pointer transition-colors',
                    selectedClipId === clip.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  ]"
                >
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-sm font-medium text-gray-900 truncate flex-1">{{ clip.name }}</span>
                    <button 
                      @click.stop="handleRemoveClip(clip.id)"
                      class="text-red-500 hover:text-red-700 ml-2"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                      </svg>
                    </button>
                  </div>
                  <div class="space-y-2">
                    <div class="flex items-center space-x-2">
                      <label class="text-xs text-gray-500 w-16">开始时间:</label>
                      <input 
                        type="number" 
                        :value="clip.startTime"
                        @change="handleUpdateClip(clip.id, { startTime: parseFloat(($event.target as HTMLInputElement).value) })"
                        class="flex-1 px-2 py-1 text-xs border border-gray-300 rounded"
                        min="0"
                        :max="clip.endTime - 1"
                      />
                      <span class="text-xs text-gray-400">秒</span>
                    </div>
                    <div class="flex items-center space-x-2">
                      <label class="text-xs text-gray-500 w-16">结束时间:</label>
                      <input 
                        type="number" 
                        :value="clip.endTime"
                        @change="handleUpdateClip(clip.id, { endTime: parseFloat(($event.target as HTMLInputElement).value) })"
                        class="flex-1 px-2 py-1 text-xs border border-gray-300 rounded"
                        :min="clip.startTime + 1"
                        :max="clip.duration"
                      />
                      <span class="text-xs text-gray-400">秒</span>
                    </div>
                    <div class="text-xs text-gray-400">
                      片段时长: {{ clip.endTime - clip.startTime }} 秒 (总: {{ clip.duration }} 秒)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 背景音乐标签页 -->
          <div v-if="activeTab === 'music'" class="space-y-4">
            <div class="space-y-3">
              <h3 class="text-sm font-medium text-gray-700">选择背景音乐</h3>
              
              <div 
                v-if="musicLibrary.length === 0"
                class="text-center py-8 text-gray-400 text-sm"
              >
                正在加载音乐库...
              </div>
              
              <div v-else class="space-y-2">
                <div 
                  v-for="music in musicLibrary" 
                  :key="music.id"
                  @click="handleSelectMusic(music)"
                  :class="[
                    'border rounded-lg p-3 cursor-pointer transition-colors',
                    currentProject?.music?.id === music.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  ]"
                >
                  <div class="flex items-center justify-between">
                    <div>
                      <div class="text-sm font-medium text-gray-900">{{ music.name }}</div>
                      <div class="text-xs text-gray-500">{{ music.artist }} • {{ formatDuration(music.duration) }}</div>
                    </div>
                    <div v-if="currentProject?.music?.id === music.id">
                      <svg class="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              
              <div v-if="currentProject?.music" class="mt-4">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-sm font-medium text-gray-700">当前选择: {{ currentProject.music.name }}</span>
                  <button 
                    @click="handleSelectMusic(null)"
                    class="text-xs text-red-500 hover:text-red-700"
                  >
                    移除音乐
                  </button>
                </div>
                <div class="flex items-center space-x-2">
                  <label class="text-xs text-gray-500">音量:</label>
                  <input 
                    type="range" 
                    v-model.number="currentProject.music.volume"
                    @change="handleUpdateMusicVolume"
                    min="0"
                    max="1"
                    step="0.1"
                    class="flex-1"
                  />
                  <span class="text-xs text-gray-400">{{ Math.round(currentProject.music.volume * 100) }}%</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 字幕标签页 -->
          <div v-if="activeTab === 'subtitles'" class="space-y-4">
            <button 
              @click="handleAddSubtitle"
              class="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors flex items-center justify-center space-x-2"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
              </svg>
              <span>添加字幕</span>
            </button>

            <div class="space-y-3">
              <h3 class="text-sm font-medium text-gray-700">已添加的字幕</h3>
              <div 
                v-if="currentProject?.subtitles?.length === 0"
                class="text-center py-8 text-gray-400 text-sm"
              >
                暂无字幕，请添加
              </div>
              <div v-else class="space-y-3">
                <div 
                  v-for="subtitle in currentProject?.subtitles" 
                  :key="subtitle.id"
                  class="border border-gray-200 rounded-lg p-3"
                >
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-sm font-medium text-gray-900">{{ subtitle.text || '新字幕' }}</span>
                    <button 
                      @click="handleRemoveSubtitle(subtitle.id)"
                      class="text-red-500 hover:text-red-700"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                      </svg>
                    </button>
                  </div>
                  
                  <div class="space-y-2">
                    <div>
                      <label class="text-xs text-gray-500">字幕内容:</label>
                      <input 
                        type="text" 
                        :value="subtitle.text"
                        @change="handleUpdateSubtitle(subtitle.id, { text: ($event.target as HTMLInputElement).value })"
                        class="w-full px-2 py-1 text-xs border border-gray-300 rounded mt-1"
                        placeholder="输入字幕内容"
                      />
                    </div>
                    
                    <div class="grid grid-cols-2 gap-2">
                      <div>
                        <label class="text-xs text-gray-500">开始时间:</label>
                        <input 
                          type="number" 
                          :value="subtitle.startTime"
                          @change="handleUpdateSubtitle(subtitle.id, { startTime: parseFloat(($event.target as HTMLInputElement).value) })"
                          class="w-full px-2 py-1 text-xs border border-gray-300 rounded mt-1"
                          min="0"
                        />
                      </div>
                      <div>
                        <label class="text-xs text-gray-500">结束时间:</label>
                        <input 
                          type="number" 
                          :value="subtitle.endTime"
                          @change="handleUpdateSubtitle(subtitle.id, { endTime: parseFloat(($event.target as HTMLInputElement).value) })"
                          class="w-full px-2 py-1 text-xs border border-gray-300 rounded mt-1"
                          :min="subtitle.startTime + 1"
                        />
                      </div>
                    </div>

                    <div class="grid grid-cols-3 gap-2">
                      <div>
                        <label class="text-xs text-gray-500">字体大小:</label>
                        <input 
                          type="number" 
                          :value="subtitle.fontSize"
                          @change="handleUpdateSubtitle(subtitle.id, { fontSize: parseInt(($event.target as HTMLInputElement).value) })"
                          class="w-full px-2 py-1 text-xs border border-gray-300 rounded mt-1"
                          min="12"
                          max="72"
                        />
                      </div>
                      <div>
                        <label class="text-xs text-gray-500">颜色:</label>
                        <input 
                          type="color" 
                          :value="subtitle.color"
                          @change="handleUpdateSubtitle(subtitle.id, { color: ($event.target as HTMLInputElement).value })"
                          class="w-full h-7 border border-gray-300 rounded mt-1"
                        />
                      </div>
                      <div>
                        <label class="text-xs text-gray-500">粗体:</label>
                        <input 
                          type="checkbox" 
                          :checked="subtitle.fontWeight === 'bold'"
                          @change="handleToggleSubtitleBold(subtitle.id)"
                          class="mt-1"
                        />
                      </div>
                    </div>

                    <div class="grid grid-cols-2 gap-2">
                      <div>
                        <label class="text-xs text-gray-500">X 位置:</label>
                        <input 
                          type="number" 
                          :value="subtitle.positionX"
                          @change="handleUpdateSubtitle(subtitle.id, { positionX: parseFloat(($event.target as HTMLInputElement).value) })"
                          class="w-full px-2 py-1 text-xs border border-gray-300 rounded mt-1"
                          min="0"
                          max="100"
                        />
                      </div>
                      <div>
                        <label class="text-xs text-gray-500">Y 位置:</label>
                        <input 
                          type="number" 
                          :value="subtitle.positionY"
                          @change="handleUpdateSubtitle(subtitle.id, { positionY: parseFloat(($event.target as HTMLInputElement).value) })"
                          class="w-full px-2 py-1 text-xs border border-gray-300 rounded mt-1"
                          min="0"
                          max="100"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中间预览区域 -->
      <div class="flex-1 flex flex-col bg-gray-900">
        <!-- 视频预览 -->
        <div class="flex-1 flex items-center justify-center p-8 relative overflow-hidden">
          <div 
            class="relative bg-black rounded-lg overflow-hidden shadow-2xl"
            style="width: 800px; height: 450px;"
          >
            <!-- 空状态 -->
            <div v-if="!hasClips" class="w-full h-full flex items-center justify-center text-gray-400">
              <div class="text-center">
                <svg class="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                </svg>
                <p class="text-lg">暂无视频片段</p>
                <p class="text-sm mt-2">请在左侧面板上传视频</p>
              </div>
            </div>

            <!-- 视频播放区域 -->
            <div v-else class="w-full h-full relative">
              <!-- 真实的视频元素 -->
              <video
                ref="videoElement"
                class="w-full h-full object-contain bg-black"
                :src="currentClip?.url"
                @timeupdate="onVideoTimeUpdate"
                @play="onVideoPlay"
                @pause="onVideoPause"
                @ended="onVideoEnded"
                @loadedmetadata="onVideoLoaded"
                @click="togglePlay"
              ></video>

              <!-- 字幕叠加层 -->
              <div class="absolute inset-0 pointer-events-none overflow-hidden">
                <div 
                  v-for="subtitle in activeSubtitles"
                  :key="subtitle.id"
                  class="absolute transition-all duration-200"
                  :style="{
                    left: `${subtitle.positionX}%`,
                    top: `${subtitle.positionY}%`,
                    transform: 'translate(-50%, -50%)',
                    fontSize: `${subtitle.fontSize}px`,
                    color: subtitle.color,
                    fontWeight: subtitle.fontWeight,
                    textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                    whiteSpace: 'nowrap'
                  }"
                >
                  {{ subtitle.text }}
                </div>
              </div>
            </div>

            <!-- 播放控制条 -->
            <div v-if="hasClips" class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
              <!-- 时间轴 -->
              <div class="mb-3">
                <input 
                  type="range" 
                  :value="displayCurrentTime"
                  @input="seekTo($event)"
                  min="0"
                  :max="videoDuration"
                  step="0.1"
                  class="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>
              
              <!-- 控制按钮 -->
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                  <button 
                    @click="togglePlay"
                    class="w-10 h-10 bg-blue-500 hover:bg-blue-600 rounded-full flex items-center justify-center text-white transition-colors"
                  >
                    <svg v-if="!isPlaying" class="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"></path>
                    </svg>
                    <svg v-else class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clip-rule="evenodd"></path>
                    </svg>
                  </button>
                  
                  <div class="text-sm text-white">
                    {{ formatTime(displayCurrentTime) }} / {{ formatTime(videoDuration) }}
                  </div>
                </div>

                <div class="flex items-center space-x-2">
                  <!-- 当前片段信息 -->
                  <div v-if="currentClip" class="text-xs text-gray-400 mr-4">
                    片段: {{ currentClip.name }}
                  </div>
                  
                  <!-- 音量控制 -->
                  <button class="text-white hover:text-gray-300">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path>
                    </svg>
                  </button>
                  
                  <!-- 全屏 -->
                  <button class="text-white hover:text-gray-300" @click="toggleFullscreen">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 12l5 5m0 0l5-5m5 5v-4m0 4h-4"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 时间轴轨道 -->
        <div class="bg-gray-800 border-t border-gray-700 p-4">
          <div class="flex items-center justify-between mb-2">
            <h3 class="text-sm font-medium text-gray-300">时间轴</h3>
            <div class="text-xs text-gray-400">总时长: {{ formatTime(totalDuration) }}</div>
          </div>
          
          <!-- 轨道区域 -->
          <div class="space-y-2">
            <!-- 视频轨道 -->
            <div class="flex items-center">
              <div class="w-24 text-xs text-gray-400">视频轨道</div>
              <div class="flex-1 h-12 bg-gray-700 rounded relative overflow-hidden">
                <!-- 时间刻度 -->
                <div class="absolute inset-x-0 top-0 h-4 flex">
                  <div 
                    v-for="tick in timeTicks" 
                    :key="tick"
                    class="flex-1 border-l border-gray-600 text-xs text-gray-500 pl-1"
                  >
                    {{ formatTime(tick) }}
                  </div>
                </div>
                
                <!-- 视频片段 -->
                <div 
                  v-for="clip in currentProject?.clips" 
                  :key="clip.id"
                  @click="selectClip(clip)"
                  :class="[
                    'absolute top-4 bottom-1 rounded cursor-pointer transition-colors',
                    selectedClipId === clip.id
                      ? 'bg-blue-400'
                      : 'bg-blue-500 hover:bg-blue-400'
                  ]"
                  :style="{
                    left: `${getClipPosition(clip)}%`,
                    width: `${getClipWidth(clip)}%`
                  }"
                >
                  <div class="h-full flex items-center justify-center text-white text-xs truncate px-2">
                    {{ clip.name }}
                  </div>
                </div>
                
                <!-- 播放头 -->
                <div 
                  class="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
                  :style="{ left: `${(displayCurrentTime / totalDuration) * 100}%` }"
                >
                  <div class="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-red-500 rounded-full"></div>
                </div>
              </div>
            </div>
            
            <!-- 音频轨道 -->
            <div class="flex items-center" v-if="currentProject?.music">
              <div class="w-24 text-xs text-gray-400">音频轨道</div>
              <div class="flex-1 h-8 bg-gray-700 rounded relative overflow-hidden">
                <div 
                  class="absolute inset-y-1 left-0 right-0 bg-green-500 rounded hover:bg-green-400 transition-colors"
                >
                  <div class="h-full flex items-center justify-center text-white text-xs truncate px-2">
                    {{ currentProject?.music?.name }}
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 字幕轨道 -->
            <div class="flex items-center" v-if="currentProject?.subtitles?.length > 0">
              <div class="w-24 text-xs text-gray-400">字幕轨道</div>
              <div class="flex-1 h-8 bg-gray-700 rounded relative overflow-hidden">
                <div 
                  v-for="subtitle in currentProject?.subtitles" 
                  :key="subtitle.id"
                  class="absolute inset-y-1 bg-yellow-500 rounded cursor-pointer hover:bg-yellow-400 transition-colors"
                  :style="{
                    left: `${(subtitle.startTime / totalDuration) * 100}%`,
                    width: `${((subtitle.endTime - subtitle.startTime) / totalDuration) * 100}%`
                  }"
                >
                  <div class="h-full flex items-center justify-center text-white text-xs truncate px-2">
                    {{ subtitle.text }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 导出进度模态框 -->
    <div 
      v-if="showExportModal"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-lg p-6 w-96 shadow-2xl">
        <h3 class="text-lg font-bold text-gray-900 mb-4">导出视频</h3>
        
        <div class="space-y-4">
          <div>
            <div class="flex justify-between text-sm mb-2">
              <span class="text-gray-600">导出进度</span>
              <span class="font-medium">{{ exportProgress }}%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div 
                class="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                :style="{ width: `${exportProgress}%` }"
              ></div>
            </div>
          </div>
          
          <div v-if="exportStatus === 'completed'" class="text-center py-4">
            <div class="text-green-500 mb-2">
              <svg class="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <p class="text-green-600 font-medium">导出完成！</p>
            <p class="text-sm text-gray-500 mt-1">视频已成功导出</p>
          </div>
          
          <div class="flex justify-end space-x-3 pt-4">
            <button 
              v-if="exportStatus === 'completed'"
              @click="closeExportModal"
              class="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:opacity-90 transition-opacity"
            >
              完成
            </button>
            <button 
              v-if="exportStatus !== 'completed'"
              @click="closeExportModal"
              class="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { VideoClip, Subtitle, MusicTrack } from '~/types'

const {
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
} = useVideoEditor()

const videoElement = ref<HTMLVideoElement | null>(null)
const activeTab = ref<'clips' | 'music' | 'subtitles'>('clips')
const isPlaying = ref(false)
const showExportModal = ref(false)
const exportProgress = ref(0)
const exportStatus = ref<'pending' | 'processing' | 'completed' | 'error'>('pending')
const exportInterval = ref<NodeJS.Timeout | null>(null)
const selectedClipId = ref<string | null>(null)
const videoDuration = ref(0)
const displayCurrentTime = ref(0)

// 背景音乐相关
const audioContext = ref<AudioContext | null>(null)
const audioOscillator = ref<OscillatorNode | null>(null)
const audioGain = ref<GainNode | null>(null)
const isMusicPlaying = ref(false)
const musicInterval = ref<NodeJS.Timeout | null>(null)

const hasClips = computed(() => currentProject.value?.clips?.length > 0)

const currentClip = computed(() => {
  if (!currentProject.value?.clips?.length) return null
  if (selectedClipId.value) {
    return currentProject.value.clips.find(c => c.id === selectedClipId.value) || null
  }
  return currentProject.value.clips[0]
})

const totalDuration = computed(() => {
  if (!currentProject.value?.clips?.length) return 0
  return currentProject.value.clips.reduce((sum, clip) => sum + (clip.endTime - clip.startTime), 0)
})

const timeTicks = computed(() => {
  const duration = totalDuration.value
  if (duration === 0) return [0]
  const tickCount = Math.min(10, Math.ceil(duration / 10))
  const ticks = []
  for (let i = 0; i <= tickCount; i++) {
    ticks.push((duration / tickCount) * i)
  }
  return ticks
})

const activeSubtitles = computed(() => {
  if (!currentProject.value?.subtitles) return []
  return currentProject.value.subtitles.filter(sub => 
    displayCurrentTime.value >= sub.startTime && displayCurrentTime.value <= sub.endTime
  )
})

const formatTime = (seconds: number): string => {
  if (!seconds || isNaN(seconds)) return '00:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const getClipPosition = (clip: VideoClip): number => {
  if (!currentProject.value?.clips) return 0
  let position = 0
  for (const c of currentProject.value.clips) {
    if (c.id === clip.id) break
    position += (c.endTime - c.startTime)
  }
  const duration = totalDuration.value
  return duration > 0 ? (position / duration) * 100 : 0
}

const getClipWidth = (clip: VideoClip): number => {
  const duration = totalDuration.value
  return duration > 0 ? ((clip.endTime - clip.startTime) / duration) * 100 : 0
}

// 音频相关函数
const initAudioContext = () => {
  if (!audioContext.value) {
    audioContext.value = new (window.AudioContext || (window as any).webkitAudioContext)()
  }
}

const createMusicSound = () => {
  if (!audioContext.value) return
  
  // 停止之前的声音
  if (audioOscillator.value) {
    try {
      audioOscillator.value.stop()
    } catch (e) {}
  }
  if (musicInterval.value) {
    clearInterval(musicInterval.value)
    musicInterval.value = null
  }
  
  // 创建新的振荡器
  const oscillator = audioContext.value.createOscillator()
  const gain = audioContext.value.createGain()
  
  // 设置音量
  gain.gain.value = currentProject.value?.music?.volume || 0.3
  
  // 设置波形
  oscillator.type = 'sine'
  
  // 连接
  oscillator.connect(gain)
  gain.connect(audioContext.value.destination)
  
  // 简单的旋律（C大调的几个音符轮流播放）
  const notes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00] // C4 到 A4
  let noteIndex = 0
  
  // 设置初始频率
  oscillator.frequency.value = notes[noteIndex]
  
  // 切换音符
  musicInterval.value = setInterval(() => {
    noteIndex = (noteIndex + 1) % notes.length
    oscillator.frequency.setValueAtTime(notes[noteIndex], audioContext.value!.currentTime)
  }, 300) // 每300ms切换一个音符
  
  // 开始
  oscillator.start()
  
  audioOscillator.value = oscillator
  audioGain.value = gain
}

const startMusic = () => {
  if (!currentProject.value?.music) return
  
  initAudioContext()
  
  // 恢复音频上下文（如果被暂停）
  if (audioContext.value?.state === 'suspended') {
    audioContext.value.resume()
  }
  
  createMusicSound()
  isMusicPlaying.value = true
}

const stopMusic = () => {
  if (musicInterval.value) {
    clearInterval(musicInterval.value)
    musicInterval.value = null
  }
  
  if (audioOscillator.value) {
    try {
      audioOscillator.value.stop()
    } catch (e) {}
    audioOscillator.value = null
  }
  isMusicPlaying.value = false
}

const updateMusicVolume = () => {
  if (audioGain.value && currentProject.value?.music) {
    audioGain.value.gain.value = currentProject.value.music.volume
  }
}

// 获取视频真实时长
const getVideoDuration = (file: File): Promise<number> => {
  return new Promise((resolve) => {
    const video = document.createElement('video')
    video.preload = 'metadata'
    
    video.onloadedmetadata = () => {
      resolve(video.duration)
    }
    
    video.onerror = () => {
      resolve(60) // 默认60秒
    }
    
    video.src = URL.createObjectURL(file)
  })
}

const handleVideoUpload = async (file: File) => {
  const duration = await getVideoDuration(file)
  const clip = await addVideoClip({
    name: file.name,
    duration: duration,
    startTime: 0,
    endTime: duration,
    url: URL.createObjectURL(file)
  })
  if (clip) {
    selectedClipId.value = clip.id
  }
}

const handleUpdateClip = async (clipId: string, updates: Partial<VideoClip>) => {
  await updateVideoClip(clipId, updates)
}

const handleRemoveClip = async (clipId: string) => {
  await removeVideoClip(clipId)
  if (selectedClipId.value === clipId) {
    selectedClipId.value = currentProject.value?.clips?.[0]?.id || null
  }
}

const handleSelectMusic = async (music: MusicTrack | null) => {
  await selectMusic(music)
}

const handleUpdateMusicVolume = async () => {
  if (currentProject.value?.music) {
    await selectMusic(currentProject.value.music)
    updateMusicVolume()
  }
}

const handleAddSubtitle = async () => {
  await addSubtitle({
    text: '',
    startTime: 0,
    endTime: 5,
    positionX: 50,
    positionY: 80,
    fontSize: 24,
    color: '#ffffff',
    fontWeight: 'normal'
  })
}

const handleUpdateSubtitle = async (subtitleId: string, updates: Partial<Subtitle>) => {
  await updateSubtitle(subtitleId, updates)
}

const handleToggleSubtitleBold = async (subtitleId: string) => {
  const subtitle = currentProject.value?.subtitles.find(s => s.id === subtitleId)
  if (subtitle) {
    await updateSubtitle(subtitleId, {
      fontWeight: subtitle.fontWeight === 'bold' ? 'normal' : 'bold'
    })
  }
}

const handleRemoveSubtitle = async (subtitleId: string) => {
  await removeSubtitle(subtitleId)
}

const selectClip = (clip: VideoClip) => {
  selectedClipId.value = clip.id
  if (videoElement.value) {
    videoElement.value.pause()
    isPlaying.value = false
  }
}

// 视频事件处理
const onVideoTimeUpdate = () => {
  if (videoElement.value) {
    displayCurrentTime.value = videoElement.value.currentTime
  }
}

const onVideoPlay = () => {
  isPlaying.value = true
  // 如果选择了音乐，同步播放音乐
  if (currentProject.value?.music && !isMusicPlaying.value) {
    startMusic()
  }
}

const onVideoPause = () => {
  isPlaying.value = false
  stopMusic()
}

const onVideoEnded = () => {
  isPlaying.value = false
  stopMusic()
}

const onVideoLoaded = () => {
  if (videoElement.value) {
    videoDuration.value = videoElement.value.duration
    // 如果有片段设置，设置开始和结束时间
    if (currentClip.value) {
      videoElement.value.currentTime = currentClip.value.startTime
      displayCurrentTime.value = currentClip.value.startTime
    }
  }
}

const togglePlay = async () => {
  if (!videoElement.value) return
  
  if (isPlaying.value) {
    videoElement.value.pause()
    // stopMusic() 会在 onVideoPause 中调用
  } else {
    // 检查是否超过片段结束时间
    if (currentClip.value && displayCurrentTime.value >= currentClip.value.endTime) {
      videoElement.value.currentTime = currentClip.value.startTime
    }
    await videoElement.value.play()
    // startMusic() 会在 onVideoPlay 中调用
  }
}

const seekTo = (event: Event) => {
  const target = event.target as HTMLInputElement
  const time = parseFloat(target.value)
  if (videoElement.value) {
    videoElement.value.currentTime = time
    displayCurrentTime.value = time
  }
}

const toggleFullscreen = () => {
  const container = videoElement.value?.parentElement
  if (container) {
    if (document.fullscreenElement) {
      document.exitFullscreen()
    } else {
      container.requestFullscreen()
    }
  }
}

const handlePlayPause = () => {
  togglePlay()
}

const handleTimeUpdate = () => {
  // 已通过 onVideoTimeUpdate 处理
}

const handleSave = async () => {
  if (currentProject.value) {
    await saveProject({
      name: currentProject.value.name
    })
  }
}

const handleExport = async () => {
  const exportId = await exportVideo()
  if (!exportId) return
  
  showExportModal.value = true
  exportProgress.value = 0
  exportStatus.value = 'processing'
  
  exportInterval.value = setInterval(async () => {
    const status = await getExportStatus(exportId)
    if (status) {
      exportProgress.value = status.progress
      exportStatus.value = status.status as any
      
      if (status.status === 'completed' || status.status === 'error') {
        if (exportInterval.value) {
          clearInterval(exportInterval.value)
          exportInterval.value = null
        }
      }
    }
  }, 1000)
}

const closeExportModal = () => {
  showExportModal.value = false
  if (exportInterval.value) {
    clearInterval(exportInterval.value)
    exportInterval.value = null
  }
}

onMounted(async () => {
  await initProject()
  await loadMusicLibrary()
})

onUnmounted(() => {
  if (videoElement.value) {
    videoElement.value.pause()
  }
  stopMusic()
  if (audioContext.value) {
    audioContext.value.close()
  }
  if (exportInterval.value) {
    clearInterval(exportInterval.value)
  }
})
</script>

<style scoped>
input[type="range"] {
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
}

input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #3b82f6;
  cursor: pointer;
  margin-top: -5px;
}

input[type="range"]::-webkit-slider-runnable-track {
  width: 100%;
  height: 4px;
  background: #4b5563;
  border-radius: 2px;
}

input[type="range"]::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #3b82f6;
  cursor: pointer;
  border: none;
}

input[type="range"]::-moz-range-track {
  width: 100%;
  height: 4px;
  background: #4b5563;
  border-radius: 2px;
}
</style>
