import { questions, categories } from '~/server/data/questions';
import { getAnswerRecords, getWrongQuestions } from '~/server/data/user';
import { getOrCreateUserId } from '~/server/utils/session';

export default defineEventHandler((event) => {
  const userId = getOrCreateUserId(event);
  const totalQuestions = questions.length;
  const answerRecords = getAnswerRecords(userId);
  const wrongQuestions = getWrongQuestions(userId);
  
  const answeredQuestionIds = new Set(answerRecords.map(r => r.questionId));
  const answeredQuestions = answeredQuestionIds.size;
  
  const correctAnswers = answerRecords.filter(r => r.isCorrect).length;
  const wrongAnswers = answerRecords.length - correctAnswers;
  
  const categoryProgress: Record<number, {
    total: number;
    answered: number;
    correct: number;
  }> = {};
  
  categories.forEach(category => {
    const categoryQuestions = questions.filter(q => q.categoryId === category.id);
    const categoryAnswered = categoryQuestions.filter(q => answeredQuestionIds.has(q.id));
    
    const categoryRecords = answerRecords.filter(r => 
      categoryQuestions.some(q => q.id === r.questionId)
    );
    
    categoryProgress[category.id] = {
      total: categoryQuestions.length,
      answered: categoryAnswered.length,
      correct: categoryRecords.filter(r => r.isCorrect).length
    };
  });
  
  const difficultyProgress: Record<string, {
    total: number;
    answered: number;
    correct: number;
  }> = {};
  
  ['easy', 'medium', 'hard'].forEach(difficulty => {
    const difficultyQuestions = questions.filter(q => q.difficulty === difficulty);
    const difficultyAnswered = difficultyQuestions.filter(q => answeredQuestionIds.has(q.id));
    
    const difficultyRecords = answerRecords.filter(r => 
      difficultyQuestions.some(q => q.id === r.questionId)
    );
    
    difficultyProgress[difficulty] = {
      total: difficultyQuestions.length,
      answered: difficultyAnswered.length,
      correct: difficultyRecords.filter(r => r.isCorrect).length
    };
  });
  
  const accuracy = answeredQuestions > 0 
    ? Math.round((correctAnswers / answeredQuestions) * 100) 
    : 0;
  
  return {
    success: true,
    data: {
      totalQuestions,
      answeredQuestions,
      correctAnswers,
      wrongAnswers,
      wrongQuestionsCount: wrongQuestions.length,
      accuracy,
      categoryProgress,
      difficultyProgress,
      categories: categories.map(c => ({
        ...c,
        ...categoryProgress[c.id]
      }))
    }
  };
});
