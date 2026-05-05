export interface AnswerRecord {
  id: number;
  questionId: number;
  isCorrect: boolean;
  userAnswer: number[];
  answeredAt: number;
}

export interface WrongQuestion {
  questionId: number;
  wrongCount: number;
  lastWrongAt: number;
  isRemoved: boolean;
}

export interface UserProgress {
  totalQuestions: number;
  answeredQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  categoryProgress: Record<number, {
    total: number;
    answered: number;
    correct: number;
  }>;
  difficultyProgress: Record<string, {
    total: number;
    answered: number;
    correct: number;
  }>;
}

export interface UserData {
  answerRecords: AnswerRecord[];
  wrongQuestions: WrongQuestion[];
}

const usersStore: Record<string, UserData> = {};

export const USER_COOKIE_NAME = 'practice_user_id';

export const generateUserId = (): string => {
  return `user_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
};

export const getUserData = (userId: string): UserData => {
  if (!usersStore[userId]) {
    usersStore[userId] = {
      answerRecords: [],
      wrongQuestions: []
    };
  }
  return usersStore[userId];
};

export const addAnswerRecord = (userId: string, record: Omit<AnswerRecord, 'id'>): AnswerRecord => {
  const userData = getUserData(userId);
  const newRecord: AnswerRecord = {
    ...record,
    id: Date.now()
  };
  userData.answerRecords.push(newRecord);
  
  if (!record.isCorrect) {
    addWrongQuestion(userId, record.questionId);
  }
  
  return newRecord;
};

export const addWrongQuestion = (userId: string, questionId: number): WrongQuestion => {
  const userData = getUserData(userId);
  const existing = userData.wrongQuestions.find(w => w.questionId === questionId);
  
  if (existing) {
    existing.wrongCount += 1;
    existing.lastWrongAt = Date.now();
    existing.isRemoved = false;
    return existing;
  }
  
  const newWrongQuestion: WrongQuestion = {
    questionId,
    wrongCount: 1,
    lastWrongAt: Date.now(),
    isRemoved: false
  };
  
  userData.wrongQuestions.push(newWrongQuestion);
  return newWrongQuestion;
};

export const removeWrongQuestion = (userId: string, questionId: number): boolean => {
  const userData = getUserData(userId);
  const existing = userData.wrongQuestions.find(w => w.questionId === questionId);
  if (existing) {
    existing.isRemoved = true;
    return true;
  }
  return false;
};

export const getWrongQuestions = (userId: string): WrongQuestion[] => {
  const userData = getUserData(userId);
  return userData.wrongQuestions.filter(w => !w.isRemoved);
};

export const getAnswerRecords = (userId: string): AnswerRecord[] => {
  const userData = getUserData(userId);
  return [...userData.answerRecords];
};

export const getQuestionRecord = (userId: string, questionId: number): AnswerRecord | undefined => {
  const userData = getUserData(userId);
  return userData.answerRecords
    .filter(r => r.questionId === questionId)
    .sort((a, b) => b.answeredAt - a.answeredAt)[0];
};

export const isQuestionAnswered = (userId: string, questionId: number): boolean => {
  const userData = getUserData(userId);
  return userData.answerRecords.some(r => r.questionId === questionId);
};

export const isQuestionCorrect = (userId: string, questionId: number): boolean => {
  const record = getQuestionRecord(userId, questionId);
  return record?.isCorrect || false;
};
