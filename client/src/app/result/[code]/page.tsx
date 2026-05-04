'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { surveyApi } from '@/lib/api';

interface Question {
  id: number;
  type: 'single' | 'multiple' | 'text';
  title: string;
  options: string[];
  required: boolean;
}

interface QuestionStats {
  questionId: number;
  type: 'single' | 'multiple' | 'text';
  title: string;
  options?: Array<{
    text: string;
    count: number;
    percentage: number;
  }>;
  textAnswers?: string[];
}

interface SurveyStats {
  title: string;
  description?: string;
  totalResponses: number;
  questionStats: QuestionStats[];
}

export default function SurveyResultPage() {
  const params = useParams();
  const [stats, setStats] = useState<SurveyStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const code = params.code as string;
        const result = await surveyApi.getResults(code);

        if (result.data) {
          setStats(result.data);
        }
      } catch (err) {
        // 检查是否是 404 错误
        const errorMessage = err instanceof Error ? err.message : '';
        if (errorMessage.includes('不存在') || errorMessage.includes('404')) {
          setNotFound(true);
        } else {
          setError(errorMessage || '获取统计数据失败，请刷新页面重试');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [params.code]);

  if (notFound) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">统计数据不存在</h2>
          <p className="text-gray-600 mb-6">您访问的结果链接无效或问卷不存在</p>
          <Link 
            href="/" 
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 transition-colors"
          >
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
          <p className="text-gray-600">加载统计数据中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-red-600 mb-6">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">加载失败</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 transition-colors"
          >
            重新加载
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-gray-900">
            在线问卷工具
          </Link>
          <div className="flex space-x-4">
            <Link href="/create" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
              创建新问卷
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {stats && (
          <div className="space-y-8">
            {/* 问卷标题区 */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{stats.title}</h1>
                  {stats.description && (
                    <p className="text-gray-600">{stats.description}</p>
                  )}
                </div>
                <div className="mt-4 md:mt-0 text-center md:text-right">
                  <div className="text-4xl font-bold text-primary-600">{stats.totalResponses}</div>
                  <div className="text-sm text-gray-500">总回答数</div>
                </div>
              </div>
            </div>

            {/* 统计图表 */}
            <div className="grid grid-cols-1 gap-8">
              {stats.questionStats.map((question, index) => (
                <div key={question.questionId} className="bg-white rounded-xl shadow-lg p-8">
                  <div className="mb-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      <span className="text-primary-600 mr-2">{index + 1}.</span>
                      {question.title}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {question.type === 'single' && '单选题'}
                      {question.type === 'multiple' && '多选题'}
                      {question.type === 'text' && '填空题'}
                    </p>
                  </div>

                  {/* 选择题统计 */}
                  {(question.type === 'single' || question.type === 'multiple') && question.options && (
                    <div className="space-y-4">
                      {question.options.map((option, optIndex) => (
                        <div key={optIndex}>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-medium text-gray-700">{option.text}</span>
                            <span className="text-sm text-gray-500">
                              {option.count} 票 ({option.percentage.toFixed(1)}%)
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-3">
                            <div
                              className="bg-primary-600 h-3 rounded-full transition-all duration-500"
                              style={{ width: `${option.percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 填空题答案列表 */}
                  {question.type === 'text' && question.textAnswers && (
                    <div>
                      {question.textAnswers.length === 0 ? (
                        <p className="text-gray-500 text-center py-4">暂无回答</p>
                      ) : (
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                          {question.textAnswers.map((answer, ansIndex) => (
                            <div
                              key={ansIndex}
                              className="bg-gray-50 border border-gray-200 rounded-lg p-4"
                            >
                              <div className="flex items-start">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-sm font-medium">
                                  {ansIndex + 1}
                                </div>
                                <div className="ml-3">
                                  <p className="text-gray-700 whitespace-pre-wrap">{answer}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* 无回答提示 */}
            {stats.totalResponses === 0 && (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 text-gray-400 mb-6">
                  <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">暂无回答</h3>
                <p className="text-gray-600 mb-6">此问卷还没有任何人填写，分享问卷链接给更多人吧！</p>
                <Link 
                  href="/" 
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 transition-colors"
                >
                  返回首页
                </Link>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="mt-16">
        <div className="max-w-6xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-center text-gray-500 text-sm">
            © 2024 在线问卷工具. 简单易用的问卷创建平台.
          </p>
        </div>
      </footer>
    </div>
  );
}
