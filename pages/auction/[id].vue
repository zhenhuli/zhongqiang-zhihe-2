<template>
  <div>
    <NuxtLayout>
      <div class="auction-detail-page">
        <div class="back-link">
          <NuxtLink to="/" class="btn-back">
            <span>←</span> 返回竞拍列表
          </NuxtLink>
        </div>
        
        <div v-if="loading" class="loading-container">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>
        
        <div v-else-if="error" class="error-container">
          <p class="error-message">{{ error }}</p>
          <NuxtLink to="/" class="btn btn-primary">返回首页</NuxtLink>
        </div>
        
        <div v-else-if="!auction" class="not-found-container">
          <p>竞拍商品不存在</p>
          <NuxtLink to="/" class="btn btn-primary">返回首页</NuxtLink>
        </div>
        
        <div v-else class="auction-detail-content">
          <div class="auction-header">
            <h1 class="auction-title">{{ auction.name }}</h1>
            <div class="status-badge" :class="auction.status">
              {{ getStatusText(auction.status) }}
            </div>
          </div>
          
          <div class="auction-body">
            <div class="auction-info-section">
              <div class="product-image">
                <img :src="auction.image" :alt="auction.name" />
              </div>
              
              <div class="product-details">
                <h3 class="section-title">商品描述</h3>
                <p class="product-description">{{ auction.description }}</p>
                
                <div class="price-summary">
                  <div class="price-item">
                    <span class="price-label">起拍价</span>
                    <span class="price-value">¥{{ formatPrice(auction.startingPrice) }}</span>
                  </div>
                  <div class="price-item current">
                    <span class="price-label">当前最高价</span>
                    <span class="price-value">¥{{ formatPrice(auction.currentPrice) }}</span>
                  </div>
                  <div class="price-item">
                    <span class="price-label">封顶价</span>
                    <span class="price-value">¥{{ formatPrice(auction.maxPrice) }}</span>
                  </div>
                </div>
                
                <div class="bid-stats">
                  <div class="stat-item">
                    <span class="stat-icon">📊</span>
                    <span class="stat-value">{{ auction.bidCount }}</span>
                    <span class="stat-label">次出价</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="auction-action-section">
              <div class="countdown-wrapper">
                <CountdownTimer 
                  :start-time="auction.startTime" 
                  :end-time="auction.endTime" 
                  :status="auction.status"
                  :winner-name="auction.winnerName"
                />
              </div>
              
              <div v-if="auction.status === 'active'" class="bid-form-section">
                <h3 class="section-title">参与竞拍</h3>
                
                <div class="user-info">
                  <label class="form-label">您的昵称</label>
                  <input 
                    v-model="userName" 
                    type="text" 
                    class="form-input" 
                    placeholder="请输入您的昵称"
                    :disabled="isSubmitting"
                  />
                </div>
                
                <div class="bid-price-section">
                  <label class="form-label">出价金额 (元)</label>
                  <div class="bid-input-group">
                    <input 
                      v-model.number="bidPrice" 
                      type="number" 
                      class="form-input bid-price-input" 
                      placeholder="请输入出价金额"
                      :min="minBidPrice"
                      :max="auction.maxPrice"
                      :disabled="isSubmitting"
                    />
                    <span class="price-suffix">元</span>
                  </div>
                  <div class="price-hint">
                    <span>最低出价: </span>
                    <strong>¥{{ formatPrice(minBidPrice) }}</strong>
                    <span v-if="auction.maxPrice > 0"> | 封顶价格: </span>
                    <strong v-if="auction.maxPrice > 0">¥{{ formatPrice(auction.maxPrice) }}</strong>
                  </div>
                </div>
                
                <div class="quick-buttons">
                  <button 
                    v-for="increment in quickIncrements" 
                    :key="increment"
                    @click="quickBid(increment)"
                    class="quick-btn"
                    :disabled="isSubmitting || (auction.currentPrice + increment) > auction.maxPrice"
                  >
                    +{{ formatPrice(increment) }}
                  </button>
                </div>
                
                <div v-if="bidError" class="error-message-box">
                  {{ bidError }}
                </div>
                
                <div v-if="bidSuccess" class="success-message-box">
                  {{ bidSuccess }}
                </div>
                
                <button 
                  @click="submitBid" 
                  class="btn btn-primary submit-bid-btn"
                  :disabled="isSubmitting || !canSubmit"
                >
                  <span v-if="isSubmitting">提交中...</span>
                  <span v-else>确认出价</span>
                </button>
              </div>
              
              <div v-else-if="auction.status === 'ended'" class="result-section">
                <h3 class="section-title">竞拍结果</h3>
                <div v-if="auction.winnerId" class="winner-info">
                  <div class="winner-avatar">🏆</div>
                  <div class="winner-details">
                    <p class="winner-label">获胜者</p>
                    <p class="winner-name">{{ auction.winnerName }}</p>
                  </div>
                </div>
                <div v-else class="no-winner-info">
                  <p>无人参与竞拍，流拍。</p>
                </div>
              </div>
              
              <div v-else class="upcoming-section">
                <h3 class="section-title">竞拍尚未开始</h3>
                <p>请耐心等待竞拍开始后再来参与。</p>
              </div>
            </div>
          </div>
          
          <div class="bid-timeline-section">
            <div class="card">
              <BidTimeline :bids="bidRecords" />
            </div>
          </div>
        </div>
      </div>
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';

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

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

