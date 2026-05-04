import { useEffect, useRef, useState } from "react";
import { useWeather } from "@/components/WeatherProvider";
import type { Map, TileLayer } from "leaflet";

interface MapInstance {
  map: Map;
  weatherLayer: TileLayer | null;
  center: [number, number];
}

const WeatherMap = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<MapInstance | null>(null);
  const [selectedLayer, setSelectedLayer] = useState<string>("precipitation");
  const [isLoading, setIsLoading] = useState(true);
  const [opacity, setOpacity] = useState(0.7);
  const { coordinates } = useWeather();

  useEffect(() => {
    const initMap = async () => {
      if (!mapRef.current || mapInstanceRef.current) return;

      setIsLoading(true);

      const L = (await import("leaflet")).default;

      const defaultCenter: [number, number] = coordinates
        ? [coordinates.latitude, coordinates.longitude]
        : [39.9042, 116.4074];

      const defaultZoom = coordinates ? 8 : 5;

      const map = L.map(mapRef.current, {
        center: defaultCenter,
        zoom: defaultZoom,
        zoomControl: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      if (coordinates) {
        const marker = L.marker([coordinates.latitude, coordinates.longitude], {
          icon: L.divIcon({
            className: "custom-marker",
            html: '<div class="w-6 h-6 bg-red-500 rounded-full border-4 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2"></div>',
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          }),
        }).addTo(map);

        marker.bindPopup("<b>您的位置</b>");
      }

      mapInstanceRef.current = {
        map,
        weatherLayer: null,
        center: defaultCenter,
      };

      setIsLoading(false);
    };

    initMap();

    return () => {
      if (mapInstanceRef.current?.map) {
        mapInstanceRef.current.map.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [coordinates]);

  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const updateWeatherLayer = async () => {
      const { map, weatherLayer } = mapInstanceRef.current!;

      if (weatherLayer) {
        map.removeLayer(weatherLayer);
      }

      const L = (await import("leaflet")).default;

      const wmsUrl = "https://tiles.openmeteoweathermap.org/";

      const layerConfigs: Record<string, { layers: string; format: string }> = {
        precipitation: {
          layers: "precipitation",
          format: "image/png",
        },
        rain: {
          layers: "rain",
          format: "image/png",
        },
        snowfall: {
          layers: "snowfall",
          format: "image/png",
        },
        cloud_cover: {
          layers: "cloud_cover",
          format: "image/png",
        },
        temperature: {
          layers: "temperature_2m",
          format: "image/png",
        },
        wind_speed: {
          layers: "wind_speed_10m",
          format: "image/png",
        },
      };

      const config = layerConfigs[selectedLayer] || layerConfigs.precipitation;

      const wmsLayer = L.tileLayer.wms(wmsUrl, {
        layers: config.layers,
        format: config.format,
        transparent: true,
        opacity: opacity,
        attribution:
          '&copy; <a href="https://open-meteo.com/">Open-Meteo</a> | Weather data',
      });

      wmsLayer.addTo(map);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.weatherLayer = wmsLayer;
      }
    };

    updateWeatherLayer();
  }, [selectedLayer, opacity]);

  const layerOptions = [
    { value: "precipitation", label: "总降水", icon: "🌧️" },
    { value: "rain", label: "降雨", icon: "💧" },
    { value: "snowfall", label: "降雪", icon: "🌨️" },
    { value: "cloud_cover", label: "云量", icon: "☁️" },
    { value: "temperature", label: "温度", icon: "🌡️" },
    { value: "wind_speed", label: "风速", icon: "💨" },
  ];

  const getLegendInfo = () => {
    const legends: Record<string, { title: string; colors: string[]; labels: string[] }> = {
      precipitation: {
        title: "降水量 (mm/h)",
        colors: ["#ffffff", "#e0f2fe", "#7dd3fc", "#38bdf8", "#0ea5e9", "#0284c7", "#0369a1"],
        labels: ["0", "0.1", "0.5", "1", "2", "5", "10+"],
      },
      rain: {
        title: "降雨量 (mm/h)",
        colors: ["#ffffff", "#e0f2fe", "#7dd3fc", "#38bdf8", "#0ea5e9", "#0284c7", "#0369a1"],
        labels: ["0", "0.1", "0.5", "1", "2", "5", "10+"],
      },
      snowfall: {
        title: "降雪量 (cm/h)",
        colors: ["#ffffff", "#f0f9ff", "#bae6fd", "#7dd3fc", "#38bdf8", "#0ea5e9", "#0284c7"],
        labels: ["0", "0.1", "0.5", "1", "2", "5", "10+"],
      },
      cloud_cover: {
        title: "云量 (%)",
        colors: ["#ffffff", "#f1f5f9", "#cbd5e1", "#94a3b8", "#64748b", "#475569", "#334155"],
        labels: ["0", "15", "30", "50", "70", "85", "100"],
      },
      temperature: {
        title: "温度 (°C)",
        colors: ["#7e22ce", "#4f46e5", "#2563eb", "#0ea5e9", "#22c55e", "#eab308", "#ef4444"],
        labels: ["-20", "-10", "0", "10", "20", "30", "40"],
      },
      wind_speed: {
        title: "风速 (km/h)",
        colors: ["#ffffff", "#d1fae5", "#6ee7b7", "#34d399", "#10b981", "#059669", "#047857"],
        labels: ["0", "10", "20", "30", "50", "80", "120+"],
      },
    };
    return legends[selectedLayer] || legends.precipitation;
  };

  const legend = getLegendInfo();

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-blue-500 to-blue-700 text-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🗺️</span>
            <div>
              <h2 className="text-xl font-bold">云雨轨迹地图</h2>
              <p className="text-blue-100 text-sm">实时天气图层展示</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {layerOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setSelectedLayer(option.value)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-1 ${
                  selectedLayer === option.value
                    ? "bg-white text-blue-600 shadow-md"
                    : "bg-white/20 hover:bg-white/30"
                }`}
              >
                <span>{option.icon}</span>
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 bg-gray-50 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-gray-600 text-sm">图层透明度:</span>
              <input
                type="range"
                min="0"
                max="100"
                value={opacity * 100}
                onChange={(e) => setOpacity(Number(e.target.value) / 100)}
                className="w-32 accent-blue-500"
              />
              <span className="text-gray-500 text-sm">{Math.round(opacity * 100)}%</span>
            </div>
          </div>

          <div className="flex items-center space-x-1">
            <span className="text-gray-600 text-sm">{legend.title}:</span>
            <div className="flex items-center">
              {legend.colors.map((color, index) => (
                <div
                  key={index}
                  className="w-8 h-4 border-r border-gray-300 last:border-r-0"
                  style={{ backgroundColor: color }}
                  title={legend.labels[index]}
                />
              ))}
            </div>
            <div className="flex items-center space-x-1">
              {[0, legend.labels.length - 1].map((idx) => (
                <span key={idx} className="text-xs text-gray-500">
                  {legend.labels[idx]}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative">
        <div
          ref={mapRef}
          className="w-full h-[600px]"
          style={{
            minHeight: "600px",
          }}
        />

        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-90 z-10">
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mb-4" />
              <p className="text-gray-600">正在加载地图...</p>
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        .leaflet-container {
          font-family: inherit;
        }
        .custom-marker {
          background: none !important;
          border: none !important;
        }
      `}</style>
    </div>
  );
};

export default WeatherMap;
