import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Cloud,
  CloudSun,
  Sun,
  CloudRain,
  CloudLightning,
  CloudSnow,
  Wind,
  Droplets,
  Thermometer,
  Sparkles,
  RefreshCw,
  Calendar,
  Clock,
  Compass,
  Shirt,
  Umbrella,
  Moon,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { EventDetails } from '../types';

interface WeatherForecastProps {
  event: EventDetails;
}

interface WeatherData {
  city: string;
  country: string;
  temperature: number; // Celsius
  apparentTemperature: number;
  humidity: number;
  precipitationProbability: number;
  windSpeed: number; // km/h
  weatherCode: number;
  conditionText: string;
  isDay: boolean;
  minTemp: number;
  maxTemp: number;
  hourlyForecast: Array<{
    timeStr: string;
    hour: number;
    temp: number;
    code: number;
    pop: number;
  }>;
  isLive: boolean;
  lastUpdated: string;
}

// Open-Meteo WMO Weather interpretation codes (WW)
function getWeatherInfo(code: number, isDay: boolean = true): { text: string; icon: any; iconColor: string } {
  switch (code) {
    case 0:
      return {
        text: isDay ? 'Cielo Despejado' : 'Noche Despejada y Estrellada',
        icon: isDay ? Sun : Moon,
        iconColor: isDay ? 'text-amber-400' : 'text-amber-200',
      };
    case 1:
    case 2:
      return {
        text: 'Parcialmente Nublado',
        icon: isDay ? CloudSun : Cloud,
        iconColor: 'text-amber-300',
      };
    case 3:
      return {
        text: 'Nublado',
        icon: Cloud,
        iconColor: 'text-purple-200',
      };
    case 45:
    case 48:
      return {
        text: 'Neblina Ligera',
        icon: Wind,
        iconColor: 'text-purple-300',
      };
    case 51:
    case 53:
    case 55:
      return {
        text: 'Llovizna Ligera',
        icon: CloudRain,
        iconColor: 'text-sky-300',
      };
    case 61:
    case 63:
    case 65:
      return {
        text: 'Lluvia Moderada',
        icon: CloudRain,
        iconColor: 'text-sky-400',
      };
    case 71:
    case 73:
    case 75:
      return {
        text: 'Nieve Ligera',
        icon: CloudSnow,
        iconColor: 'text-blue-200',
      };
    case 80:
    case 81:
    case 82:
      return {
        text: 'Chubascos Dispersos',
        icon: CloudRain,
        iconColor: 'text-sky-400',
      };
    case 95:
    case 96:
    case 99:
      return {
        text: 'Tormenta Eléctrica',
        icon: CloudLightning,
        iconColor: 'text-amber-400',
      };
    default:
      return {
        text: 'Clima Agradable',
        icon: CloudSun,
        iconColor: 'text-amber-300',
      };
  }
}

