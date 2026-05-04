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

  const refreshWeather = async () => {
    setLoading(true);
    setError(null);

    try {
      let geo: Geolocation;
      let locName: string;

      try {
        geo = await getCurrentLocation();
        locName = await reverseGeocode(geo.latitude, geo.longitude);
      } catch {
        geo = DEFAULT_LOCATION;
        locName = DEFAULT_LOCATION_NAME;
      }

      setCoordinates(geo);

      const weather = await fetchWeatherData(geo.latitude, geo.longitude);

      setWeatherData(weather);
      setLocation(locName);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "获取天气数据失败";
      setError(errorMessage);
      console.error("Weather fetch error:", err);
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
