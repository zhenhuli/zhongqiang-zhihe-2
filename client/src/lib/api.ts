const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// 通用 API 响应类型
interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

// 用户类型
interface User {
  id: number;
  email: string;
}

// 认证响应数据
interface AuthResponse {
  token: string;
  user: User;
}

// 问题类型
interface Question {
  id: number;
  type: 'single' | 'multiple' | 'text';
  title: string;
  options: string[];
  required: boolean;
}

// 问卷详情（用于填写）
interface SurveyDetail {
  title: string;
  description?: string;
  questions: Question[];
}

// 创建问卷响应
interface CreateSurveyResponse {
  surveyId: number;
  fillCode: string;
  resultCode: string;
  fillLink: string;
  resultLink: string;
}

// 选项统计
interface OptionStats {
  text: string;
  count: number;
  percentage: number;
}

// 问题统计
interface QuestionStats {
  questionId: number;
  type: 'single' | 'multiple' | 'text';
  title: string;
  options?: OptionStats[];
  textAnswers?: string[];
}

// 问卷统计结果
interface SurveyStats {
  title: string;
  description?: string;
  totalResponses: number;
  questionStats: QuestionStats[];
}

interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
  body?: any;
  requiresAuth?: boolean;
}

async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const { method = 'GET', headers = {}, body, requiresAuth = false } = options;

  const config: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  };

  // 添加认证令牌
  if (requiresAuth && typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    }
  }

  // 添加请求体
  if (body && method !== 'GET') {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    // 处理 401 未授权
    if (response.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
      throw new Error('未授权，请重新登录');
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || '请求失败');
    }

    return data;
  } catch (error) {
    console.error(`API 请求错误 [${method} ${endpoint}]:`, error);
    throw error;
  }
}

// 认证相关 API
export const authApi = {
  // 注册
  register: (email: string, password: string): Promise<ApiResponse<AuthResponse>> =>
    apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: { email, password },
    }),

  // 登录
  login: (email: string, password: string): Promise<ApiResponse<AuthResponse>> =>
    apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: { email, password },
    }),

  // 获取当前用户信息
  getCurrentUser: (): Promise<ApiResponse<User>> =>
    apiRequest<User>('/auth/me', {
      requiresAuth: true,
    }),
};

// 问卷相关 API
export const surveyApi = {
  // 创建问卷
  create: (data: { 
    title: string; 
    description?: string; 
    questions: Array<{
      id: number;
      type: 'single' | 'multiple' | 'text';
      title: string;
      options: string[];
      required: boolean;
    }> 
  }): Promise<ApiResponse<CreateSurveyResponse>> =>
    apiRequest<CreateSurveyResponse>('/surveys', {
      method: 'POST',
      body: data,
      requiresAuth: true,
    }),

  // 获取问卷详情（用于填写）
  getByFillCode: (code: string): Promise<ApiResponse<SurveyDetail>> =>
    apiRequest<SurveyDetail>(`/surveys/${code}`, {
      method: 'GET',
    }),

  // 提交问卷
  submit: (code: string, answers: Record<number, any>): Promise<ApiResponse<null>> =>
    apiRequest<null>(`/surveys/${code}/submit`, {
      method: 'POST',
      body: { answers },
    }),

  // 获取问卷统计结果
  getResults: (code: string): Promise<ApiResponse<SurveyStats>> =>
    apiRequest<SurveyStats>(`/surveys/results/${code}`, {
      method: 'GET',
    }),
};

// 导出类型
export type {
  User,
  AuthResponse,
  Question,
  SurveyDetail,
  CreateSurveyResponse,
  OptionStats,
  QuestionStats,
  SurveyStats,
  ApiResponse,
};

export default apiRequest;
