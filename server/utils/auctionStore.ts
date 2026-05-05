interface AuctionItem {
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

interface BidRecord {
  id: string;
  auctionId: string;
  userId: string;
  userName: string;
  price: number;
  timestamp: Date;
  isWinningBid?: boolean;
}

let auctions: Map<string, AuctionItem> = new Map();
let bidRecords: Map<string, BidRecord[]> = new Map();
let userParticipations: Map<string, string[]> = new Map();
let isInitialized = false;

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function updateAuctionStatus(auction: AuctionItem): AuctionItem {
  const now = new Date();
  if (now < auction.startTime) {
    auction.status = 'upcoming';
  } else if (now >= auction.startTime && now < auction.endTime) {
    auction.status = 'active';
  } else {
    auction.status = 'ended';
  }
  return auction;
}

export function initializeSampleData() {
  const now = new Date();
  
  const sampleAuctions: AuctionItem[] = [
    {
      id: generateId(),
      name: '限量版智能手表',
      description: '高端智能手表，具备心率监测、GPS定位、防水50米等功能，全新未拆封。',
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=premium%20smart%20watch%20with%20heart%20rate%20monitor%20GPS%20and%20waterproof%20features%20luxury%20design&image_size=square',
      startingPrice: 1000,
      currentPrice: 1000,
      maxPrice: 5000,
      startTime: new Date(now.getTime() - 3600000),
      endTime: new Date(now.getTime() + 3600000 * 24),
      status: 'active',
      bidCount: 0
    },
    {
      id: generateId(),
      name: '古董相机收藏',
      description: '1960年代德国制造的经典胶片相机，保存完好，功能正常，适合收藏爱好者。',
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vintage%20film%20camera%20from%201960s%20german%20made%20classic%20collectible&image_size=square',
      startingPrice: 5000,
      currentPrice: 5000,
      maxPrice: 20000,
      startTime: new Date(now.getTime() - 3600000 * 2),
      endTime: new Date(now.getTime() + 3600000 * 48),
      status: 'active',
      bidCount: 0
    },
    {
      id: generateId(),
      name: '艺术品油画',
      description: '当代知名艺术家原创油画，尺寸80x60cm，配有精美画框，附有收藏证书。',
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=contemporary%20oil%20painting%20artwork%20colorful%20abstract%20with%20frame&image_size=square',
      startingPrice: 10000,
      currentPrice: 10000,
      maxPrice: 50000,
      startTime: new Date(now.getTime() + 3600000),
      endTime: new Date(now.getTime() + 3600000 * 72),
      status: 'upcoming',
      bidCount: 0
    }
  ];

  sampleAuctions.forEach(auction => {
    auctions.set(auction.id, auction);
    bidRecords.set(auction.id, []);
  });

  console.log('Sample data initialized with', auctions.size, 'auctions');
}

export function getAllAuctions(): AuctionItem[] {
  const auctionList = Array.from(auctions.values());
  return auctionList.map(updateAuctionStatus);
}

export function getAuctionById(id: string): AuctionItem | undefined {
  const auction = auctions.get(id);
  if (auction) {
    return updateAuctionStatus({ ...auction });
  }
  return undefined;
}

export function submitBid(auctionId: string, userId: string, userName: string, price: number): { success: boolean; message: string; bid?: BidRecord } {
  const auction = auctions.get(auctionId);
  
  if (!auction) {
    return { success: false, message: '竞拍商品不存在' };
  }

  updateAuctionStatus(auction);

  if (auction.status !== 'active') {
    return { success: false, message: auction.status === 'upcoming' ? '竞拍尚未开始' : '竞拍已结束' };
  }

  if (price <= auction.currentPrice) {
    return { success: false, message: `出价必须高于当前价格 ${auction.currentPrice} 元` };
  }

  if (price > auction.maxPrice) {
    return { success: false, message: `出价不能超过封顶价格 ${auction.maxPrice} 元` };
  }

  const bid: BidRecord = {
    id: generateId(),
    auctionId,
    userId,
    userName,
    price,
    timestamp: new Date()
  };

  auction.currentPrice = price;
  auction.bidCount++;

  const records = bidRecords.get(auctionId) || [];
  records.push(bid);
  bidRecords.set(auctionId, records);

  if (!userParticipations.has(userId)) {
    userParticipations.set(userId, []);
  }
  const userAuctions = userParticipations.get(userId)!;
  if (!userAuctions.includes(auctionId)) {
    userAuctions.push(auctionId);
  }

  if (price >= auction.maxPrice) {
    auction.status = 'ended';
    auction.winnerId = userId;
    auction.winnerName = userName;
    bid.isWinningBid = true;
    return { success: true, message: '恭喜！您已达到封顶价格，竞拍成功！', bid };
  }

  return { success: true, message: '出价成功！', bid };
}

export function getBidRecords(auctionId: string): BidRecord[] {
  const records = bidRecords.get(auctionId) || [];
  return [...records].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export function getUserParticipations(userId: string): { auction: AuctionItem; bids: BidRecord[] }[] {
  const auctionIds = userParticipations.get(userId) || [];
  const result: { auction: AuctionItem; bids: BidRecord[] }[] = [];

  auctionIds.forEach(auctionId => {
    const auction = auctions.get(auctionId);
    if (auction) {
      const bids = getBidRecords(auctionId).filter(bid => bid.userId === userId);
      result.push({
        auction: updateAuctionStatus({ ...auction }),
        bids
      });
    }
  });

  return result.sort((a, b) => {
    const aTime = a.bids.length > 0 ? new Date(a.bids[0].timestamp).getTime() : 0;
    const bTime = b.bids.length > 0 ? new Date(b.bids[0].timestamp).getTime() : 0;
    return bTime - aTime;
  });
}

export function finalizeEndedAuctions() {
  auctions.forEach(auction => {
    updateAuctionStatus(auction);
    if (auction.status === 'ended' && !auction.winnerId) {
      const records = bidRecords.get(auction.id) || [];
      if (records.length > 0) {
        const highestBid = records.reduce((prev, current) => 
          prev.price > current.price ? prev : current
        );
        auction.winnerId = highestBid.userId;
        auction.winnerName = highestBid.userName;
        highestBid.isWinningBid = true;
      }
    }
  });
}

if (!isInitialized) {
  isInitialized = true;
  initializeSampleData();
  
  let intervalId: ReturnType<typeof setInterval> | null = null;
  
  if (process.env.NODE_ENV !== 'test') {
    intervalId = setInterval(finalizeEndedAuctions, 1000);
  }
}
