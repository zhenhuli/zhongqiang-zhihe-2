import { questions, categories, getQuestionById } from '~/server/data/questions';
import { isQuestionAnswered, isQuestionCorrect, getQuestionRecord, getWrongQuestions } from '~/server/data/user';
import { getOrCreateUserId } from '~/server/utils/session';

export default defineEventHandler((event) => {
  const userId = getOrCreateUserId(event);
  const query = getQuery(event);
  const page = parseInt(query.page as string) || 1;
  const pageSize = parseInt(query.pageSize as string) || 10;
  const categoryId = query.categoryId ? parseInt(query.categoryId as string) : null;
  const difficulty = query.difficulty as string || null;
  const isWrong = query.isWrong === 'true';
  const isUnanswered = query.isUnanswered === 'true';
  const isRandom = query.isRandom === 'true';
  
  let filteredQuestions = [...questions];
  
  if (categoryId !== null) {
    filteredQuestions = filteredQuestions.filter(q => q.categoryId === categoryId);
  }
  
  if (difficulty) {
    filteredQuestions = filteredQuestions.filter(q => q.difficulty === difficulty);
  }
  
  if (isWrong) {
    const wrongQuestions = getWrongQuestions(userId);
    const wrongQuestionIds = wrongQuestions.map(w => w.questionId);
    filteredQuestions = filteredQuestions.filter(q => wrongQuestionIds.includes(q.id));
  }
  
  if (isUnanswered) {
    filteredQuestions = filteredQuestions.filter(q => !isQuestionAnswered(userId, q.id));
  }
  
  if (isRandom) {
    filteredQuestions = filteredQuestions.sort(() => Math.random() - 0.5);
  }
  
  const total = filteredQuestions.length;
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedQuestions = filteredQuestions.slice(startIndex, endIndex);
  
  const questionsWithStatus = paginatedQuestions.map(q => ({
    ...q,
    isAnswered: isQuestionAnswered(userId, q.id),
    isCorrect: isQuestionCorrect(userId, q.id),
    categoryName: categories.find(c => c.id === q.categoryId)?.name || q.category
  }));
  
  return {
    success: true,
    data: {
      questions: questionsWithStatus,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    }
  };
});
