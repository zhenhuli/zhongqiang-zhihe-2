export interface AuctionItem {
  id: string;
  name: string;
  description: string;
  image: string;
  startingPrice: number;
  currentPrice: number;
  maxPrice: number;
  startTime: Date;
  endTime: Date;
  status: 'upcoming' | 'active' | 'ended';
  winnerId?: string;
  winnerName?: string;
  bidCount: number;
}

export interface BidRecord {
  id: string;
  auctionId: string;
  userId: string;
  userName: string;
  price: number;
  timestamp: Date;
  isWinningBid?: boolean;
}

export interface User {
  id: string;
  name: string;
  avatar?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export type AuctionStatus = 'upcoming' | 'active' | 'ended';
