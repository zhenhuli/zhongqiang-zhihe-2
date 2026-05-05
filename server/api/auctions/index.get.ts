import { getAllAuctions } from '../../utils/auctionStore';

export default defineEventHandler((event) => {
  try {
    const auctions = getAllAuctions();
    return {
      success: true,
      data: auctions
    };
  } catch (error) {
    return {
      success: false,
      error: '获取竞拍列表失败'
    };
  }
});
