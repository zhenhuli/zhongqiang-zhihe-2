<template>
  <div class="bid-timeline">
    <h3 class="timeline-title">出价记录时间线</h3>
    
    <div v-if="bids.length === 0" class="no-bids">
      <p>暂无出价记录</p>
    </div>
    
    <div v-else class="timeline-container">
      <div 
        v-for="(bid, index) in bids" 
        :key="bid.id" 
        class="timeline-item"
        :class="{ 
          'winning-bid': bid.isWinningBid,
          'first-item': index === 0
        }"
      >
        <div class="timeline-marker">
          <div class="marker-dot" :class="{ winning: bid.isWinningBid }">
            <span v-if="bid.isWinningBid">🏆</span>
          </div>
          <div class="timeline-line"></div>
        </div>
        
        <div class="timeline-content">
          <div class="bid-header">
            <div class="bidder-info">
              <div class="bidder-avatar">{{ getInitial(bid.userName) }}</div>
              <div class="bidder-name">{{ bid.userName }}</div>
            </div>
            <div class="bid-price" :class="{ highlight: index === 0 }">
              ¥{{ formatPrice(bid.price) }}
              <span v-if="bid.isWinningBid" class="winning-badge">获胜</span>
            </div>
          </div>
          
          <div class="bid-time">
            <span class="time-text">{{ formatTime(bid.timestamp) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs';

const props = defineProps<{
  bids: Array<{
    id: string;
    userId: string;
    userName: string;
    price: number;
    timestamp: string | Date;
    isWinningBid?: boolean;
  }>;
}>();

function getInitial(name: string): string {
  return name ? name.charAt(0).toUpperCase() : '?';
}

function formatPrice(price: number): string {
  return price.toLocaleString('zh-CN');
}

function formatTime(timestamp: string | Date): string {
  return dayjs(timestamp).format('YYYY-MM-DD HH:mm:ss');
}
</script>

<style scoped>
.bid-timeline {
  padding: 20px 0;
}

.timeline-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 20px;
  color: #333;
}

.no-bids {
  text-align: center;
  padding: 40px 0;
  color: #999;
}

.timeline-container {
  position: relative;
}

.timeline-item {
  display: flex;
  margin-bottom: 20px;
  position: relative;
}

.timeline-item:last-child {
  margin-bottom: 0;
}

.timeline-item.winning-bid {
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.1) 0%, rgba(255, 165, 0, 0.1) 100%);
  border-radius: 8px;
  padding: 10px;
  margin: -10px -10px 20px -10px;
}

.timeline-item.winning-bid:last-child {
  margin-bottom: -10px;
}

.timeline-marker {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-right: 15px;
  position: relative;
}

.marker-dot {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #e9ecef;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  color: #6c757d;
  z-index: 1;
  border: 2px solid #dee2e6;
}

.marker-dot.winning {
  background: linear-gradient(135deg, #ffd700 0%, #ffa500 100%);
  border-color: #ffd700;
  width: 36px;
  height: 36px;
  font-size: 16px;
}

.timeline-line {
  width: 2px;
  background: #dee2e6;
  flex: 1;
  margin-top: 5px;
}

.timeline-item:last-child .timeline-line {
  display: none;
}

.timeline-content {
  flex: 1;
  background: white;
  border-radius: 8px;
  padding: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.bid-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.bidder-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.bidder-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 14px;
}

.bidder-name {
  font-weight: 600;
  color: #333;
}

.bid-price {
  font-size: 20px;
  font-weight: bold;
  color: #28a745;
}

.bid-price.highlight {
  font-size: 24px;
  color: #dc3545;
}

.winning-badge {
  background: linear-gradient(135deg, #ffd700 0%, #ffa500 100%);
  color: white;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
  margin-left: 8px;
  font-weight: 500;
}

.bid-time {
  font-size: 12px;
  color: #999;
}

.time-text {
  display: inline-block;
}

@media (max-width: 768px) {
  .bid-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .bid-price {
    font-size: 18px;
  }
  
  .bid-price.highlight {
    font-size: 20px;
  }
}
</style>
