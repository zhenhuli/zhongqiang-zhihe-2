export interface CurrentWeather {
  temperature: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  precipitation: number;
  rain: number;
  weather_code: number;
  cloud_cover: number;
  surface_pressure: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
}

export interface HourlyWeather {
  time: string[];
  temperature_2m: number[];
  precipitation_probability: number[];
  precipitation: number[];
  rain: number[];
  weather_code: number[];
  cloud_cover: number[];
}

export interface DailyWeather {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_sum: number[];
  precipitation_probability_max: number[];
  sunrise: string[];
  sunset: string[];
  uv_index_max: number[];
}

export interface WeatherResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current: CurrentWeather;
  hourly: HourlyWeather;
  daily: DailyWeather;
}

export interface WeatherCodeInfo {
  description: string;
  icon: string;
}

export const getWeatherCodeInfo = (code: number): WeatherCodeInfo => {
  const weatherCodes: Record<number, WeatherCodeInfo> = {
    0: { description: "晴", icon: "☀️" },
    1: { description: "大部晴", icon: "🌤️" },
    2: { description: "部分多云", icon: "⛅" },
    3: { description: "多云", icon: "☁️" },
    45: { description: "雾", icon: "🌫️" },
    48: { description: "霜雾", icon: "🌫️" },
    51: { description: "小毛毛雨", icon: "🌧️" },
    53: { description: "毛毛雨", icon: "🌧️" },
    55: { description: "大毛毛雨", icon: "🌧️" },
    56: { description: "冻毛毛雨", icon: "🌧️" },
    57: { description: "大冻毛毛雨", icon: "🌧️" },
    61: { description: "小雨", icon: "🌧️" },
    63: { description: "中雨", icon: "🌧️" },
    65: { description: "大雨", icon: "🌧️" },
    66: { description: "冻雨", icon: "🌧️" },
    67: { description: "大冻雨", icon: "🌧️" },
    71: { description: "小雪", icon: "🌨️" },
    73: { description: "中雪", icon: "🌨️" },
    75: { description: "大雪", icon: "🌨️" },
    77: { description: "雪粒", icon: "🌨️" },
    80: { description: "小阵雨", icon: "🌧️" },
    81: { description: "阵雨", icon: "🌧️" },
    82: { description: "大阵雨", icon: "🌧️" },
    85: { description: "小阵雪", icon: "🌨️" },
    86: { description: "大阵雪", icon: "🌨️" },
    95: { description: "雷暴", icon: "⛈️" },
    96: { description: "雷暴伴小冰雹", icon: "⛈️" },
    99: { description: "雷暴伴大冰雹", icon: "⛈️" },
  };
  return weatherCodes[code] || { description: "未知", icon: "❓" };
};

export const formatTime = (timeString: string): string => {
  const date = new Date(timeString);
  return `${date.getHours().toString().padStart(2, "0")}:${date
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;
};

export const formatDate = (timeString: string): string => {
  const date = new Date(timeString);
  const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  return `${date.getMonth() + 1}/${date.getDate()} ${weekdays[date.getDay()]}`;
};
