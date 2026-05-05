import { getAuctionById, getBidRecords, finalizeEndedAuctions } from '../../../utils/auctionStore';

export default defineEventHandler((event) => {
  try {
    const id = getRouterParam(event, 'id');
    
    if (!id) {
      return {
        success: false,
        error: '缺少竞拍商品ID'
      };
    }

    finalizeEndedAuctions();

    const auction = getAuctionById(id);
    
    if (!auction) {
      return {
        success: false,
        error: '竞拍商品不存在'
      };
    }

    const bids = getBidRecords(id);
    
    let winnerBid: any;
    if (auction.status === 'ended' && auction.winnerId) {
      winnerBid = bids.find((bid: any) => bid.userId === auction.winnerId && bid.isWinningBid);
      if (!winnerBid && bids.length > 0) {
        winnerBid = bids.reduce((prev: any, current: any) => 
          prev.price > current.price ? prev : current
        );
      }
    }

    return {
      success: true,
      data: {
        auction,
        bids,
        winnerBid
      }
    };
  } catch (error) {
    return {
      success: false,
      error: '获取竞拍结果失败'
    };
  }
});
