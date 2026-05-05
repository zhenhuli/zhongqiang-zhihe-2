import { categories, questions } from '~/server/data/questions';
import { getAnswerRecords } from '~/server/data/user';
import { getOrCreateUserId } from '~/server/utils/session';

export default defineEventHandler((event) => {
  const userId = getOrCreateUserId(event);
  const answerRecords = getAnswerRecords(userId);
  const answeredQuestionIds = new Set(answerRecords.map(r => r.questionId));
  
  const categoriesWithStats = categories.map(category => {
    const categoryQuestions = questions.filter(q => q.categoryId === category.id);
    const categoryAnswered = categoryQuestions.filter(q => answeredQuestionIds.has(q.id));
    
    return {
      ...category,
      totalQuestions: categoryQuestions.length,
      answeredQuestions: categoryAnswered.length
    };
  });
  
  return {
    success: true,
    data: categoriesWithStats
  };
});
