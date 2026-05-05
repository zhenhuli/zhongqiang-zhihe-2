<template>
  <div>
    <NuxtLayout>
      <div class="my-participations-page">
      <div class="page-header">
        <h1 class="page-title">📋 我的参与记录</h1>
        <p class="page-subtitle">查看您参与过的所有竞拍活动</p>
      </div>
      
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>
      
      <div v-else-if="error" class="error-container">
        <p class="error-message">{{ error }}</p>
        <button @click="fetchParticipations" class="btn btn-primary">重新加载</button>
      </div>
      
      <div v-else-if="participations.length === 0" class="empty-container">
        <div class="empty-icon">🎯</div>
        <h3 class="empty-title">暂无参与记录</h3>
        <p class="empty-description">您还没有参与过任何竞拍活动</p>
        <NuxtLink to="/" class="btn btn-primary">去看看热门竞拍</NuxtLink>
      </div>
      
      <div v-else class="participations-list">
        <div 
          v-for="participation in participations" 
          :key="participation.auction.id" 
          class="participation-card"
        >
          <div class="card-header">
            <div class="auction-info">
              <NuxtLink :to="`/auction/${participation.auction.id}`" class="auction-name">
                {{ participation.auction.name }}
              </NuxtLink>
              <div class="status-badge" :class="participation.auction.status">
                {{ getStatusText(participation.auction.status) }}
              </div>
            </div>
            
            <div v-if="participation.auction.status === 'ended'" class="result-info">
              <template v-if="participation.auction.winnerId === currentUserId">
                <span class="won-badge">🎉 您赢了！</span>
              </template>
              <template v-else-if="participation.auction.winnerId">
                <span class="lost-info">获胜者: {{ participation.auction.winnerName }}</span>
              </template>
              <template v-else>
                <span class="no-winner-info">流拍</span>
              </template>
            </div>
          </div>
          
          <div class="card-body">
            <div class="auction-summary">
              <div class="summary-item">
                <span class="summary-label">起拍价</span>
                <span class="summary-value">¥{{ formatPrice(participation.auction.startingPrice) }}</span>
              </div>
              <div class="summary-item highlight">
                <span class="summary-label">当前价</span>
                <span class="summary-value">¥{{ formatPrice(participation.auction.currentPrice) }}</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">我的出价</span>
                <span class="summary-value">{{ participation.bids.length }} 次</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">我的最高价</span>
                <span class="summary-value">¥{{ formatPrice(getMyHighestBid(participation.bids)) }}</span>
              </div>
            </div>
            
            <div class="my-bids-section">
              <h4 class="section-title">我的出价记录</h4>
              <div class="bids-list">
                <div 
                  v-for="(bid, index) in participation.bids" 
                  :key="bid.id" 
                  class="bid-item"
                  :class="{ 'first-bid': index === 0 }"
                >
                  <div class="bid-price">¥{{ formatPrice(bid.price) }}</div>
                  <div class="bid-time">{{ formatTime(bid.timestamp) }}</div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="card-footer">
            <NuxtLink :to="`/auction/${participation.auction.id}`" class="btn btn-primary">
              查看详情
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';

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

interface BidRecord {
  id: string;
  auctionId: string;
  userId: string;
  userName: string;
  price: number;
  timestamp: string | Date;
  isWinningBid?: boolean;
}

interface Participation {
  auction: AuctionItem;
  bids: BidRecord[];
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

const userId = ref<string | null>(null);

const currentUserId = computed(() => {
  return userId.value || localStorage.getItem('auction_user_id') || '';
});

const { data, error: fetchError, pending, refresh } = await useFetch<ApiResponse<Participation[]>>(
  () => {
    const uid = userId.value || localStorage.getItem('auction_user_id');
    return uid ? `/api/user/participations?userId=${uid}` : null;
  },
  { immediate: false }
);

const participations = computed(() => {
  if (data.value?.success) {
    return data.value.data || [];
  }
  return [];
});

const loading = computed(() => {
  return pending.value;
});

const error = computed(() => {
  if (fetchError.value) {
    return '网络错误，请稍后重试';
  }
  if (data.value && !data.value.success) {
    return data.value.error || '获取参与记录失败';
  }
  return null;
});

function getStatusText(status: AuctionStatus): string {
  const statusMap: Record<AuctionStatus, string> = {
    'upcoming': '即将开始',
    'active': '竞拍中',
    'ended': '已结束'
  };
  return statusMap[status] || status;
}

function formatPrice(price: number): string {
  return price.toLocaleString('zh-CN');
}

function formatTime(timestamp: string | Date): string {
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

function getMyHighestBid(bids: BidRecord[]): number {
  if (bids.length === 0) return 0;
  return Math.max(...bids.map(bid => bid.price));
}

async function fetchParticipations() {
  const uid = localStorage.getItem('auction_user_id');
  if (uid) {
    userId.value = uid;
    await refresh();
  }
}

onMounted(() => {
  fetchParticipations();
});
</script>

<style scoped>
.my-participations-page {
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

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.empty-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.empty-description {
  font-size: 16px;
  color: #666;
  margin-bottom: 20px;
}

.participations-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.participation-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-bottom: 1px solid #dee2e6;
}

.auction-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.auction-name {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  text-decoration: none;
  transition: color 0.3s ease;
}

.auction-name:hover {
  color: #667eea;
}

.status-badge {
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 12px;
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

.result-info {
  display: flex;
  align-items: center;
}

.won-badge {
  background: linear-gradient(135deg, #ffd700 0%, #ffa500 100%);
  color: white;
  padding: 6px 16px;
  border-radius: 20px;
  font-weight: 600;
  font-size: 14px;
}

.lost-info,
.no-winner-info {
  color: #666;
  font-size: 14px;
}

.card-body {
  padding: 20px;
}

.auction-summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 25px;
}

.summary-item {
  text-align: center;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
}

.summary-item.highlight {
  background: linear-gradient(135deg, rgba(220, 53, 69, 0.1) 0%, rgba(220, 53, 69, 0.05) 100%);
  border: 2px solid rgba(220, 53, 69, 0.3);
}

.summary-label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 5px;
}

.summary-value {
  display: block;
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.summary-item.highlight .summary-value {
  color: #dc3545;
  font-size: 22px;
}

.my-bids-section {
  margin-top: 20px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.bids-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.bid-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 15px;
  background: #f8f9fa;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.bid-item.first-bid {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  border-color: rgba(102, 126, 234, 0.3);
}

.bid-price {
  font-weight: bold;
  color: #dc3545;
  font-size: 16px;
}

.bid-time {
  font-size: 12px;
  color: #999;
}

.card-footer {
  padding: 15px 20px;
  background: #f8f9fa;
  border-top: 1px solid #dee2e6;
  text-align: right;
}

@media (max-width: 1024px) {
  .auction-summary {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .page-title {
    font-size: 24px;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .auction-info {
    flex-wrap: wrap;
  }
  
  .auction-summary {
    grid-template-columns: 1fr;
  }
  
  .bids-list {
    flex-direction: column;
  }
  
  .bid-item {
    justify-content: space-between;
  }
}
</style>
