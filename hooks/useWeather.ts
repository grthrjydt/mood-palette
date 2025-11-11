
import { useState, useEffect } from 'react';
import { WeatherData } from '../types';
import { fetchWeather } from '../services/weatherService';

const useWeather = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const getWeather = () => {
      setLoading(true);
      setError(null);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const data = await fetchWeather(position.coords.latitude, position.coords.longitude);
            setWeather(data);
          } catch (err) {
            setError('날씨 정보를 가져올 수 없습니다.');
          } finally {
            setLoading(false);
          }
        },
        () => {
          setError('위치 정보 접근이 거부되었습니다.');
          setLoading(false);
        }
      );
    };

    getWeather();
  }, []);

  return { weather, loading, error };
};

export default useWeather;
