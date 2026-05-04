"use client";

import { useWeather } from "@/components/WeatherProvider";
import DailyForecastCard from "@/components/DailyForecastCard";

const LoadingSpinner = () => (
  <div className="flex flex-col items-center justify-center min-h-[60vh]">
    <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mb-4" />
    <p className="text-gray-500 text-lg">正在获取天气数据...</p>
    <p className="text-gray-400 text-sm mt-2">请允许浏览器访问您的位置信息</p>
  </div>
);

const ErrorMessage = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] p-8">
    <div className="bg-red-50 border border-red-200 rounded-2xl p-8 max-w-md w-full text-center">
      <div className="text-5xl mb-4">😢</div>
      <h2 className="text-xl font-bold text-red-600 mb-2">获取天气数据失败</h2>
      <p className="text-red-500 mb-6">{message}</p>
      <button
        onClick={onRetry}
        className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg transition-colors duration-200"
      >
        重试
      </button>
    </div>
  </div>
);

const ForecastPage = () => {
  const { weatherData, location, loading, error, refreshWeather } = useWeather();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={refreshWeather} />;
  }

  if (!weatherData) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center space-x-2 mb-6">
        <span className="text-2xl">📅</span>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">十五日天气预报</h1>
          <p className="text-gray-500 text-sm">{location}</p>
        </div>
      </div>

      <DailyForecastCard daily={weatherData.daily} />

      <div className="mt-6 bg-white rounded-2xl p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">
            数据来源: Open-Meteo · 最后更新: {new Date().toLocaleString("zh-CN")}
          </div>
          <button
            onClick={refreshWeather}
            className="flex items-center space-x-2 text-blue-500 hover:text-blue-600 transition-colors"
          >
            <span className="text-lg">🔄</span>
            <span>刷新数据</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForecastPage;
