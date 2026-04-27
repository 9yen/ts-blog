import { WeatherSnapshot } from '../models/WeatherSnapshot';

const DEFAULT_LOCATION = {
  locationName: process.env.WEATHER_LOCATION_NAME || 'Auckland, New Zealand',
  latitude: Number(process.env.WEATHER_LATITUDE || -36.8485),
  longitude: Number(process.env.WEATHER_LONGITUDE || 174.7633),
};

const weatherCodeSummaries: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail',
};

interface OpenMeteoResponse {
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    wind_speed_10m: number;
    weather_code: number;
  };
}

export async function syncWeatherSnapshot() {
  const params = new URLSearchParams({
    latitude: String(DEFAULT_LOCATION.latitude),
    longitude: String(DEFAULT_LOCATION.longitude),
    current: 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m',
    timezone: 'Pacific/Auckland',
  });

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`Weather sync failed with status ${response.status}`);
  }

  const data = (await response.json()) as OpenMeteoResponse;
  const weatherCode = data.current.weather_code;

  return WeatherSnapshot.create({
    ...DEFAULT_LOCATION,
    temperature: data.current.temperature_2m,
    apparentTemperature: data.current.apparent_temperature,
    windSpeed: data.current.wind_speed_10m,
    weatherCode,
    summary: weatherCodeSummaries[weatherCode] || 'Weather update',
    observedAt: new Date(data.current.time),
  });
}

export async function getLatestWeatherSnapshot() {
  return WeatherSnapshot.findOne().sort({ observedAt: -1, createdAt: -1 });
}

export function startDailyWeatherSync() {
  syncWeatherSnapshot().catch((error) => {
    console.error('Initial weather sync failed:', error);
  });

  setInterval(() => {
    syncWeatherSnapshot().catch((error) => {
      console.error('Scheduled weather sync failed:', error);
    });
  }, 24 * 60 * 60 * 1000);
}