const route = useRoute();
const auctionId = computed(() => route.params.id as string);

const userName = ref('');
const bidPrice = ref<number>(0);
const isSubmitting = ref(false);
const bidError = ref<string | null>(null);
const bidSuccess = ref<string | null>(null);

const quickIncrements = [100, 500, 1000];

let refreshInterval: ReturnType<typeof setInterval> | null = null;

const auctionFetchKey = computed(() => `auction-${auctionId.value}`);
const bidsFetchKey = computed(() => `bids-${auctionId.value}`);

const { data: auctionData, error: auctionError, pending: auctionPending, refresh: refreshAuction } = useFetch<ApiResponse<AuctionItem>>(
  () => `/api/auctions/${auctionId.value}`,
  {
    key: auctionFetchKey,
    watch: false,
    server: true,
    lazy: false,
    default: () => ({ success: false })
  }
);

const { data: bidsData, refresh: refreshBids } = useFetch<ApiResponse<BidRecord[]>>(
  () => `/api/auctions/${auctionId.value}/bids`,
  {
    key: bidsFetchKey,
    watch: false,
    server: true,
    lazy: false,
    default: () => ({ success: false, data: [] })
  }
);

const auction = computed(() => {
  if (auctionData.value?.success) {
    return auctionData.value.data || null;
  }
  return null;
});

const bidRecords = computed(() => {
  if (bidsData.value?.success) {
    return bidsData.value.data || [];
  }
  return [];
});

const loading = computed(() => auctionPending.value);

const error = computed(() => {
  if (auctionError.value) {
    return '网络错误，请稍后重试';
  }
  if (auctionData.value && !auctionData.value.success) {
    return auctionData.value.error || '获取商品详情失败';
  }
  return null;
});

const minBidPrice = computed(() => {
  if (!auction.value) return 0;
  return auction.value.currentPrice + 1;
});

const canSubmit = computed(() => {
  if (!userName.value.trim()) return false;
  if (!bidPrice.value || bidPrice.value < minBidPrice.value) return false;
  if (auction.value && bidPrice.value > auction.value.maxPrice) return false;
  return true;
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

function quickBid(increment: number) {
  if (!auction.value) return;
  const newPrice = auction.value.currentPrice + increment;
  if (newPrice <= auction.value.maxPrice) {
    bidPrice.value = newPrice;
  }
}

async function submitBid() {
  if (!canSubmit.value || !auction.value) return;
  
  bidError.value = null;
  bidSuccess.value = null;
  isSubmitting.value = true;
  
  try {
    const userId = localStorage.getItem('auction_user_id') || generateUserId();
    localStorage.setItem('auction_user_id', userId);
    
    const response = await $fetch(`/api/auctions/${auctionId.value}/bid`, {
      method: 'POST',
      body: {
        userId,
        userName: userName.value.trim(),
        price: bidPrice.value
      }
    });
    
    if (response.success) {
      bidSuccess.value = response.message || '出价成功！';
      await refreshAuction();
      await refreshBids();
    } else {
      bidError.value = response.error || '出价失败';
    }
  } catch (err: any) {
    bidError.value = err.data?.error || '网络错误，请稍后重试';
  } finally {
    isSubmitting.value = false;
  }
}

function generateUserId(): string {
  return 'user_' + Date.now().toString(36) + Math.random().toString(36).substr(2);
}

onMounted(() => {
  const savedName = localStorage.getItem('auction_user_name');
  if (savedName) {
    userName.value = savedName;
  }
});

watch(auction, (newAuction) => {
  if (newAuction && bidPrice.value === 0) {
    bidPrice.value = minBidPrice.value;
  }
}, { immediate: true });

watch(userName, (newName) => {
  if (newName.trim()) {
    localStorage.setItem('auction_user_name', newName.trim());
  }
});

watch(
  () => auction.value?.status === 'active',
  (isActive) => {
    if (refreshInterval) {
      clearInterval(refreshInterval);
      refreshInterval = null;
    }
    
    if (isActive) {
      refreshInterval = setInterval(() => {
        if (auction.value && auction.value.status === 'active') {
          refreshAuction();
          refreshBids();
        }
      }, 5000);
    }
  },
  { immediate: true }
);

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval);
  }
});
</script>

