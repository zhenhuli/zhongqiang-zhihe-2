import { getUserParticipations } from '../../utils/auctionStore';

export default defineEventHandler((event) => {
  try {
    const query = getQuery(event);
    const userId = query.userId as string;
    
    if (!userId) {
      return {
        success: false,
        error: '缺少用户ID'
      };
    }

    const participations = getUserParticipations(userId);
    
    return {
      success: true,
      data: participations
    };
  } catch (error) {
    return {
      success: false,
      error: '获取用户参与记录失败'
    };
  }
});
