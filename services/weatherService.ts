
import { WeatherData } from '../types';

export const fetchWeather = async (lat: number, lon: number): Promise<WeatherData> => {
  console.log(`Fetching weather for lat: ${lat}, lon: ${lon}`);

  // Mocking API call
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        temp: 22,
        description: 'Clear sky',
        icon: '01d',
      });
    }, 1000);
  });
};