export const WeatherForecast: React.FC<WeatherForecastProps> = ({ event }) => {
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const [loading, setLoading] = useState<boolean>(true);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [selectedZone, setSelectedZone] = useState<string>('Barranquilla (Alto Prado / Norte)');
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Helper to convert C to F
  const formatTemp = (celsius: number) => {
    if (unit === 'F') {
      const f = Math.round((celsius * 9) / 5 + 32);
      return `${f}°F`;
    }
    return `${Math.round(celsius)}°C`;
  };

  const fetchWeather = useCallback(async () => {
    try {
      setError(null);

      // Coordinates specifically for Barranquilla & surrounding event areas
      let lat = 10.9685;
      let lon = -74.7813;
      let cityName = 'Barranquilla, Atlántico';
      let countryName = 'Caribe Colombiano';

      if (selectedZone.includes('Puerto Colombia')) {
        lat = 10.9878;
        lon = -74.9547;
        cityName = 'Puerto Colombia / Corredor Universitario';
      } else if (selectedZone.includes('Gran Malecón')) {
        lat = 10.9982;
        lon = -74.7769;
        cityName = 'Barranquilla (Gran Malecón / Río)';
      } else {
        // Alto Prado / Norte
        lat = 11.0041;
        lon = -74.8070;
        cityName = 'Barranquilla (Alto Prado / Norte)';
      }

      // 1. Forecast API from Open-Meteo with exact Barranquilla coordinates
      const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=America%2FBogota`;

      const weatherRes = await fetch(forecastUrl);

      if (!weatherRes.ok) {
        throw new Error('No se pudo obtener el pronóstico del clima en tiempo real.');
      }

      const raw = await weatherRes.json();

      const current = raw.current || {};
      const daily = raw.daily || {};
      const hourly = raw.hourly || {};

      const currentTemp = current.temperature_2m ?? 28;
      const apparentTemp = current.apparent_temperature ?? (currentTemp + 2);
      const humidity = current.relative_humidity_2m ?? 78;
      const windSpeed = current.wind_speed_10m ?? 18;
      const weatherCode = current.weather_code ?? 1;
      const isDay = current.is_day === 1;
      const minTemp = daily.temperature_2m_min?.[0] ?? 25;
      const maxTemp = daily.temperature_2m_max?.[0] ?? 32;
      const precipProb = daily.precipitation_probability_max?.[0] ?? 10;

      // Extract evening timeline slots for Barranquilla Gala (18:00, 20:00, 22:00, 00:00)
      const now = new Date();
      const currentHour = now.getHours();
      const sampleHours = [18, 20, 22, 0];
      const hourlyList: WeatherData['hourlyForecast'] = [];

      sampleHours.forEach((targetHour) => {
        let index = hourly.time?.findIndex((t: string) => {
          const dateObj = new Date(t);
          return dateObj.getHours() === targetHour;
        });

        if (index === undefined || index === -1) {
          index = (targetHour + 24 - currentHour) % 24;
        }

        const temp = hourly.temperature_2m?.[index] ?? (targetHour >= 22 ? 27 : 29);
        const code = hourly.weather_code?.[index] ?? 1;
        const pop = hourly.precipitation_probability?.[index] ?? precipProb;

        let displayTime = '';
        if (targetHour === 18) displayTime = '6:00 PM (Recepción)';
        else if (targetHour === 20) displayTime = '8:00 PM (Ceremonia)';
        else if (targetHour === 22) displayTime = '10:00 PM (Cena y Brindis)';
        else displayTime = '12:00 AM (Fiesta & Brisa)';

        hourlyList.push({
          timeStr: displayTime,
          hour: targetHour,
          temp,
          code,
          pop,
        });
      });

      const weatherInfo = getWeatherInfo(weatherCode, isDay);

      setWeatherData({
        city: cityName,
        country: countryName,
        temperature: currentTemp,
        apparentTemperature: apparentTemp,
        humidity,
        precipitationProbability: precipProb,
        windSpeed,
        weatherCode,
        conditionText: weatherInfo.text,
        isDay,
        minTemp,
        maxTemp,
        hourlyForecast: hourlyList,
        isLive: true,
        lastUpdated: new Date().toLocaleTimeString('es-CO', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
      setError(null);
    } catch (err: any) {
      console.warn('Weather API load error, using default regional forecast for Barranquilla:', err);
      // Fallback model for Barranquilla's tropical evening
      const defaultWeatherInfo = getWeatherInfo(1, false);
      setWeatherData({
        city: 'Barranquilla (Alto Prado / Norte)',
        country: 'Caribe Colombiano',
        temperature: 28,
        apparentTemperature: 30,
        humidity: 76,
        precipitationProbability: 10,
        windSpeed: 19,
        weatherCode: 1,
        conditionText: 'Cálido Tropical con Brisa Fresca',
        isDay: false,
        minTemp: 25,
        maxTemp: 32,
        hourlyForecast: [
          { timeStr: '6:00 PM (Recepción)', hour: 18, temp: 29, code: 1, pop: 10 },
          { timeStr: '8:00 PM (Ceremonia)', hour: 20, temp: 28, code: 0, pop: 10 },
          { timeStr: '10:00 PM (Cena y Brindis)', hour: 22, temp: 27, code: 0, pop: 5 },
          { timeStr: '12:00 AM (Fiesta & Brisa)', hour: 0, temp: 26, code: 0, pop: 5 },
        ],
        isLive: false,
        lastUpdated: new Date().toLocaleTimeString('es-CO', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedZone]);

  useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    fetchWeather();
  };

  // Weather Advisory specifically for Barranquilla Climate
  const getOutfitAdvisory = () => {
    if (!weatherData) return null;
    const temp = weatherData.temperature;
    const pop = weatherData.precipitationProbability;

    let tempAdvice =
      'Clima tropical cálido en exteriores (~27°C - 30°C) con agradable brisa caribeña. El salón principal cuenta con aire acondicionado de alta potencia: se recomienda vestimenta formal elegante (vestido largo / traje sastre) y chalina o abrigo liviano para el interior.';

    let rainAdvice =
      'Baja probabilidad de lluvia. El recinto cuenta con parqueadero cubierto y servicio de valet parking.';
    if (pop > 35) {
      rainAdvice =
        'Posibilidad de lloviznas pasajeras típicas del Caribe: contaremos con personal de asistencia en la entrada.';
    }

    return { tempAdvice, rainAdvice };
  };

  const advisory = getOutfitAdvisory();
  const currentCondition = weatherData ? getWeatherInfo(weatherData.weatherCode, weatherData.isDay) : null;
  const ConditionIcon = currentCondition?.icon || CloudSun;

  return (
    <motion.div
      initial={{ opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="glass-card-light rounded-3xl p-6 sm:p-8 border-gold-glow relative overflow-hidden shadow-[0_8px_35px_rgba(245,158,11,0.15)] my-10"
    >
      {/* Decorative ambient background */}
      <div className="absolute -right-16 -top-16 w-56 h-56 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -left-16 -bottom-16 w-56 h-56 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-amber-400/25 relative z-10">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-purple-950 shadow-lg shrink-0 border border-amber-200/80">
            <ConditionIcon className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300 bg-purple-950/90 px-2.5 py-0.5 rounded-full border border-amber-400/40">
                Barranquilla, Atlántico • Caribe 🇨🇴
              </span>
              {weatherData?.isLive && (
                <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-400/40">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>En vivo</span>
                </span>
              )}
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mt-1">
              Pronóstico del Clima para el {event.eventDateDisplay}
            </h3>
          </div>
        </div>

        {/* Action Controls: Zone Select, Unit Toggle & Refresh */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {/* Unit Toggle */}
          <div className="flex items-center rounded-xl bg-purple-950/90 p-1 border border-purple-400/40 text-xs font-bold shadow-inner">
            <button
              onClick={() => setUnit('C')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                unit === 'C'
                  ? 'bg-amber-400 text-purple-950 shadow-md font-extrabold'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              °C
            </button>
            <button
              onClick={() => setUnit('F')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                unit === 'F'
                  ? 'bg-amber-400 text-purple-950 shadow-md font-extrabold'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              °F
            </button>
          </div>

          {/* Refresh Button */}
          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            title="Actualizar pronóstico del clima en Barranquilla"
            className="p-2 rounded-xl bg-purple-950/90 hover:bg-purple-900 border border-purple-400/40 text-amber-300 hover:text-white transition-all active:scale-95 shadow-md flex items-center space-x-1.5"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-amber-400' : ''}`} />
            <span className="text-xs font-semibold hidden md:inline">Actualizar</span>
          </button>
        </div>
      </div>

      {/* Barranquilla Sector Quick Tabs */}
      <div className="mt-4 flex flex-wrap items-center gap-2 relative z-10">
        <span className="text-[11px] text-amber-300 font-bold uppercase tracking-wider flex items-center space-x-1 mr-1">
          <Compass className="w-3.5 h-3.5 text-amber-400" />
          <span>Sector:</span>
        </span>
        {[
          'Barranquilla (Alto Prado / Norte)',
          'Barranquilla (Gran Malecón / Río)',
          'Puerto Colombia / Corredor Univ.',
        ].map((zoneName) => (
          <button
            key={zoneName}
            onClick={() => setSelectedZone(zoneName)}
            className={`text-xs px-3 py-1 rounded-xl border transition-all cursor-pointer ${
              selectedZone === zoneName || (zoneName.includes('Alto Prado') && selectedZone.includes('Alto Prado'))
                ? 'bg-amber-400 text-purple-950 font-bold border-amber-300 shadow-md'
                : 'bg-purple-950/70 hover:bg-purple-900 text-purple-200 border-purple-400/30'
            }`}
          >
            {zoneName}
          </button>
        ))}
      </div>

      {/* Main Weather Content */}
      {loading ? (
        <div className="py-12 flex flex-col items-center justify-center space-y-3 text-purple-200">
          <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" />
          <p className="text-xs font-semibold uppercase tracking-wider">
            Consultando estación meteorológica de {event.venueCity}...
          </p>
        </div>
      ) : weatherData ? (
        <div className="mt-6 space-y-6 relative z-10">
          {/* Top highlight metric grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Primary Temp & Condition Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-950/90 via-purple-900/80 to-purple-950/90 border border-amber-400/40 flex items-center justify-between shadow-md">
              <div>
                <span className="text-xs text-amber-300 font-bold uppercase tracking-wider block mb-1">
                  {weatherData.city}, {weatherData.country}
                </span>
                <div className="flex items-baseline space-x-2">
                  <span className="text-4xl sm:text-5xl font-serif font-black text-white drop-shadow">
                    {formatTemp(weatherData.temperature)}
                  </span>
                </div>
                <p className="text-xs text-purple-200 font-semibold mt-1">
                  Sensación térmica: <strong className="text-amber-200">{formatTemp(weatherData.apparentTemperature)}</strong>
                </p>
              </div>

              <div className="text-right flex flex-col items-end">
                <ConditionIcon className={`w-12 h-12 ${currentCondition?.iconColor || 'text-amber-300'} drop-shadow-md mb-1`} />
                <span className="text-xs font-bold text-white text-right max-w-[120px] leading-tight">
                  {weatherData.conditionText}
                </span>
                <span className="text-[11px] text-purple-300 mt-1 font-mono">
                  Min: {formatTemp(weatherData.minTemp)} / Max: {formatTemp(weatherData.maxTemp)}
                </span>
              </div>
            </div>

            {/* Quick stats: Rain & Wind */}
            <div className="grid grid-cols-2 gap-3">
              {/* Rain prob */}
              <div className="p-4 rounded-2xl bg-purple-950/80 border border-purple-400/30 flex flex-col justify-between">
                <div className="flex items-center justify-between text-sky-400">
                  <Droplets className="w-5 h-5" />
                  <span className="text-[10px] uppercase font-bold text-purple-300 tracking-wider">Lluvia</span>
                </div>
                <div className="mt-2">
                  <span className="text-2xl font-bold text-white font-serif">
                    {weatherData.precipitationProbability}%
                  </span>
                  <p className="text-[11px] text-purple-200 font-medium">Probabilidad</p>
                </div>
              </div>

              {/* Humidity */}
              <div className="p-4 rounded-2xl bg-purple-950/80 border border-purple-400/30 flex flex-col justify-between">
                <div className="flex items-center justify-between text-indigo-300">
                  <Thermometer className="w-5 h-5" />
                  <span className="text-[10px] uppercase font-bold text-purple-300 tracking-wider">Humedad</span>
                </div>
                <div className="mt-2">
                  <span className="text-2xl font-bold text-white font-serif">
                    {weatherData.humidity}%
                  </span>
                  <p className="text-[11px] text-purple-200 font-medium">Relativa</p>
                </div>
              </div>

              {/* Wind Speed */}
              <div className="p-4 rounded-2xl bg-purple-950/80 border border-purple-400/30 flex flex-col justify-between col-span-2">
                <div className="flex items-center justify-between text-amber-300">
                  <div className="flex items-center space-x-2">
                    <Wind className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-white">Viento y Brisa Nocturna</span>
                  </div>
                  <span className="text-xs font-bold text-amber-300">{weatherData.windSpeed} km/h</span>
                </div>
                <p className="text-[11px] text-purple-200 mt-1">
                  Brisa suave y favorable para eventos en recinto cerrado y jardín exterior.
                </p>
              </div>
            </div>

            {/* Smart Dress Code & Weather Tips */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-purple-950/90 to-purple-950/90 border border-amber-400/50 flex flex-col justify-between shadow-md">
              <div>
                <div className="flex items-center space-x-2 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2">
                  <Shirt className="w-4 h-4 text-amber-400" />
                  <span>Recomendación de Vestimenta</span>
                </div>
                <p className="text-xs text-purple-100 leading-relaxed font-medium">
                  {advisory?.tempAdvice}
                </p>
              </div>

              <div className="mt-3 pt-3 border-t border-purple-400/30 flex items-start space-x-2 text-xs text-purple-200">
                <Umbrella className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-[11px] leading-snug">{advisory?.rainAdvice}</span>
              </div>
            </div>
          </div>

          {/* Evening Timeline Weather Breakdown */}
          <div className="p-4 sm:p-5 rounded-2xl bg-purple-950/70 border border-purple-400/30">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Evolución del Clima Durante la Noche de Gala</span>
              </div>
              <span className="text-[11px] text-purple-300 font-medium">
                Inicio: {event.eventTimeDisplay}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {weatherData.hourlyForecast.map((hourSlot, idx) => {
                const hourInfo = getWeatherInfo(hourSlot.code, hourSlot.hour < 19 && hourSlot.hour >= 6);
                const HourIcon = hourInfo.icon;
                return (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-purple-900/60 border border-purple-400/30 text-center hover:border-amber-400/60 transition-colors"
                  >
                    <span className="text-xs font-bold text-white block mb-1">
                      {hourSlot.timeStr}
                    </span>
                    <div className="my-2 flex justify-center">
                      <HourIcon className={`w-6 h-6 ${hourInfo.iconColor}`} />
                    </div>
                    <div className="text-lg font-serif font-bold text-amber-300">
                      {formatTemp(hourSlot.temp)}
                    </div>
                    <div className="text-[10px] text-purple-200 mt-1 flex items-center justify-center space-x-1">
                      <Droplets className="w-2.5 h-2.5 text-sky-400" />
                      <span>{hourSlot.pop}% lluvia</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Info note */}
          <div className="flex items-center justify-between text-[11px] text-purple-300/80 px-1 pt-1">
            <div className="flex items-center space-x-1.5">
              <Info className="w-3.5 h-3.5 text-amber-400/70" />
              <span>Pronóstico meteorológico sincronizado para el recinto del evento en {event.venueCity}.</span>
            </div>
            {weatherData.lastUpdated && (
              <span>Actualizado: {weatherData.lastUpdated}</span>
            )}
          </div>
        </div>
      ) : (
        <div className="py-6 text-center text-xs text-purple-300">
          No se pudo cargar el pronóstico. Por favor intenta de nuevo.
        </div>
      )}
    </motion.div>
  );
};
