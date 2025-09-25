import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import search_icon from "../assets/search.png";
import clear_icon from "../assets/clear.png";
import cloud_icon from "../assets/cloud.png";
import drizzle_icon from "../assets/drizzle.png";
import humidity_icon from "../assets/humidity.png";
import rain_icon from "../assets/rain.png";
import snow_icon from "../assets/snow.png";
import wind_icon from "../assets/wind.png";

L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL('leaflet/dist/images/marker-icon-2x.png', import.meta.url).href,
  iconUrl: new URL('leaflet/dist/images/marker-icon.png', import.meta.url).href,
  shadowUrl: new URL('leaflet/dist/images/marker-shadow.png', import.meta.url).href,
});

const allIcons = {
  "01d": clear_icon,
  "01n": clear_icon,
  "02d": cloud_icon,
  "02n": cloud_icon,
  "03d": cloud_icon,
  "03n": cloud_icon,
  "04d": drizzle_icon,
  "04n": drizzle_icon,
  "09d": rain_icon,
  "09n": rain_icon,
  "10d": rain_icon,
  "10n": rain_icon,
  "13d": snow_icon,
  "13n": snow_icon,
};

const Weather = () => {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [weatherData, setWeatherData] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (!query) {
      setSuggestions([]);
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        const url = `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${import.meta.env.VITE_APP_ID}`;
        const res = await fetch(url);
        const data = await res.json();
        setSuggestions(data);
      } catch (err) {
        console.error("Error fetching suggestions", err);
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [query]);

  const fetchWeather = async (lat, lon, locationLabel) => {
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${import.meta.env.VITE_APP_ID}`;
      const response = await fetch(url);
      const data = await response.json();
      if (!response.ok) {
        alert(data.message);
        return;
      }
      const icon = allIcons[data.weather[0].icon] || clear_icon;
      setWeatherData({
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        temperature: Math.floor(data.main.temp),
        location: locationLabel,
        icon: icon,
        lat: lat,
        lon: lon,
      });
      setSuggestions([]);
      setQuery(locationLabel);
    } catch (err) {
      console.error("Error fetching weather", err);
    }
  };

  const handleSearchClick = async () => {
    if (!query) return;

    try {
      const url = `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=1&appid=${import.meta.env.VITE_APP_ID}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.length === 0) {
        alert("City not found");
        return;
      }

      const city = data[0];
      fetchWeather(
        city.lat,
        city.lon,
        `${city.name}${city.state ? ", " + city.state : ""}, ${city.country}`
      );
    } catch (err) {
      console.error("Error searching city", err);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSearchClick();
  };

  return (
    <div className={`${darkMode ? "bg-gray-900 text-white" : "bg-gradient-to-b from-blue-50 to-white text-gray-900"} min-h-screen font-sans transition-colors duration-500`}>
      {/* Navbar */}
      <nav className={`${darkMode ? "bg-gray-800" : "bg-white"} shadow-md py-4 px-6 flex flex-col md:flex-row items-center justify-center sticky top-0 z-30 transition-colors duration-500`}>
        <h1 className="text-2xl font-bold text-blue-600 mr-auto md:mr-0">WeatherApp</h1>

        {/* Centered Search Bar */}
        <div className="relative w-full md:w-96 mx-auto mt-3 md:mt-0">
          <input
            type="text"
            placeholder="Search city..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyPress}
            className={`w-full px-4 py-2 rounded-full shadow-sm focus:outline-none focus:ring-2 text-sm ${darkMode ? "bg-gray-700 border-gray-600 placeholder-gray-300 text-white focus:ring-blue-400" : "bg-white border border-gray-300 placeholder-gray-400 text-gray-900 focus:ring-blue-400"} transition-colors duration-500`}
          />
          <img
            src={search_icon}
            alt="search"
            className="absolute right-3 top-1.5 w-5 cursor-pointer"
            onClick={handleSearchClick}
          />
          {suggestions.length > 0 && (
            <div className={`absolute top-12 left-0 w-full rounded-md shadow-lg max-h-40 overflow-y-auto z-50 ${darkMode ? "bg-gray-800 border-gray-600" : "bg-white border border-gray-300"}`}>
              {suggestions.map((city, idx) => (
                <div
                  key={idx}
                  className={`px-4 py-2 cursor-pointer hover:${darkMode ? "bg-gray-700" : "bg-gray-100"} text-left text-sm`}
                  onClick={() =>
                    fetchWeather(
                      city.lat,
                      city.lon,
                      `${city.name}${city.state ? ", " + city.state : ""}, ${city.country}`
                    )
                  }
                >
                  {city.name}{city.state ? `, ${city.state}` : ""}, {city.country}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Interactive Dark/Light Toggle */}
        <div
          onClick={() => setDarkMode(!darkMode)}
          className="ml-auto md:ml-4 mt-3 md:mt-0 w-16 h-8 flex items-center rounded-full p-1 cursor-pointer bg-gradient-to-r from-yellow-400 to-yellow-300 dark:from-gray-600 dark:to-gray-700 relative transition-colors duration-500"
        >
          {/* Circle */}
          <div className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform duration-500
            ${darkMode ? "translate-x-8" : "translate-x-0"}`}>
          </div>
          {/* Sun and Moon icons */}
          <span className="absolute left-2 text-yellow-500 text-lg pointer-events-none">{!darkMode && "☀️"}</span>
          <span className="absolute right-2 text-gray-200 text-lg pointer-events-none">{darkMode && "🌙"}</span>
        </div>
      </nav>

      {/* Weather Info */}
      {weatherData && (
        <div className={`mt-10 text-center max-w-2xl mx-auto p-6 rounded-xl shadow-xl border ${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"} transition-colors duration-500`}>
          <img src={weatherData.icon} alt="" className="w-28 mx-auto" />
          <p className="text-4xl font-extrabold mt-4">{weatherData.temperature}°C</p>
          <p className="text-xl mt-2">{weatherData.location}</p>

          <div className="flex justify-center gap-16 mt-6">
            <div className="flex items-center gap-3">
              <img src={humidity_icon} alt="humidity" className="w-8"/>
              <div>
                <p className="text-lg font-semibold">{weatherData.humidity}%</p>
                <span className="text-sm text-gray-400">Humidity</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <img src={wind_icon} alt="wind" className="w-8"/>
              <div>
                <p className="text-lg font-semibold">{weatherData.windSpeed} m/s</p>
                <span className="text-sm text-gray-400">Wind</span>
              </div>
            </div>
          </div>

          {/* Map */}
          <div className="mt-8 w-full h-80 rounded-xl overflow-hidden shadow-lg border border-gray-200">
            <MapContainer center={[weatherData.lat, weatherData.lon]} zoom={8} className="w-full h-full">
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="&copy; OpenStreetMap contributors"
              />
              <Marker position={[weatherData.lat, weatherData.lon]}>
                <Popup>{weatherData.location}</Popup>
              </Marker>
            </MapContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default Weather;
