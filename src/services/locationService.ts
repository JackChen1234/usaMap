import type { UserLocation } from '../types/map';

function getBrowserPosition(timeoutMs = 3500): Promise<UserLocation> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation unavailable'));
      return;
    }

    let settled = false;
    const hardTimer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error('Geolocation timeout'));
      }
    }, timeoutMs);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (settled) return;
        settled = true;
        clearTimeout(hardTimer);
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          source: 'gps',
        });
      },
      (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(hardTimer);
        reject(err);
      },
      {
        enableHighAccuracy: false,
        timeout: timeoutMs,
        maximumAge: 60_000,
      }
    );
  });
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 4500): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

async function getIpLocation(): Promise<UserLocation> {
  // Primary IP geolocation provider
  try {
    const data = await fetchJsonWithTimeout<{
      latitude?: string | number;
      longitude?: string | number;
      city?: string;
      country?: string;
    }>('https://get.geojs.io/v1/ip/geo.json');
    const lat = Number(data.latitude);
    const lng = Number(data.longitude);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return {
        lat,
        lng,
        source: 'ip',
        city: data.city,
        country: data.country,
      };
    }
  } catch {
    // Fall through to backup provider
  }

  // Backup IP geolocation provider
  const data = await fetchJsonWithTimeout<{
    success?: boolean;
    latitude?: number;
    longitude?: number;
    city?: string;
    country?: string;
  }>('https://ipwho.is/');

  if (data.success !== false && Number.isFinite(data.latitude) && Number.isFinite(data.longitude)) {
    return {
      lat: data.latitude!,
      lng: data.longitude!,
      source: 'ip',
      city: data.city,
      country: data.country,
    };
  }

  throw new Error('Unable to determine location');
}

/**
 * Resolve current user location quickly:
 * runs browser geolocation (with a hard timeout guard) in parallel with IP geolocation,
 * preferring GPS if it responds within 1.5s, otherwise returning IP location immediately.
 */
export async function getCurrentLocation(): Promise<UserLocation> {
  const gpsPromise = getBrowserPosition(3500).catch(() => null);
  const ipPromise = getIpLocation().catch(() => null);

  // Give GPS a brief head start; if it doesn't resolve in 1.5s, use IP immediately
  const quickGps = await Promise.race([
    gpsPromise,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
  ]);
  if (quickGps) return quickGps;

  const [ipLoc, gpsLoc] = await Promise.all([
    ipPromise,
    Promise.race([
      gpsPromise,
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 300)),
    ]),
  ]);

  if (gpsLoc) return gpsLoc;
  if (ipLoc) return ipLoc;

  // Final wait for GPS if IP failed
  const lateGps = await gpsPromise;
  if (lateGps) return lateGps;

  throw new Error('无法获取当前位置，请检查定位权限或网络连接');
}
