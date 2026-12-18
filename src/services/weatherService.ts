export interface WeatherInfo {
  temperatureC: number;
  apparentTempC: number;
  humidity: number;
  windSpeedKmh: number;
  weatherCode: number;
  conditionText: string;
  conditionEmoji: string;
  isDay: boolean;
  localTimeStr: string;
  timezone: string;
}

interface CachedWeather {
  data: WeatherInfo;
  expiresAt: number;
}

const weatherCache = new Map<string, CachedWeather>();
const CACHE_TTL_MS = 5 * 60 * 1000;

function decodeWmoWeather(code: number, isDay: boolean): { text: string; emoji: string } {
  if (code === 0) return { text: '晴朗', emoji: isDay ? '☀️' : '🌙' };
  if (code === 1) return { text: '大部晴朗', emoji: isDay ? '🌤️' : '🌙' };
  if (code === 2) return { text: '多云', emoji: '⛅' };
  if (code === 3) return { text: '阴天', emoji: '☁️' };
  if (code === 45 || code === 48) return { text: '有雾', emoji: '🌫️' };
  if (code >= 51 && code <= 57) return { text: '毛毛雨', emoji: '🌦️' };
  if (code >= 61 && code <= 65) return { text: code === 65 ? '大雨' : '小到中雨', emoji: '🌧️' };
  if (code === 66 || code === 67) return { text: '冻雨', emoji: '🌨️' };
  if (code >= 71 && code <= 77) return { text: '降雪', emoji: '❄️' };
  if (code >= 80 && code <= 82) return { text: '阵雨', emoji: '🌦️' };
  if (code === 85 || code === 86) return { text: '阵雪', emoji: '❄️' };
  if (code >= 95 && code <= 99) return { text: '雷暴', emoji: '⛈️' };
  return { text: '多云', emoji: '⛅' };
}

