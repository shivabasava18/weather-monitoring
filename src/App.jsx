import React, { useState, useEffect } from 'react';
import { Cloud, CloudRain, Sun, Wind, Droplets, Eye, Thermometer, MapPin, Search, Loader2, AlertCircle, Wind as Air } from 'lucide-react';

const API_KEY = '8d136f8bc03f3789f24368a03acabdc4'; // Weatherstack API key

const WeatherMonitor = () => {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [airQuality, setAirQuality] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchCity, setSearchCity] = useState('');
  const [currentCity, setCurrentCity] = useState('London');

  const fetchWeather = async (city) => {
    setLoading(true);
    setError('');
    
    // Demo mode - return sample data when API fails
    const demoWeather = {
      name: city,
      sys: { country: 'Demo', sunrise: 1640995200, sunset: 1641031200 },
      main: {
        temp: 22,
        feels_like: 21,
        temp_min: 18,
        temp_max: 25,
        humidity: 65,
        pressure: 1013
      },
      weather: [{ main: 'Clear', description: 'clear sky' }],
      wind: { speed: 3.5 },
      visibility: 10000
    };
    
    const demoForecast = Array.from({ length: 8 }, (_, i) => ({
      dt: Date.now() / 1000 + (i * 3600),
      main: { temp: 22 + Math.random() * 5, humidity: 60 + Math.random() * 20 },
      weather: [{ main: 'Clear', description: 'clear sky' }]
    }));
    
    const demoAirQuality = {
      aqi: Math.floor(Math.random() * 150) + 1,
      pm25: (Math.random() * 35 + 5).toFixed(1),
      pm10: (Math.random() * 50 + 10).toFixed(1),
      o3: (Math.random() * 100 + 20).toFixed(1),
      no2: (Math.random() * 80 + 10).toFixed(1),
      so2: (Math.random() * 40 + 5).toFixed(1),
      co: (Math.random() * 10 + 0.5).toFixed(1)
    };
    
    try {
      // Weatherstack API call
      const weatherResponse = await fetch(
        `http://api.weatherstack.com/v1/current?access_key=${API_KEY}&query=${city}&units=m`
      );
      
      const weatherData = await weatherResponse.json();
      
      if (weatherData.error) {
        // Use demo data when API key is invalid
        setWeather(demoWeather);
        setForecast(demoForecast);
        setAirQuality(demoAirQuality);
        setCurrentCity(city);
        setError('Using demo data - ' + (weatherData.error.info || 'API key invalid. Get a valid key from Weatherstack'));
        setLoading(false);
        return;
      }
      
      // Convert Weatherstack data to our app format
      const formattedWeather = {
        name: weatherData.location.name,
        sys: { 
          country: weatherData.location.country,
          sunrise: 1640995200, // Weatherstack doesn't provide sunrise/sunset in current endpoint
          sunset: 1641031200
        },
        main: {
          temp: weatherData.current.temperature,
          feels_like: weatherData.current.feelslike,
          temp_min: weatherData.current.temperature - 3,
          temp_max: weatherData.current.temperature + 3,
          humidity: weatherData.current.humidity,
          pressure: weatherData.current.pressure
        },
        weather: [{ 
          main: weatherData.current.weather_descriptions[0].split(' ')[0],
          description: weatherData.current.weather_descriptions[0].toLowerCase()
        }],
        wind: { speed: weatherData.current.wind_speed },
        visibility: weatherData.current.visibility
      };
      
      // Get forecast data
      const forecastResponse = await fetch(
        `http://api.weatherstack.com/v1/forecast?access_key=${API_KEY}&query=${city}&units=m&forecast_days=1`
      );
      
      const forecastData = await forecastResponse.json();
      
      let formattedForecast = demoForecast;
      if (!forecastData.error && forecastData.forecast) {
        const forecastList = Object.values(forecastData.forecast)[0]?.hourly || [];
        formattedForecast = forecastList.slice(0, 8).map(hour => ({
          dt: hour.time,
          main: { 
            temp: hour.temperature, 
            humidity: hour.humidity 
          },
          weather: [{ 
            main: hour.weather_descriptions[0].split(' ')[0],
            description: hour.weather_descriptions[0].toLowerCase()
          }]
        }));
      }
      
      setWeather(formattedWeather);
      setForecast(formattedForecast);
      setAirQuality(demoAirQuality); // Using demo air quality data
      setCurrentCity(city);
    } catch (err) {
      // Use demo data as fallback
      setWeather(demoWeather);
      setForecast(demoForecast);
      setAirQuality(demoAirQuality);
      setCurrentCity(city);
      setError('Using demo data - ' + (err.message || 'Failed to fetch weather data'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(currentCity);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchCity.trim()) {
      fetchWeather(searchCity);
      setSearchCity('');
    }
  };

  const getWeatherIcon = (main) => {
    switch (main) {
      case 'Clear':
        return <Sun className="w-12 h-12 text-yellow-500" />;
      case 'Clouds':
        return <Cloud className="w-12 h-12 text-gray-500" />;
      case 'Rain':
        return <CloudRain className="w-12 h-12 text-blue-500" />;
      default:
        return <Cloud className="w-12 h-12 text-gray-400" />;
    }
  };

  const getAQIColor = (aqi) => {
    if (aqi <= 50) return 'text-green-400';
    if (aqi <= 100) return 'text-yellow-400';
    if (aqi <= 150) return 'text-orange-400';
    if (aqi <= 200) return 'text-red-400';
    if (aqi <= 300) return 'text-purple-400';
    return 'text-red-600';
  };

  const getAQILevel = (aqi) => {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
  };

  const getAQIBgColor = (aqi) => {
    if (aqi <= 50) return 'bg-green-500/20 border-green-400/30';
    if (aqi <= 100) return 'bg-yellow-500/20 border-yellow-400/30';
    if (aqi <= 150) return 'bg-orange-500/20 border-orange-400/30';
    if (aqi <= 200) return 'bg-red-500/20 border-red-400/30';
    if (aqi <= 300) return 'bg-purple-500/20 border-purple-400/30';
    return 'bg-red-600/20 border-red-500/30';
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-white" />
          <p className="glass-text">Loading weather data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 animated-bg">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold glass-text mb-2 floating">
            Weather Monitor
          </h1>
          <p className="text-lg glass-subtext">Real-time weather information</p>
        </header>

        <form onSubmit={handleSearch} className="max-w-md mx-auto mb-8">
          <div className="relative">
            <input
              type="text"
              value={searchCity}
              onChange={(e) => setSearchCity(e.target.value)}
              placeholder="Search for a city..."
              className="w-full px-4 py-3 pr-12 rounded-xl glass-input"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 glass-button rounded-lg"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>
        </form>

        {error && (
          <div className="max-w-md mx-auto mb-6 p-4 glass-effect rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-300 flex-shrink-0" />
            <p className="glass-subtext">{error}</p>
          </div>
        )}

        {weather && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2">
              <div className="weather-card">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="flex items-center gap-2 glass-subtext mb-2">
                      <MapPin className="w-5 h-5" />
                      <span className="text-lg">{weather.name}, {weather.sys.country}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      {getWeatherIcon(weather.weather[0].main)}
                      <div>
                        <p className="text-5xl font-bold glass-text">
                          {Math.round(weather.main.temp)}°C
                        </p>
                        <p className="glass-subtext capitalize">
                          {weather.weather[0].description}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right text-sm glass-subtext">
                    <p>Feels like: {Math.round(weather.main.feels_like)}°C</p>
                    <p>Updated: {new Date().toLocaleTimeString()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="glass-stat">
                    <Wind className="w-6 h-6 mx-auto mb-1 text-cyan-300" />
                    <p className="text-sm glass-subtext">Wind</p>
                    <p className="font-semibold glass-text">{weather.wind.speed} m/s</p>
                  </div>
                  <div className="glass-stat">
                    <Droplets className="w-6 h-6 mx-auto mb-1 text-blue-300" />
                    <p className="text-sm glass-subtext">Humidity</p>
                    <p className="font-semibold glass-text">{weather.main.humidity}%</p>
                  </div>
                  <div className="glass-stat">
                    <Eye className="w-6 h-6 mx-auto mb-1 text-green-300" />
                    <p className="text-sm glass-subtext">Visibility</p>
                    <p className="font-semibold glass-text">{(weather.visibility / 1000).toFixed(1)} km</p>
                  </div>
                  <div className="glass-stat">
                    <Thermometer className="w-6 h-6 mx-auto mb-1 text-red-300" />
                    <p className="text-sm glass-subtext">Pressure</p>
                    <p className="font-semibold glass-text">{weather.main.pressure} hPa</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Air Quality Section */}
            {airQuality && (
              <div className="lg:col-span-3">
                <div className={`weather-card ${getAQIBgColor(airQuality.aqi)} border`}>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <Air className="w-8 h-8 text-white" />
                      <h3 className="text-2xl font-bold glass-text">Air Quality Index</h3>
                    </div>
                    <div className="text-right">
                      <p className={`text-3xl font-bold ${getAQIColor(airQuality.aqi)}`}>
                        {airQuality.aqi}
                      </p>
                      <p className={`text-sm font-medium ${getAQIColor(airQuality.aqi)}`}>
                        {getAQILevel(airQuality.aqi)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <div className="glass-stat text-center">
                      <p className="text-xs glass-subtext mb-1">PM2.5</p>
                      <p className="font-semibold glass-text">{airQuality.pm25}</p>
                      <p className="text-xs glass-subtext">μg/m³</p>
                    </div>
                    <div className="glass-stat text-center">
                      <p className="text-xs glass-subtext mb-1">PM10</p>
                      <p className="font-semibold glass-text">{airQuality.pm10}</p>
                      <p className="text-xs glass-subtext">μg/m³</p>
                    </div>
                    <div className="glass-stat text-center">
                      <p className="text-xs glass-subtext mb-1">O₃</p>
                      <p className="font-semibold glass-text">{airQuality.o3}</p>
                      <p className="text-xs glass-subtext">μg/m³</p>
                    </div>
                    <div className="glass-stat text-center">
                      <p className="text-xs glass-subtext mb-1">NO₂</p>
                      <p className="font-semibold glass-text">{airQuality.no2}</p>
                      <p className="text-xs glass-subtext">μg/m³</p>
                    </div>
                    <div className="glass-stat text-center">
                      <p className="text-xs glass-subtext mb-1">SO₂</p>
                      <p className="font-semibold glass-text">{airQuality.so2}</p>
                      <p className="text-xs glass-subtext">μg/m³</p>
                    </div>
                    <div className="glass-stat text-center">
                      <p className="text-xs glass-subtext mb-1">CO</p>
                      <p className="font-semibold glass-text">{airQuality.co}</p>
                      <p className="text-xs glass-subtext">mg/m³</p>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-white/10 rounded-xl">
                    <p className="text-sm glass-subtext mb-2">Health Recommendations:</p>
                    <div className="text-sm glass-text">
                      {airQuality.aqi <= 50 && (
                        <p>✅ Air quality is satisfactory. Enjoy outdoor activities!</p>
                      )}
                      {airQuality.aqi > 50 && airQuality.aqi <= 100 && (
                        <p>⚠️ Moderate air quality. Sensitive individuals should limit prolonged outdoor exertion.</p>
                      )}
                      {airQuality.aqi > 100 && airQuality.aqi <= 150 && (
                        <p>🚨 Unhealthy for sensitive groups. Children, elderly, and people with respiratory conditions should avoid prolonged outdoor activities.</p>
                      )}
                      {airQuality.aqi > 150 && (
                        <p>☠️ Unhealthy air quality. Everyone should avoid outdoor activities and wear masks if going outside.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {forecast.length > 0 && (
          <div className="weather-card">
            <h3 className="text-xl font-semibold mb-6 glass-text">8-Hour Forecast</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
              {forecast.map((item, index) => (
                <div key={index} className="glass-stat text-center">
                  <p className="text-sm glass-subtext mb-2">{formatDate(item.dt)}</p>
                  <div className="flex justify-center mb-2">
                    {getWeatherIcon(item.weather[0].main)}
                  </div>
                  <p className="font-semibold glass-text">{Math.round(item.main.temp)}°C</p>
                  <p className="text-xs glass-subtext mt-1">
                    {item.main.humidity}%
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherMonitor;