<style scoped>
.auction-detail-page {
  padding: 20px 0;
}

.back-link {
  margin-bottom: 20px;
}

.btn-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s ease;
}

.btn-back:hover {
  color: #764ba2;
}

.loading-container,
.error-container,
.not-found-container {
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

.auction-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  flex-wrap: wrap;
  gap: 15px;
}

.auction-title {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.status-badge {
  padding: 8px 20px;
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

.auction-body {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 30px;
  margin-bottom: 30px;
}

.auction-info-section,
.auction-action-section {
  background: white;
  border-radius: 12px;
  padding: 25px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 2px solid #f0f0f0;
}

.product-image {
  width: 100%;
  height: 300px;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 20px;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-description {
  color: #666;
  line-height: 1.8;
  margin-bottom: 20px;
}

.price-summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
  margin-bottom: 20px;
}

.price-item {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
  text-align: center;
}

.price-item.current {
  background: linear-gradient(135deg, rgba(220, 53, 69, 0.1) 0%, rgba(220, 53, 69, 0.05) 100%);
  border: 2px solid #dc3545;
}

.price-label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 5px;
}

.price-value {
  display: block;
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

.price-item.current .price-value {
  color: #dc3545;
  font-size: 24px;
}

.bid-stats {
  display: flex;
  gap: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
}

.stat-icon {
  font-size: 20px;
}

.stat-value {
  font-weight: bold;
  color: #333;
}

.countdown-wrapper {
  margin-bottom: 25px;
}

.bid-form-section,
.result-section,
.upcoming-section {
  padding: 10px 0;
}

.user-info,
.bid-price-section {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.form-input {
  width: 100%;
  padding: 12px 15px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 16px;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.form-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-input:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.bid-input-group {
  position: relative;
  display: flex;
  align-items: center;
}

.bid-price-input {
  padding-right: 50px;
  font-size: 20px;
  font-weight: bold;
}

.price-suffix {
  position: absolute;
  right: 15px;
  font-size: 16px;
  color: #666;
}

.price-hint {
  margin-top: 8px;
  font-size: 13px;
  color: #666;
}

.price-hint strong {
  color: #dc3545;
}

.quick-buttons {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.quick-btn {
  flex: 1;
  padding: 10px;
  border: 2px solid #667eea;
  background: white;
  color: #667eea;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.quick-btn:hover:not(:disabled) {
  background: #667eea;
  color: white;
}

.quick-btn:disabled {
  border-color: #ddd;
  color: #ccc;
  cursor: not-allowed;
}

.error-message-box {
  background: rgba(220, 53, 69, 0.1);
  border: 1px solid #dc3545;
  color: #dc3545;
  padding: 12px 15px;
  border-radius: 6px;
  margin-bottom: 15px;
  font-size: 14px;
}

.success-message-box {
  background: rgba(40, 167, 69, 0.1);
  border: 1px solid #28a745;
  color: #28a745;
  padding: 12px 15px;
  border-radius: 6px;
  margin-bottom: 15px;
  font-size: 14px;
}

.submit-bid-btn {
  width: 100%;
  padding: 15px;
  font-size: 18px;
  font-weight: bold;
  border-radius: 6px;
}

.submit-bid-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.winner-info {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.1) 0%, rgba(255, 165, 0, 0.1) 100%);
  border-radius: 8px;
}

.winner-avatar {
  font-size: 48px;
}

.winner-label {
  font-size: 12px;
  color: #999;
  margin-bottom: 5px;
}

.winner-name {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.no-winner-info,
.upcoming-section {
  text-align: center;
  padding: 30px;
  color: #666;
}

.bid-timeline-section {
  margin-top: 30px;
}

@media (max-width: 1024px) {
  .auction-body {
    grid-template-columns: 1fr;
  }
  
  .price-summary {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .auction-title {
    font-size: 22px;
  }
  
  .product-image {
    height: 250px;
  }
  
  .quick-buttons {
    flex-wrap: wrap;
  }
  
  .quick-btn {
    flex: 0 0 calc(50% - 5px);
  }
}
</style>