function formatLocalTime(timezone: string): string {
  try {
    return new Date().toLocaleTimeString('zh-CN', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch {
    return '';
  }
}

export async function fetchWeather(lat: number, lng: number): Promise<WeatherInfo | null> {
  const key = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  const cached = weatherCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(
      4
    )}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&timezone=auto`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) return null;

    const json = (await res.json()) as {
      timezone?: string;
      current?: {
        temperature_2m?: number;
        apparent_temperature?: number;
        relative_humidity_2m?: number;
        wind_speed_10m?: number;
        weather_code?: number;
        is_day?: number;
      };
    };

    const cur = json.current;
    if (!cur || typeof cur.temperature_2m !== 'number') return null;

    const isDay = cur.is_day !== 0;
    const code = cur.weather_code ?? 0;
    const { text, emoji } = decodeWmoWeather(code, isDay);
    const tz = json.timezone || 'UTC';

    const info: WeatherInfo = {
      temperatureC: Math.round(cur.temperature_2m),
      apparentTempC: Math.round(cur.apparent_temperature ?? cur.temperature_2m),
      humidity: Math.round(cur.relative_humidity_2m ?? 0),
      windSpeedKmh: Math.round(cur.wind_speed_10m ?? 0),
      weatherCode: code,
      conditionText: text,
      conditionEmoji: emoji,
      isDay,
      timezone: tz,
      localTimeStr: formatLocalTime(tz),
    };

    weatherCache.set(key, { data: info, expiresAt: Date.now() + CACHE_TTL_MS });
    return info;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export interface GlobalCityWeather {
  nameZh: string;
  lat: number;
  lng: number;
  temperatureC: number;
  windSpeedKmh: number;
  conditionText: string;
  conditionEmoji: string;
}

const GLOBAL_WEATHER_HUBS: Array<{ nameZh: string; lat: number; lng: number }> = [
  { nameZh: '北京', lat: 39.9042, lng: 116.4074 },
  { nameZh: '上海', lat: 31.2304, lng: 121.4737 },
  { nameZh: '香港', lat: 22.3193, lng: 114.1694 },
  { nameZh: '东京', lat: 35.6762, lng: 139.6503 },
  { nameZh: '首尔', lat: 37.5665, lng: 126.978 },
  { nameZh: '新加坡', lat: 1.3521, lng: 103.8198 },
  { nameZh: '曼谷', lat: 13.7563, lng: 100.5018 },
  { nameZh: '新德里', lat: 28.6139, lng: 77.209 },
  { nameZh: '迪拜', lat: 25.2048, lng: 55.2708 },
  { nameZh: '利雅得', lat: 24.7136, lng: 46.6753 },
  { nameZh: '莫斯科', lat: 55.7558, lng: 37.6173 },
  { nameZh: '伦敦', lat: 51.5074, lng: -0.1278 },
  { nameZh: '巴黎', lat: 48.8566, lng: 2.3522 },
  { nameZh: '柏林', lat: 52.52, lng: 13.405 },
  { nameZh: '马德里', lat: 40.4168, lng: -3.7038 },
  { nameZh: '罗马', lat: 41.9028, lng: 12.4964 },
  { nameZh: '纽约', lat: 40.7128, lng: -74.006 },
  { nameZh: '洛杉矶', lat: 34.0522, lng: -118.2437 },
  { nameZh: '芝加哥', lat: 41.8781, lng: -87.6298 },
  { nameZh: '多伦多', lat: 43.6532, lng: -79.3832 },
  { nameZh: '墨西哥城', lat: 19.4326, lng: -99.1332 },
  { nameZh: '圣保罗', lat: -23.5505, lng: -46.6333 },
  { nameZh: '布宜诺斯艾利斯', lat: -34.6037, lng: -58.3816 },
  { nameZh: '开罗', lat: 30.0444, lng: 31.2357 },
  { nameZh: '内罗毕', lat: -1.2921, lng: 36.8219 },
  { nameZh: '约翰内斯堡', lat: -26.2041, lng: 28.0473 },
  { nameZh: '悉尼', lat: -33.8688, lng: 151.2093 },
  { nameZh: '奥克兰', lat: -36.8485, lng: 174.7633 },
];

let globalCitiesCache: { data: GlobalCityWeather[]; expiresAt: number } | null = null;

export async function fetchGlobalCitiesWeather(): Promise<GlobalCityWeather[]> {
  if (globalCitiesCache && globalCitiesCache.expiresAt > Date.now()) {
    return globalCitiesCache.data;
  }

  const lats = GLOBAL_WEATHER_HUBS.map((c) => c.lat.toFixed(3)).join(',');
  const lngs = GLOBAL_WEATHER_HUBS.map((c) => c.lng.toFixed(3)).join(',');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=temperature_2m,weather_code,wind_speed_10m,is_day`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) return [];

    const json = (await res.json()) as Array<{
      current?: {
        temperature_2m?: number;
        weather_code?: number;
        wind_speed_10m?: number;
        is_day?: number;
      };
    }>;

    if (!Array.isArray(json)) return [];

    const results: GlobalCityWeather[] = [];
    for (let i = 0; i < GLOBAL_WEATHER_HUBS.length && i < json.length; i++) {
      const cur = json[i]?.current;
      if (!cur || typeof cur.temperature_2m !== 'number') continue;
      const isDay = cur.is_day !== 0;
      const { text, emoji } = decodeWmoWeather(cur.weather_code ?? 0, isDay);
      results.push({
        nameZh: GLOBAL_WEATHER_HUBS[i].nameZh,
        lat: GLOBAL_WEATHER_HUBS[i].lat,
        lng: GLOBAL_WEATHER_HUBS[i].lng,
        temperatureC: Math.round(cur.temperature_2m),
        windSpeedKmh: Math.round(cur.wind_speed_10m ?? 0),
        conditionText: text,
        conditionEmoji: emoji,
      });
    }

    globalCitiesCache = { data: results, expiresAt: Date.now() + CACHE_TTL_MS };
    return results;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchRainViewerRadarTileUrl(): Promise<{
  tileUrl: string;
  timestamp: number;
} | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch('https://api.rainviewer.com/public/weather-maps.json', {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) return null;

    const json = (await res.json()) as {
      host?: string;
      radar?: {
        past?: Array<{ time: number; path: string }>;
        nowcast?: Array<{ time: number; path: string }>;
      };
    };

    const host = json.host || 'https://tilecache.rainviewer.com';
    const frames = json.radar?.past ?? [];
    const latest = frames[frames.length - 1] ?? json.radar?.nowcast?.[0];
    if (!latest?.path) return null;

    return {
      tileUrl: `${host}${latest.path}/256/{z}/{x}/{y}/2/1_1.png`,
      timestamp: latest.time,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
