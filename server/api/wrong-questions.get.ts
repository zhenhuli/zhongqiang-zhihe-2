import { questions, categories, getQuestionById } from '~/server/data/questions';
import { getWrongQuestions, isQuestionCorrect } from '~/server/data/user';
import { getOrCreateUserId } from '~/server/utils/session';

export default defineEventHandler((event) => {
  const userId = getOrCreateUserId(event);
  const query = getQuery(event);
  const page = parseInt(query.page as string) || 1;
  const pageSize = parseInt(query.pageSize as string) || 10;
  
  const wrongQuestions = getWrongQuestions(userId);
  const wrongQuestionIds = wrongQuestions.map(w => w.questionId);
  
  let filteredQuestions = questions.filter(q => wrongQuestionIds.includes(q.id));
  
  const total = filteredQuestions.length;
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedQuestions = filteredQuestions.slice(startIndex, endIndex);
  
  const questionsWithDetails = paginatedQuestions.map(q => {
    const wrongInfo = wrongQuestions.find(w => w.questionId === q.id);
    return {
      ...q,
      wrongCount: wrongInfo?.wrongCount || 0,
      lastWrongAt: wrongInfo?.lastWrongAt,
      isCorrect: isQuestionCorrect(userId, q.id),
      categoryName: categories.find(c => c.id === q.categoryId)?.name || q.category
    };
  });
  
  return {
    success: true,
    data: {
      questions: questionsWithDetails,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    }
  };
});
