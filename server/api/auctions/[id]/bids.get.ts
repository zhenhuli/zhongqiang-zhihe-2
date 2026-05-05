import { getBidRecords } from '../../../utils/auctionStore';

export default defineEventHandler((event) => {
  try {
    const id = getRouterParam(event, 'id');
    
    if (!id) {
      return {
        success: false,
        error: '缺少竞拍商品ID'
      };
    }

    const bids = getBidRecords(id);
    
    return {
      success: true,
      data: bids
    };
  } catch (error) {
    return {
      success: false,
      error: '获取出价记录失败'
    };
  }
});
