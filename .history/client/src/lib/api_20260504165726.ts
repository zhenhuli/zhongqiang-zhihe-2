const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
  body?: any;
  requiresAuth?: boolean;
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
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
  register: (email: string, password: string) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: { email, password },
    }),

  // 登录
  login: (email: string, password: string) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    }),

  // 获取当前用户信息
  getCurrentUser: () =>
    apiRequest('/auth/me', {
      requiresAuth: true,
    }),
};

// 问卷相关 API
export const surveyApi = {
  // 创建问卷
  create: (data: { title: string; description?: string; questions: any[] }) =>
    apiRequest('/surveys', {
      method: 'POST',
      body: data,
      requiresAuth: true,
    }),

  // 获取问卷详情（用于填写）
  getByFillCode: (code: string) =>
    apiRequest(`/surveys/${code}`, {
      method: 'GET',
    }),

  // 提交问卷
  submit: (code: string, answers: Record<number, any>) =>
    apiRequest(`/surveys/${code}/submit`, {
      method: 'POST',
      body: { answers },
    }),

  // 获取问卷统计结果
  getResults: (code: string) =>
    apiRequest(`/surveys/results/${code}`, {
      method: 'GET',
    }),
};

export default apiRequest;
