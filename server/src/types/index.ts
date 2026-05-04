// 用户类型
export interface User {
  id: number;
  email: string;
  password: string;
  created_at: Date;
  updated_at: Date;
}

// JWT 载荷类型
export interface JwtPayload {
  userId: number;
  email: string;
}

// 问卷类型
export interface Survey {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
  fill_code: string;
  result_code: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

// 问题类型
export interface Question {
  id: number;
  survey_id: number;
  question_text: string;
  question_type: 'single' | 'multiple' | 'text';
  is_required: boolean;
  order: number;
  created_at: Date;
  updated_at: Date;
}

// 选项类型
export interface Option {
  id: number;
  question_id: number;
  option_text: string;
  order: number;
  created_at: Date;
  updated_at: Date;
}

// 回答记录类型
export interface Response {
  id: number;
  survey_id: number;
  respondent_ip: string | null;
  respondent_user_agent: string | null;
  created_at: Date;
}

// 回答详情类型
export interface Answer {
  id: number;
  response_id: number;
  question_id: number;
  answer_text: string | null;
  option_id: number | null;
  created_at: Date;
}

// API 响应类型
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

// 创建问卷请求类型
export interface CreateQuestionRequest {
  id: number;
  type: 'single' | 'multiple' | 'text';
  title: string;
  options: string[];
  required: boolean;
}

export interface CreateSurveyRequest {
  title: string;
  description?: string;
  questions: CreateQuestionRequest[];
}

// 创建问卷响应类型
export interface CreateSurveyResponse {
  surveyId: number;
  fillCode: string;
  resultCode: string;
  fillLink: string;
  resultLink: string;
}

// 问卷详情响应类型（用于填写）
export interface SurveyDetailResponse {
  title: string;
  description?: string;
  questions: Array<{
    id: number;
    title: string;
    type: 'single' | 'multiple' | 'text';
    options: string[];
    required: boolean;
  }>;
}

// 提交问卷请求类型
export interface SubmitSurveyRequest {
  answers: Record<number, any>;
}

// 选项统计类型
export interface OptionStats {
  text: string;
  count: number;
  percentage: number;
}

// 问题统计类型
export interface QuestionStats {
  questionId: number;
  type: 'single' | 'multiple' | 'text';
  title: string;
  options?: OptionStats[];
  textAnswers?: string[];
}

// 问卷统计结果类型
export interface SurveyStatsResponse {
  title: string;
  description?: string;
  totalResponses: number;
  questionStats: QuestionStats[];
}
