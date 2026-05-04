"use client";

import { DailyWeather, getWeatherCodeInfo, formatDate } from "@/lib/weatherTypes";

interface DailyForecastProps {
  daily: DailyWeather;
}

const DailyForecastCard = ({ daily }: DailyForecastProps) => {
  const getTemperatureRange = (min: number, max: number) => {
    return (
      <div className="flex items-center space-x-2">
        <span className="text-red-500 font-semibold">
          ↑{Math.round(max)}°
        </span>
        <span className="text-blue-500 font-semibold">
          ↓{Math.round(min)}°
        </span>
      </div>
    );
  };

  const getPrecipitationIndicator = (probability: number, sum: number) => {
    if (probability === 0 && sum === 0) return null;

    return (
      <div className="flex items-center space-x-1 text-xs text-blue-500">
        <span>💧</span>
        <span>{probability}%</span>
        {sum > 0 && <span>({sum.toFixed(1)}mm)</span>}
      </div>
    );
  };

  const getUvLevel = (uv: number) => {
    if (uv < 3) return { label: "低", color: "text-green-500" };
    if (uv < 6) return { label: "中", color: "text-yellow-500" };
    if (uv < 8) return { label: "高", color: "text-orange-500" };
    return { label: "极高", color: "text-red-500" };
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center space-x-2">
        <span>📅</span>
        <span>十五日天气预报</span>
      </h2>

      <div className="space-y-4">
        {daily.time.map((time, index) => {
          const weatherInfo = getWeatherCodeInfo(daily.weather_code[index]);
          const uvLevel = getUvLevel(daily.uv_index_max[index] || 0);
          const isToday = index === 0;

          return (
            <div
              key={index}
              className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 ${
                isToday
                  ? "bg-gradient-to-r from-blue-50 to-indigo-50 ring-2 ring-blue-300"
                  : "bg-gray-50 hover:bg-gray-100"
              }`}
            >
              <div className="flex items-center space-x-4">
                <div className="text-4xl">{weatherInfo.icon}</div>
                <div>
                  <div className={`font-semibold ${isToday ? "text-blue-600" : "text-gray-800"}`}>
                    {isToday ? "今天" : formatDate(time)}
                  </div>
                  <div className="text-sm text-gray-500">
                    {weatherInfo.description}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end space-y-2">
                {getTemperatureRange(
                  daily.temperature_2m_min[index],
                  daily.temperature_2m_max[index]
                )}

                <div className="flex items-center space-x-4">
                  {getPrecipitationIndicator(
                    daily.precipitation_probability_max[index] || 0,
                    daily.precipitation_sum[index]
                  )}

                  <div className={`flex items-center space-x-1 text-xs ${uvLevel.color}`}>
                    <span>☀️</span>
                    <span>UV {Math.round(daily.uv_index_max[index] || 0)}</span>
                    <span>({uvLevel.label})</span>
                  </div>
                </div>

                <div className="flex items-center space-x-4 text-xs text-gray-400">
                  <span>🌅 {formatDateToTime(daily.sunrise[index])}</span>
                  <span>🌇 {formatDateToTime(daily.sunset[index])}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const formatDateToTime = (dateString: string): string => {
  const date = new Date(dateString);
  return `${date.getHours().toString().padStart(2, "0")}:${date
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;
};

export default DailyForecastCard;
