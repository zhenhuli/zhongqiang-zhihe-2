import { getQuestionById } from '~/server/data/questions';
import { addAnswerRecord, getQuestionRecord, isQuestionAnswered } from '~/server/data/user';
import { getOrCreateUserId } from '~/server/utils/session';

export default defineEventHandler(async (event) => {
  const userId = getOrCreateUserId(event);
  const body = await readBody(event);
  const { questionId, userAnswer } = body;
  
  if (!questionId || !Array.isArray(userAnswer)) {
    return {
      success: false,
      message: '参数错误'
    };
  }
  
  const question = getQuestionById(questionId);
  
  if (!question) {
    return {
      success: false,
      message: '题目不存在'
    };
  }
  
  const sortedUserAnswer = [...userAnswer].sort();
  const sortedCorrectAnswer = [...question.answer].sort();
  
  const isCorrect = JSON.stringify(sortedUserAnswer) === JSON.stringify(sortedCorrectAnswer);
  
  const record = addAnswerRecord(userId, {
    questionId,
    isCorrect,
    userAnswer,
    answeredAt: Date.now()
  });
  
  return {
    success: true,
    data: {
      isCorrect,
      correctAnswer: question.answer,
      explanation: question.explanation,
      record
    }
  };
});
