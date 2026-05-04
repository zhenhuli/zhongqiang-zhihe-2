"use client";

import { HourlyWeather, getWeatherCodeInfo, formatTime } from "@/lib/weatherTypes";

interface HourlyPrecipitationProps {
  hourly: HourlyWeather;
}

const HourlyPrecipitationCard = ({ hourly }: HourlyPrecipitationProps) => {
  const getTodayHourlyData = () => {
    const now = new Date();
    const today = now.getDate();
    const currentHour = now.getHours();

    const data = [];
    for (let i = 0; i < hourly.time.length; i++) {
      const time = new Date(hourly.time[i]);
      if (time.getDate() === today && time.getHours() >= currentHour) {
        data.push({
          time: hourly.time[i],
          temperature: hourly.temperature_2m[i],
          precipitationProbability: hourly.precipitation_probability?.[i] || 0,
          precipitation: hourly.precipitation?.[i] || 0,
          rain: hourly.rain?.[i] || 0,
          weatherCode: hourly.weather_code[i],
          cloudCover: hourly.cloud_cover[i],
        });
      }
      if (data.length >= 12) break;
    }
    return data;
  };

  const hourlyData = getTodayHourlyData();

  const getPrecipitationColor = (probability: number): string => {
    if (probability === 0) return "bg-gray-300";
    if (probability < 30) return "bg-blue-200";
    if (probability < 60) return "bg-blue-400";
    if (probability < 80) return "bg-blue-600";
    return "bg-blue-800";
  };

  const getPrecipitationHeight = (probability: number): string => {
    const height = Math.max(4, Math.min(100, probability));
    return `${height}%`;
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center space-x-2">
        <span>🌧️</span>
        <span>今日时段降水</span>
      </h2>

      {hourlyData.length === 0 ? (
        <p className="text-gray-500 text-center py-8">暂无降水数据</p>
      ) : (
        <div className="overflow-x-auto">
          <div className="flex space-x-4 min-w-max">
            {hourlyData.map((item, index) => {
              const weatherInfo = getWeatherCodeInfo(item.weatherCode);
              const isFirst = index === 0;

              return (
                <div
                  key={index}
                  className={`flex flex-col items-center min-w-16 p-3 rounded-xl transition-all duration-200 hover:bg-gray-50 ${
                    isFirst ? "bg-blue-50 ring-2 ring-blue-300" : ""
                  }`}
                >
                  <div
                    className={`text-sm font-medium ${
                      isFirst ? "text-blue-600" : "text-gray-600"
                    }`}
                  >
                    {isFirst ? "现在" : formatTime(item.time)}
                  </div>

                  <div className="text-3xl my-2">{weatherInfo.icon}</div>

                  <div className="text-lg font-semibold text-gray-800">
                    {Math.round(item.temperature)}°
                  </div>

                  <div className="h-24 w-full flex items-end justify-center mt-2">
                    <div
                      className={`w-6 rounded-t-lg transition-all duration-300 ${getPrecipitationColor(
                        item.precipitationProbability
                      )}`}
                      style={{ height: getPrecipitationHeight(item.precipitationProbability) }}
                    />
                  </div>

                  <div className="text-xs text-gray-500 mt-1">
                    {item.precipitationProbability}%
                  </div>

                  {item.precipitation > 0 && (
                    <div className="text-xs text-blue-500 font-medium">
                      {item.precipitation.toFixed(1)}mm
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex items-center justify-center space-x-4 mt-6 pt-4 border-t border-gray-100">
        <div className="flex items-center space-x-2 text-xs text-gray-500">
          <div className="w-3 h-3 rounded bg-gray-300" />
          <span>无降水</span>
        </div>
        <div className="flex items-center space-x-2 text-xs text-gray-500">
          <div className="w-3 h-3 rounded bg-blue-200" />
          <span>低概率</span>
        </div>
        <div className="flex items-center space-x-2 text-xs text-gray-500">
          <div className="w-3 h-3 rounded bg-blue-400" />
          <span>中概率</span>
        </div>
        <div className="flex items-center space-x-2 text-xs text-gray-500">
          <div className="w-3 h-3 rounded bg-blue-600" />
          <span>高概率</span>
        </div>
      </div>
    </div>
  );
};

export default HourlyPrecipitationCard;
