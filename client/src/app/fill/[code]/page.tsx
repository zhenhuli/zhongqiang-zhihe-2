'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { surveyApi } from '@/lib/api';

interface Question {
  id: number;
  type: 'single' | 'multiple' | 'text';
  title: string;
  options: string[];
  required: boolean;
}

interface Survey {
  title: string;
  description?: string;
  questions: Question[];
}

export default function FillSurveyPage() {
  const params = useParams();
  const router = useRouter();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchSurvey = async () => {
      try {
        const code = params.code as string;
        const result = await surveyApi.getByFillCode(code);

        if (result.data) {
          setSurvey(result.data);
          
          // 初始化答案对象
          const initialAnswers: Record<number, any> = {};
          result.data.questions.forEach((q: Question) => {
            if (q.type === 'multiple') {
              initialAnswers[q.id] = [];
            } else {
              initialAnswers[q.id] = '';
            }
          });
          setAnswers(initialAnswers);
        }
      } catch (err) {
        // 检查是否是 404 错误
        const errorMessage = err instanceof Error ? err.message : '';
        if (errorMessage.includes('不存在') || errorMessage.includes('404')) {
          setNotFound(true);
        } else {
          setError(errorMessage || '获取问卷失败，请刷新页面重试');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchSurvey();
  }, [params.code]);

  const handleSingleAnswer = (questionId: number, option: string) => {
    setAnswers({ ...answers, [questionId]: option });
  };

  const handleMultipleAnswer = (questionId: number, option: string) => {
    const currentAnswers = answers[questionId] || [];
    let newAnswers: string[];
    
    if (currentAnswers.includes(option)) {
      newAnswers = currentAnswers.filter((a: string) => a !== option);
    } else {
      newAnswers = [...currentAnswers, option];
    }
    
    setAnswers({ ...answers, [questionId]: newAnswers });
  };

  const handleTextAnswer = (questionId: number, value: string) => {
    setAnswers({ ...answers, [questionId]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      // 验证必填问题
      if (survey) {
        for (const question of survey.questions) {
          if (question.required) {
            const answer = answers[question.id];
            if (question.type === 'multiple') {
              if (!answer || answer.length === 0) {
                setError(`请完成必填问题：${question.title}`);
                setIsSubmitting(false);
                return;
              }
            } else {
              if (!answer || answer.trim() === '') {
                setError(`请完成必填问题：${question.title}`);
                setIsSubmitting(false);
                return;
              }
            }
          }
        }
      }

      const code = params.code as string;
      await surveyApi.submit(code, answers);

      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : '提交失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (notFound) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">问卷不存在</h2>
          <p className="text-gray-600 mb-6">您访问的问卷链接无效或已被删除</p>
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
          <p className="text-gray-600">加载问卷中...</p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-6">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">提交成功！</h2>
          <p className="text-gray-600 mb-6">感谢您填写此问卷，您的回答已成功提交。</p>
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-2xl font-bold text-gray-900">
            在线问卷工具
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {survey && (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {/* 问卷标题区 */}
            <div className="bg-primary-600 text-white p-8">
              <h1 className="text-3xl font-bold mb-2">{survey.title}</h1>
              {survey.description && (
                <p className="text-primary-100">{survey.description}</p>
              )}
            </div>

            {/* 问卷内容 */}
            <form onSubmit={handleSubmit} className="p-8">
              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {error}
                </div>
              )}

              <div className="space-y-8">
                {survey.questions.map((question, index) => (
                  <div key={question.id} className="border-b border-gray-100 pb-8 last:border-b-0 last:pb-0">
                    <div className="mb-4">
                      <h3 className="text-lg font-medium text-gray-900">
                        <span className="text-primary-600 mr-2">{index + 1}.</span>
                        {question.title}
                        {question.required && <span className="text-red-500 ml-1">*</span>}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {question.type === 'single' && '单选题'}
                        {question.type === 'multiple' && '多选题（可多选）'}
                        {question.type === 'text' && '填空题'}
                      </p>
                    </div>

                    {/* 单选题 */}
                    {question.type === 'single' && (
                      <div className="space-y-3">
                        {question.options.map((option, optIndex) => (
                          <label
                            key={optIndex}
                            className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${
                              answers[question.id] === option
                                ? 'border-primary-500 bg-primary-50'
                                : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`question-${question.id}`}
                              value={option}
                              checked={answers[question.id] === option}
                              onChange={() => handleSingleAnswer(question.id, option)}
                              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                            />
                            <span className="ml-3 text-gray-700">{option}</span>
                          </label>
                        ))}
                      </div>
                    )}

                    {/* 多选题 */}
                    {question.type === 'multiple' && (
                      <div className="space-y-3">
                        {question.options.map((option, optIndex) => (
                          <label
                            key={optIndex}
                            className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${
                              (answers[question.id] || []).includes(option)
                                ? 'border-primary-500 bg-primary-50'
                                : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              value={option}
                              checked={(answers[question.id] || []).includes(option)}
                              onChange={() => handleMultipleAnswer(question.id, option)}
                              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                            />
                            <span className="ml-3 text-gray-700">{option}</span>
                          </label>
                        ))}
                      </div>
                    )}

                    {/* 填空题 */}
                    {question.type === 'text' && (
                      <div>
                        <textarea
                          value={answers[question.id] || ''}
                          onChange={(e) => handleTextAnswer(question.id, e.target.value)}
                          placeholder="请输入您的回答"
                          rows={4}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all resize-none"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* 提交按钮 */}
              <div className="mt-10 flex justify-center">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      提交中...
                    </span>
                  ) : (
                    '提交问卷'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      <footer className="mt-16">
        <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-center text-gray-500 text-sm">
            © 2024 在线问卷工具. 简单易用的问卷创建平台.
          </p>
        </div>
      </footer>
    </div>
  );
}
