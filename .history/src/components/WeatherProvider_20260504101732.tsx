"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { WeatherResponse } from "@/lib/weatherTypes";
import { fetchWeatherData, getCurrentLocation, reverseGeocode, Geolocation } from "@/lib/weatherApi";

interface WeatherContextType {
  weatherData: WeatherResponse | null;
  location: string;
  coordinates: Geolocation | null;
  loading: boolean;
  error: string | null;
  refreshWeather: () => Promise<void>;
}

const WeatherContext = createContext<WeatherContextType | undefined>(undefined);

const DEFAULT_LOCATION: Geolocation = {
  latitude: 39.9042,
  longitude: 116.4074,
};

const DEFAULT_LOCATION_NAME = "北京市";

export const WeatherProvider = ({ children }: { children: ReactNode }) => {
  const [weatherData, setWeatherData] = useState<WeatherResponse | null>(null);
  const [location, setLocation] = useState<string>("正在定位...");
  const [coordinates, setCoordinates] = useState<Geolocation | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWithDefaultLocation = async () => {
    console.log("使用默认位置:", DEFAULT_LOCATION_NAME);
    const geo = DEFAULT_LOCATION;
    setCoordinates(geo);
    
    const [weather, locName] = await Promise.all([
      fetchWeatherData(geo.latitude, geo.longitude),
      reverseGeocode(geo.latitude, geo.longitude).catch(() => DEFAULT_LOCATION_NAME),
    ]);

    setWeatherData(weather);
    setLocation(locName || DEFAULT_LOCATION_NAME);
  };

  const refreshWeather = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log("开始获取天气数据...");
      
      let geo: Geolocation;
      let locName: string;

      try {
        console.log("尝试获取当前位置...");
        geo = await getCurrentLocation(8000);
        console.log("获取到位置:", geo);
        
        try {
          locName = await reverseGeocode(geo.latitude, geo.longitude);
        } catch {
          locName = `${geo.latitude.toFixed(4)}, ${geo.longitude.toFixed(4)}`;
        }
      } catch (locationError) {
        console.log("位置获取失败，使用默认位置:", locationError);
        geo = DEFAULT_LOCATION;
        locName = DEFAULT_LOCATION_NAME;
      }

      console.log("使用位置:", locName, geo);
      setCoordinates(geo);

      const weather = await fetchWeatherData(geo.latitude, geo.longitude);
      console.log("获取天气数据成功");

      setWeatherData(weather);
      setLocation(locName);
    } catch (err) {
      console.error("获取天气数据失败:", err);
      
      try {
        console.log("尝试使用默认位置...");
        await fetchWithDefaultLocation();
        return;
      } catch (fallbackErr) {
        console.error("默认位置也失败:", fallbackErr);
      }
      
      const errorMessage = err instanceof Error ? err.message : "获取天气数据失败";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshWeather();
  }, []);

  return (
    <WeatherContext.Provider
      value={{
        weatherData,
        location,
        coordinates,
        loading,
        error,
        refreshWeather,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
};

export const useWeather = () => {
  const context = useContext(WeatherContext);
  if (context === undefined) {
    throw new Error("useWeather must be used within a WeatherProvider");
  }
  return context;
};
