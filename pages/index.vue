<template>
  <div>
    <NuxtLayout>
      <div class="auction-list-page">
        <div class="page-header">
          <h1 class="page-title">🔥 热门竞拍</h1>
          <p class="page-subtitle">发现心仪的商品，参与激动人心的竞拍</p>
        </div>
        
        <div v-if="loading" class="loading-container">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>
        
        <div v-else-if="errorMessage" class="error-container">
          <p class="error-message">{{ errorMessage }}</p>
          <button @click="fetchAuctions" class="btn btn-primary">重新加载</button>
        </div>
        
        <div v-else class="auction-grid">
          <NuxtLink 
            v-for="auction in auctions" 
            :key="auction.id" 
            :to="`/auction/${auction.id}`"
            class="auction-card-link"
          >
            <div class="auction-card" :class="`status-${auction.status}`">
              <div class="card-image">
                <img :src="auction.image" :alt="auction.name" />
                <div class="status-badge" :class="auction.status">
                  {{ getStatusText(auction.status) }}
                </div>
              </div>
              
              <div class="card-content">
                <h3 class="card-title">{{ auction.name }}</h3>
                <p class="card-description">{{ truncateText(auction.description, 60) }}</p>
                
                <div class="price-info">
                  <div class="current-price">
                    <span class="price-label">当前价</span>
                    <span class="price-value">¥{{ formatPrice(auction.currentPrice) }}</span>
                  </div>
                  <div class="bid-count">
                    <span class="bid-icon">📊</span>
                    <span>{{ auction.bidCount }} 次出价</span>
                  </div>
                </div>
                
                <div class="countdown-section">
                  <CountdownTimer 
                    :start-time="auction.startTime" 
                    :end-time="auction.endTime" 
                    :status="auction.status"
                    :winner-name="auction.winnerName"
                  />
                </div>
              </div>
            </div>
          </NuxtLink>
        </div>
        
        <div v-if="!loading && !error && auctions.length === 0" class="empty-container">
          <p>暂无竞拍商品</p>
        </div>
      </div>
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

type AuctionStatus = 'upcoming' | 'active' | 'ended';

interface AuctionItem {
  id: string;
  name: string;
  description: string;
  image: string;
  startingPrice: number;
  currentPrice: number;
  maxPrice: number;
  startTime: string | Date;
  endTime: string | Date;
  status: AuctionStatus;
  winnerId?: string;
  winnerName?: string;
  bidCount: number;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

const { data, error, pending, refresh } = await useFetch<ApiResponse<AuctionItem[]>>('/api/auctions');

const auctions = computed(() => {
  if (data.value?.success) {
    return data.value.data || [];
  }
  return [];
});

const loading = pending;

const errorMessage = computed(() => {
  if (error.value) {
    return '网络错误，请稍后重试';
  }
  if (data.value && !data.value.success) {
    return data.value.error || '获取竞拍列表失败';
  }
  return null;
});

async function fetchAuctions() {
  await refresh();
}

function getStatusText(status: AuctionStatus): string {
  const statusMap: Record<AuctionStatus, string> = {
    'upcoming': '即将开始',
    'active': '竞拍中',
    'ended': '已结束'
  };
  return statusMap[status] || status;
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

function formatPrice(price: number): string {
  return price.toLocaleString('zh-CN');
}

onMounted(() => {
  fetchAuctions();
});
</script>

<style scoped>
.auction-list-page {
  padding: 20px 0;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-title {
  font-size: 32px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.page-subtitle {
  font-size: 16px;
  color: #666;
}

.loading-container,
.error-container,
.empty-container {
  text-align: center;
  padding: 60px 20px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  margin: 0 auto 20px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-message {
  color: #dc3545;
  font-size: 16px;
  margin-bottom: 20px;
}

.auction-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 30px;
}

.auction-card-link {
  text-decoration: none;
  color: inherit;
}

.auction-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.auction-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.auction-card.status-upcoming {
  border-top: 4px solid #f093fb;
}

.auction-card.status-active {
  border-top: 4px solid #4facfe;
}

.auction-card.status-ended {
  border-top: 4px solid #43e97b;
}

.card-image {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.auction-card:hover .card-image img {
  transform: scale(1.05);
}

.status-badge {
  position: absolute;
  top: 15px;
  right: 15px;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  color: white;
}

.status-badge.upcoming {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.status-badge.active {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.status-badge.ended {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.card-content {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.card-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.card-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 15px;
  line-height: 1.5;
}

.price-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.current-price {
  display: flex;
  flex-direction: column;
}

.price-label {
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.price-value {
  font-size: 24px;
  font-weight: bold;
  color: #dc3545;
}

.bid-count {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  color: #666;
}

.bid-icon {
  font-size: 16px;
}

.countdown-section {
  margin-top: auto;
}

@media (max-width: 768px) {
  .auction-grid {
    grid-template-columns: 1fr;
  }
  
  .page-title {
    font-size: 24px;
  }
}
</style>
