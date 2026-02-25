import React from "react";

export default function WeatherWidget({ weather }) {
  if (!weather) return null;
  return (
    <div className="weather">
      <span>🌤️ {weather.name}</span>
      <span>{Math.round(weather.main.temp)}°C</span>
      <span>{weather.weather[0].main}</span>
    </div>
  );
}
