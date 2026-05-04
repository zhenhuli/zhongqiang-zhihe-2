"use client";

import { useEffect } from "react";
import { useWeather } from "@/components/WeatherProvider";
import WeatherMap from "@/components/WeatherMap";

const ErrorMessage = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] p-8">
    <div className="bg-red-50 border border-red-200 rounded-2xl p-8 max-w-md w-full text-center">
      <div className="text-5xl mb-4">😢</div>
      <h2 className="text-xl font-bold text-red-600 mb-2">加载地图失败</h2>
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

const MapPage = () => {
  const { error, refreshWeather } = useWeather();

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);

    return () => {
      document.head.removeChild(link);
    };
  }, []);

  if (error) {
    return <ErrorMessage message={error} onRetry={refreshWeather} />;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <div className="flex items-center space-x-2 mb-2">
          <span className="text-2xl">🗺️</span>
          <h1 className="text-2xl font-bold text-gray-800">云雨轨迹地图</h1>
        </div>
        <p className="text-gray-500 text-sm ml-8">
          实时天气图层展示，支持降水、降雨、降雪、云量、温度、风速等多种图层
        </p>
      </div>

      <WeatherMap />

      <div className="mt-6 bg-white rounded-2xl p-6 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div>
            <h3 className="font-semibold text-gray-800 mb-1">使用说明</h3>
            <ul className="text-sm text-gray-500 space-y-1">
              <li>• 点击不同图层按钮切换天气类型</li>
              <li>• 拖动滑块调整天气图层透明度</li>
              <li>• 地图上可滚动缩放、拖拽查看不同区域</li>
              <li>• 红色标记点为您当前位置</li>
            </ul>
          </div>
          <div className="text-sm text-gray-500">
            数据来源: Open-Meteo · OpenStreetMap
            <br />
            最后更新: {new Date().toLocaleString("zh-CN")}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapPage;
