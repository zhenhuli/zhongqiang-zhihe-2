import { getAuctionById } from '../../utils/auctionStore';

export default defineEventHandler((event) => {
  try {
    const id = getRouterParam(event, 'id');
    
    if (!id) {
      return {
        success: false,
        error: '缺少竞拍商品ID'
      };
    }

    const auction = getAuctionById(id);
    
    if (!auction) {
      return {
        success: false,
        error: '竞拍商品不存在'
      };
    }

    return {
      success: true,
      data: auction
    };
  } catch (error) {
    return {
      success: false,
      error: '获取竞拍商品详情失败'
    };
  }
});
