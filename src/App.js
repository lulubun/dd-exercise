import React from 'react';
import './App.css';
import { getWeather } from './api';
// import fetchCoords from './server';

const testLat = (lat) => /^[-]?((([0-8]?[0-9])(\.\d{1,8})?)|(90(\.0+)?))$/.test(lat);
const testLon = (lon) => /^[-]?((((1[0-7][0-9])|([0-9]?[0-9]))(\.\d{1,8})?)|180(\.0+)?)$/.test(lon);
function App() {
  const [coordinates, setCoordinates] = React.useState({ latitude: '', longitude: '' });
  const [data, setData] = React.useState(null);
  const handleCoords = async () => {
    if (!coordinates.latitude || !coordinates.longitude) {
      alert('Please enter both latitude and longitude values.');
      return;
    };

    if (!testLat(coordinates.latitude) || !testLon(coordinates.longitude)) {
      alert('Please enter valid latitude and longitude values.');
      return
    }
    const coords = await getWeather(coordinates.latitude, coordinates.longitude);
    const { weather } = coords;
    if (weather) {
      setData({
        temp: weather.current_weather.temperature,
        tempUnits: weather.current_weather_units.temperature,
        wind: weather.current_weather.windspeed,
        windUnits: weather.current_weather_units.windspeed,
      })
    }
    if (coords.reason) {
      alert(coords.reason)
    }
    setCoordinates({ latitude: '', longitude: '' });
  }
  return (
    <div className="App">
      <div className='inputs'>
        <input onChange={(e) => { setCoordinates({ ...coordinates, latitude: e.target.value }) }} placeholder='latitude' value={coordinates.latitude}></input>
        <input onChange={(e) => { setCoordinates({ ...coordinates, longitude: e.target.value }) }} placeholder='longitude' value={coordinates.longitude}></input>
        <button onClick={handleCoords}>Search</button>
      </div>
      {data && (<div>
        <div className='temperature'>{data.temp} {data.tempUnits} <span className='us-info'>({data.temp * 2 + 30}°F)</span></div>
        <div className='wind'>{data.wind} {data.windUnits} <span className='us-info'>({(data.wind * 0.621371).toFixed(2)} mph)</span></div>
      </div>)}
    </div>
  );
}

export default App;
