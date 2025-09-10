import React from 'react'
import './Weather.css'


export default function DailyForecast(props) {
    console.log(props)
  return (
    <div className="forecast-details">
      <h3>5-Day Forecast for {props.city}</h3>
      <div className='eqColumn'>
        {props.forecast.map((day, index) => {
          const weekday = new Date(day.date).toLocaleDateString("en-US", {
            weekday: "short",
          });

          return (
            <>
           
              <div key={index} className='weekday'>{weekday}</div> 
              <div key={index} className='wHigh'>{day.max.toFixed(0)}° H</div>
              <div key={index} className='wLow'>{day.min.toFixed(0)}° L</div> 
          
            </>
          );
        })}
      </div>
    </div>
  )
}

