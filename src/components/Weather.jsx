import React, { useState, useEffect, useRef } from 'react'
import './Weather.css'
import search_icon from "../assets/search.png"
import clear_icon from "../assets/clear.png"
import cloud_icon from "../assets/cloud.png"
import drizzle_icon from "../assets/drizzle.png"
import humidity_icon from "../assets/humidity.png"
import rain_icon from "../assets/rain.png"
import snow_icon from "../assets/snow.png"
import wind_icon from "../assets/wind.png"
import DailyForecast from './DailyForecast'

const Weather = () => {
  const inputRef = useRef()
  const [forecastData, setForecastData] = useState([]);
  const [weatherData, setWeatherData] = useState([]);
  const [lastCity, setLastCity] = useState("");  // from localStorage
  const [loading, setLoading] = useState(true); // 👈 loading state
  const [unit, setUnit] = useState("imperial"); // "imperial" = °F, "metric" = °C
  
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
  }
  const toggleUnit = () => {
    setUnit((prev) => (prev === "imperial" ? "metric" : "imperial"));
  };

  const search = async (city)=>{
    if(city === "") {
      alert("Enter city name")
      return;
    }
    setLoading(true); //Start loading
    try {
      const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=${unit}&appid=${import.meta.env.VITE_APP_ID}`;

      const response = await fetch(url);
      const data = await response.json();
      console.log(data);
      console.log(data.city.name);
      //grouped
      const grouped = {};
      data.list.forEach((entry) => {
        const date = entry.dt_txt.split(" ")[0];
        if (!grouped[date]) grouped[date] = [];
        grouped[date].push(entry);
      });
      console.log(grouped);

      // Get 5-day summary
      const summary = Object.entries(grouped)
      .slice(0, 5)
      .map(([date, entries]) => {
        const max = Math.max(...entries.map(e => e.main.temp_max));
        const min = Math.min(...entries.map(e => e.main.temp_min));
        return { date, max, min };
      });
      console.log(summary);
      setForecastData(summary);
     const icon = allIcons[data.list[0].weather[0].icon] || clear_icon;
      
      setWeatherData({
        humidity: data.list[0].main.humidity,
        windSpeed: data.list[0].wind.speed,
        maxTemp: Math.floor(data.list[0].main.temp_max),
        minTemp: Math.floor(data.list[0].main.temp_min),
        description: data.list[0].weather[0].description,
        location: data.city.name,
        icon: icon
      })
     
localStorage.setItem("lastCity", data.city.name);
      //setWeatherData()
     
    } catch (error) {
         setWeatherData(false)
        // alert("City Not Found", error)
    } finally {
      setLoading(false); // Stop loading
    }
  }

  useEffect(() => {
    const currentCity = localStorage.getItem("lastCity") || "Atlanta";
    search(currentCity);
  }, [unit]); // Re-run search when unit changes


  return (
    <div className='weather'>
      <div className='search-bar'>
        <input ref={inputRef} type='text' placeholder='Search' />
        <img src={search_icon} alt="search" onClick={()=>search(inputRef.current.value)}/>
        </div>
       
       {loading ? (
          <p className="loading">⏳ Loading weather data...</p>
          ) : weatherData ? (
          <>
            <button onClick={toggleUnit} className="unit-toggle btn">
              Switch to {unit === "imperial" ? "Celsius" : "Fahrenheit"}
            </button>
            <p className='location'>{weatherData.location}</p>
            <div className='weatherParts'>
              <div>
                <p className='temperature'>{weatherData.maxTemp}{unit === "imperial" ? "°F" : "°C"}</p>
                <span>High</span>
              </div>

              <img src={weatherData.icon} alt="weather icon" className='weather-icon' />

              <div>
                <p className='temperature'>{weatherData.minTemp}{unit === "imperial" ? "°F" : "°C"}</p>
                <span>Low</span>
              </div>
            </div>

            <div className='description'>{weatherData.description}</div>
            <div className='forecast'>
            <div className='weather-data'>
              <div className='col'>
                <img src={humidity_icon} alt="humidity" />
                <div>
                  <p>{weatherData.humidity} %</p>
                  <span>Humidity</span>
                </div>
              </div>
              <div className='col'>
                <img src={wind_icon} alt="wind speed" />
                <div>
                  <p>{weatherData.windSpeed} Km/h</p>
                  <span>Wind Speed</span>
                </div>
              </div>
            </div>
            </div>
            <div className='forecast'>
            <DailyForecast city={weatherData.location} forecast={forecastData}/>
            </div>
          </>
          ) : (
            <p className="error">❌ City not found. Please try again.</p>
        )}
        
    </div>
  )
}

export default Weather
