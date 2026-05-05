import { getQuestionById, categories } from '~/server/data/questions';
import { isQuestionAnswered, isQuestionCorrect, getQuestionRecord } from '~/server/data/user';
import { getOrCreateUserId } from '~/server/utils/session';

export default defineEventHandler((event) => {
  const userId = getOrCreateUserId(event);
  const id = parseInt(event.context.params?.id || '0');
  
  const question = getQuestionById(id);
  
  if (!question) {
    return {
      success: false,
      message: '题目不存在'
    };
  }
  
  const record = getQuestionRecord(userId, id);
  
  return {
    success: true,
    data: {
      ...question,
      isAnswered: isQuestionAnswered(userId, id),
      isCorrect: isQuestionCorrect(userId, id),
      categoryName: categories.find(c => c.id === question.categoryId)?.name || question.category,
      lastRecord: record
    }
  };
});
