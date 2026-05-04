import { WeatherResponse } from "./weatherTypes";

const BASE_URL = "https://api.open-meteo.com/v1";

export interface Geolocation {
  latitude: number;
  longitude: number;
}

export const fetchWeatherData = async (
  lat: number,
  lon: number
): Promise<WeatherResponse> => {
  const url = new URL(`${BASE_URL}/forecast`);

  url.searchParams.append("latitude", lat.toString());
  url.searchParams.append("longitude", lon.toString());
  url.searchParams.append("timezone", "auto");

  url.searchParams.append(
    "current",
    "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m"
  );

  url.searchParams.append(
    "hourly",
    "temperature_2m,precipitation_probability,precipitation,rain,weather_code,cloud_cover"
  );

  url.searchParams.append(
    "daily",
    "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset,uv_index_max"
  );

  url.searchParams.append("forecast_days", "16");

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`天气API请求失败: ${response.statusText}`);
  }

  return response.json();
};

export const getCurrentLocation = (timeout: number = 10000): Promise<Geolocation> => {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("您的浏览器不支持地理定位"));
      return;
    }

    const timeoutId = setTimeout(() => {
      reject(new Error("获取位置超时"));
    }, timeout);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        clearTimeout(timeoutId);
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        clearTimeout(timeoutId);
        reject(error);
      },
      {
        enableHighAccuracy: false,
        timeout: timeout,
        maximumAge: 300000,
      }
    );
  });
};

export const reverseGeocode = async (
  lat: number,
  lon: number
): Promise<string> => {
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${lat}&longitude=${lon}&language=zh`;
    const response = await fetch(url);
    if (!response.ok) {
      return "未知位置";
    }
    const data = await response.json();
    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      const parts = [];
      if (result.country) parts.push(result.country);
      if (result.admin1) parts.push(result.admin1);
      if (result.admin2) parts.push(result.admin2);
      if (result.name) parts.push(result.name);
      return parts.join(" · ");
    }
    return "未知位置";
  } catch {
    return "未知位置";
  }
};
