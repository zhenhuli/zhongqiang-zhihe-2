import { removeWrongQuestion } from '~/server/data/user';
import { getOrCreateUserId } from '~/server/utils/session';

export default defineEventHandler((event) => {
  const userId = getOrCreateUserId(event);
  const id = parseInt(event.context.params?.id || '0');
  
  const result = removeWrongQuestion(userId, id);
  
  if (!result) {
    return {
      success: false,
      message: '错题不存在'
    };
  }
  
  return {
    success: true,
    message: '已从错题本移除'
  };
});
