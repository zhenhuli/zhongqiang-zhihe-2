"use client";

import { CurrentWeather, getWeatherCodeInfo } from "@/lib/weatherTypes";

interface CurrentWeatherCardProps {
  weather: CurrentWeather;
  location: string;
}

const CurrentWeatherCard = ({ weather, location }: CurrentWeatherCardProps) => {
  const weatherInfo = getWeatherCodeInfo(weather.weather_code);

  const windDirectionToText = (degree: number): string => {
    const directions = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"];
    const index = Math.round(degree / 45) % 8;
    return directions[index];
  };

  return (
    <div className="bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div className="mb-4 md:mb-0">
          <div className="flex items-center space-x-2 text-blue-100 mb-2">
            <span className="text-xl">📍</span>
            <span className="text-lg">{location}</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-7xl">{weatherInfo.icon}</span>
            <div>
              <div className="text-5xl font-bold">
                {Math.round(weather.temperature)}
                <span className="text-3xl">°C</span>
              </div>
              <div className="text-xl text-blue-100 mt-1">
                {weatherInfo.description}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-6 md:mt-0">
          <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
            <div className="flex items-center space-x-2 text-blue-100 text-sm mb-1">
              <span>💧</span>
              <span>湿度</span>
            </div>
            <div className="text-2xl font-semibold">
              {weather.relative_humidity_2m}%
            </div>
          </div>

          <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
            <div className="flex items-center space-x-2 text-blue-100 text-sm mb-1">
              <span>🌡️</span>
              <span>体感温度</span>
            </div>
            <div className="text-2xl font-semibold">
              {Math.round(weather.apparent_temperature)}°C
            </div>
          </div>

          <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
            <div className="flex items-center space-x-2 text-blue-100 text-sm mb-1">
              <span>💨</span>
              <span>风速</span>
            </div>
            <div className="text-2xl font-semibold">
              {weather.wind_speed_10m}
              <span className="text-sm"> km/h</span>
            </div>
            <div className="text-xs text-blue-100 mt-1">
              {windDirectionToText(weather.wind_direction_10m)}风
            </div>
          </div>

          <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
            <div className="flex items-center space-x-2 text-blue-100 text-sm mb-1">
              <span>☁️</span>
              <span>云量</span>
            </div>
            <div className="text-2xl font-semibold">
              {weather.cloud_cover}%
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/20">
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 text-blue-100 text-sm mb-1">
            <span>🌧️</span>
            <span>降水量</span>
          </div>
          <div className="text-lg font-semibold">{weather.rain} mm</div>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 text-blue-100 text-sm mb-1">
            <span>📊</span>
            <span>气压</span>
          </div>
          <div className="text-lg font-semibold">
            {Math.round(weather.surface_pressure)} hPa
          </div>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 text-blue-100 text-sm mb-1">
            <span>💧</span>
            <span>总降水</span>
          </div>
          <div className="text-lg font-semibold">{weather.precipitation} mm</div>
        </div>
      </div>
    </div>
  );
};

export default CurrentWeatherCard;
