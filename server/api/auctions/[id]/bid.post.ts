import { submitBid } from '../../../utils/auctionStore';

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id');
    
    if (!id) {
      return {
        success: false,
        error: '缺少竞拍商品ID'
      };
    }

    const body = await readBody(event);
    const { userId, userName, price } = body;

    if (!userId || !userName || price === undefined) {
      return {
        success: false,
        error: '缺少必要参数'
      };
    }

    const parsedPrice = parseFloat(price);
    
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      return {
        success: false,
        error: '价格必须是有效的正数'
      };
    }

    const result = submitBid(id, userId, userName, parsedPrice);

    if (!result.success) {
      return {
        success: false,
        error: result.message
      };
    }

    return {
      success: true,
      data: result.bid || null,
      message: result.message
    };
  } catch (error) {
    return {
      success: false,
      error: '提交出价失败'
    };
  }
});
