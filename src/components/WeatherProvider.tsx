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

  const fetchWeatherForLocation = async (geo: Geolocation, locName: string) => {
    console.log("获取位置天气:", locName, geo);
    setCoordinates(geo);
    
    const [weather, resolvedLocName] = await Promise.all([
      fetchWeatherData(geo.latitude, geo.longitude),
      reverseGeocode(geo.latitude, geo.longitude).catch(() => locName),
    ]);

    setWeatherData(weather);
    setLocation(resolvedLocName || locName);
    setLoading(false);
    console.log("天气数据获取成功");
  };

  const refreshWeather = async () => {
    setLoading(true);
    setError(null);

    let locationResolved = false;
    let defaultLocationUsed = false;

    const loadWithDefaultLocation = async () => {
      if (defaultLocationUsed) return;
      defaultLocationUsed = true;
      
      console.log("使用默认位置（快速加载）:", DEFAULT_LOCATION_NAME);
      
      try {
        await fetchWeatherForLocation(DEFAULT_LOCATION, DEFAULT_LOCATION_NAME);
      } catch (err) {
        console.error("默认位置获取天气失败:", err);
        const errorMessage = err instanceof Error ? err.message : "获取天气数据失败";
        setError(errorMessage);
        setLoading(false);
      }
    };

    try {
      console.log("开始获取天气数据...");
      
      const locationTimeout = setTimeout(() => {
        if (!locationResolved && !defaultLocationUsed) {
          console.log("位置获取超时，先使用默认位置");
          loadWithDefaultLocation();
        }
      }, 3000);

      let geo: Geolocation;
      let locName: string;

      try {
        console.log("尝试获取当前位置...");
        geo = await getCurrentLocation(5000);
        console.log("获取到位置:", geo);
        locationResolved = true;
        clearTimeout(locationTimeout);
        
        try {
          locName = await reverseGeocode(geo.latitude, geo.longitude);
        } catch {
          locName = `${geo.latitude.toFixed(4)}, ${geo.longitude.toFixed(4)}`;
        }

        if (defaultLocationUsed) {
          console.log("位置获取成功，更新为当前位置");
          await fetchWeatherForLocation(geo, locName);
          return;
        }
      } catch (locationError) {
        clearTimeout(locationTimeout);
        console.log("位置获取失败，使用默认位置:", locationError);
        geo = DEFAULT_LOCATION;
        locName = DEFAULT_LOCATION_NAME;
      }

      console.log("使用位置:", locName, geo);
      await fetchWeatherForLocation(geo, locName);
    } catch (err) {
      console.error("获取天气数据失败:", err);
      
      if (!defaultLocationUsed) {
        try {
          console.log("尝试使用默认位置...");
          await loadWithDefaultLocation();
          return;
        } catch (fallbackErr) {
          console.error("默认位置也失败:", fallbackErr);
        }
      }
      
      const errorMessage = err instanceof Error ? err.message : "获取天气数据失败";
      setError(errorMessage);
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshWeather();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
