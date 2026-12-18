export interface ClickedLocationInfo {
  lat: number;
  lng: number;
  buildingName?: string;
  placeType?: string;
  address?: string;
  summary?: string;
  loading: boolean;
}

export interface PlaceSearchResult {
  id: string;
  name: string;
  address: string;
  placeType?: string;
  lat: number;
  lng: number;
}

const searchCache = new Map<string, PlaceSearchResult[]>();

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 4500
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchArcGisGeocode(q: string): Promise<PlaceSearchResult[]> {
  try {
    const url = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=${encodeURIComponent(
      q
    )}&f=json&outFields=PlaceName,Place_addr,Type,Country&maxLocations=7&langCode=ZH`;
    const res = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      candidates?: Array<{
        address?: string;
        location?: { x: number; y: number };
        score?: number;
        attributes?: {
          PlaceName?: string;
          Place_addr?: string;
          Type?: string;
          Country?: string;
        };
      }>;
    };

    return (data.candidates ?? [])
      .filter((c) => c.location && Number.isFinite(c.location.y) && Number.isFinite(c.location.x))
      .map((c, idx) => {
        const attrs = c.attributes ?? {};
        const name = attrs.PlaceName || c.address || q;
        const addr = attrs.Place_addr || c.address || '';
        return {
          id: `arcgis-${idx}-${c.location!.y.toFixed(4)}-${c.location!.x.toFixed(4)}`,
          name,
          address: addr,
          placeType: attrs.Type || undefined,
          lat: c.location!.y,
          lng: c.location!.x,
        };
      });
  } catch {
    return [];
  }
}

async function fetchPhotonGeocode(q: string): Promise<PlaceSearchResult[]> {
  try {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6`;
    const res = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      features?: Array<{
        geometry?: { coordinates?: [number, number] };
        properties?: {
          osm_id?: number;
          name?: string;
          country?: string;
          city?: string;
          state?: string;
          osm_value?: string;
        };
      }>;
    };
    return (data.features ?? [])
      .filter((f) => f.geometry?.coordinates && f.geometry.coordinates.length >= 2)
      .map((f, idx) => {
        const p = f.properties ?? {};
        const [lng, lat] = f.geometry!.coordinates!;
        const addr = [p.city, p.state, p.country].filter(Boolean).join(', ');
        return {
          id: `photon-${p.osm_id ?? idx}`,
          name: p.name || addr || q,
          address: addr || p.name || '',
          placeType: p.osm_value ? String(p.osm_value).replace(/_/g, ' ') : undefined,
          lat,
          lng,
        };
      });
  } catch {
    return [];
  }
}

async function fetchNominatim(q: string): Promise<PlaceSearchResult[]> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
      q
    )}&limit=7&addressdetails=1&namedetails=1&accept-language=zh-CN,en`;
    const res = await fetchWithTimeout(url, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as Array<Record<string, unknown>>;

    return data.map((item) => {
      const namedetails = (item.namedetails as Record<string, string> | undefined) ?? {};
      const name =
        namedetails['name:zh'] ||
        String(item.name || '') ||
        namedetails.name ||
        String(item.display_name || '').split(',')[0];
      return {
        id: `osm-${item.place_id}`,
        name,
        address: String(item.display_name || ''),
        placeType: item.type ? String(item.type).replace(/_/g, ' ') : undefined,
        lat: parseFloat(String(item.lat)),
        lng: parseFloat(String(item.lon)),
      };
    });
  } catch {
    return [];
  }
}

interface WikiSearchPage {
  pageid: number;
  title: string;
  index?: number;
  extract?: string;
  coordinates?: Array<{ lat: number; lon: number }>;
  langlinks?: Array<{ lang: string; '*': string }>;
}

async function fetchWikiGeoPlaces(
  q: string
): Promise<{ geoResults: PlaceSearchResult[]; englishTitles: string[] }> {
  try {
    const url = `https://zh.wikipedia.org/w/api.php?action=query&origin=*&format=json&generator=search&gsrsearch=${encodeURIComponent(
      q
    )}&gsrlimit=6&prop=coordinates|langlinks|extracts&exintro=1&explaintext=1&exsentences=2&lllang=en`;
    const res = await fetchWithTimeout(url, {}, 3500);
    if (!res.ok) return { geoResults: [], englishTitles: [] };
    const data = (await res.json()) as {
      query?: { pages?: Record<string, WikiSearchPage> };
    };
    const pages = Object.values(data.query?.pages ?? {}).sort(
      (a, b) => (a.index ?? 99) - (b.index ?? 99)
    );

    const geoResults: PlaceSearchResult[] = [];
    const englishTitles: string[] = [];

    for (const p of pages) {
      const coord = p.coordinates?.[0];
      if (coord && Number.isFinite(coord.lat) && Number.isFinite(coord.lon)) {
        geoResults.push({
          id: `wiki-${p.pageid}`,
          name: p.title,
          address: p.extract?.trim() || '中文维基百科地理词条',
          placeType: '地标 / 百科',
          lat: coord.lat,
          lng: coord.lon,
        });
      }
      const enTitle = p.langlinks?.[0]?.['*'];
      if (enTitle) englishTitles.push(enTitle);
    }

    return { geoResults, englishTitles };
  } catch {
    return { geoResults: [], englishTitles: [] };
  }
}

export async function searchPlacesByKeyword(query: string): Promise<PlaceSearchResult[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const cached = searchCache.get(q.toLowerCase());
  if (cached) return cached;

  const qForOsm = q.replace(/的/g, ' ').replace(/\s+/g, ' ').trim();

  const [arcgisRes, osmRes, photonRes, wikiRes] = await Promise.allSettled([
    fetchArcGisGeocode(qForOsm),
    fetchNominatim(qForOsm),
    fetchPhotonGeocode(qForOsm),
    fetchWikiGeoPlaces(q),
  ]);

  const arcgisResults = arcgisRes.status === 'fulfilled' ? arcgisRes.value : [];
  const osmResults = osmRes.status === 'fulfilled' ? osmRes.value : [];
  const photonResults = photonRes.status === 'fulfilled' ? photonRes.value : [];
  const wikiData =
    wikiRes.status === 'fulfilled' ? wikiRes.value : { geoResults: [], englishTitles: [] };

  let fallbackOsm: PlaceSearchResult[] = [];
  if (
    arcgisResults.length === 0 &&
    osmResults.length === 0 &&
    wikiData.geoResults.length === 0 &&
    wikiData.englishTitles.length > 0
  ) {
    fallbackOsm = await fetchNominatim(wikiData.englishTitles[0]);
  }

  const combined: PlaceSearchResult[] = [];
  const isNearExisting = (lat: number, lng: number) =>
    combined.some((item) => Math.abs(item.lat - lat) < 0.015 && Math.abs(item.lng - lng) < 0.015);

  for (const item of [
    ...arcgisResults,
    ...wikiData.geoResults,
    ...osmResults,
    ...photonResults,
    ...fallbackOsm,
  ]) {
    if (!Number.isFinite(item.lat) || !Number.isFinite(item.lng)) continue;
    if (!isNearExisting(item.lat, item.lng)) {
      combined.push(item);
    }
  }

  const finalResults = combined.slice(0, 8);
  if (finalResults.length > 0) {
    searchCache.set(q.toLowerCase(), finalResults);
  }
  return finalResults;
}

const reverseCache = new Map<string, Omit<ClickedLocationInfo, 'loading'>>();

function cacheKey(lat: number, lng: number): string {
  return `${lat.toFixed(4)},${lng.toFixed(4)}`;
}

async function fetchWikiSummary(wikiTag?: string, fallbackTitle?: string): Promise<string | undefined> {
  try {
    let lang = 'zh';
    let title = fallbackTitle ?? '';
    if (wikiTag && wikiTag.includes(':')) {
      const idx = wikiTag.indexOf(':');
      lang = wikiTag.slice(0, idx);
      title = wikiTag.slice(idx + 1);
    }
    if (!title) return undefined;

    const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      title.replace(/ /g, '_')
    )}`;
    const res = await fetchWithTimeout(url, {}, 3000);
    if (!res.ok) return undefined;
    const data = await res.json();
    if (data.type === 'standard' && typeof data.extract === 'string' && data.extract.trim()) {
      return data.extract.trim();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

interface ArcGisReverseResult {
  buildingName?: string;
  address?: string;
  placeType?: string;
}

async function fetchArcGisReverse(lat: number, lng: number): Promise<ArcGisReverseResult> {
  try {
    const url = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=${lng},${lat}&f=json&langCode=ZH`;
    const res = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } }, 4500);
    if (!res.ok) return {};
    const data = (await res.json()) as {
      address?: {
        Match_addr?: string;
        LongLabel?: string;
        ShortLabel?: string;
        PlaceName?: string;
        Type?: string;
        City?: string;
        Region?: string;
        CountryCode?: string;
      };
    };
    const a = data.address;
    if (!a) return {};
    return {
      buildingName: a.PlaceName || a.ShortLabel || undefined,
      address: a.LongLabel || a.Match_addr || undefined,
      placeType: a.Type || undefined,
    };
  } catch {
    return {};
  }
}

function buildFallbackSummary(
  buildingName: string | undefined,
  placeType: string | undefined,
  address: string | undefined,
  extratags: Record<string, string>
): string | undefined {
  const parts: string[] = [];
  if (extratags.description) {
    parts.push(extratags.description);
  }
  const meta: string[] = [];
  if (placeType) meta.push(`类型：${placeType}`);
  if (extratags.start_date || extratags.year_built) {
    meta.push(`建成年份：${extratags.start_date || extratags.year_built}`);
  }
  if (extratags.architect) meta.push(`建筑师：${extratags.architect}`);
  if (extratags.height) meta.push(`高度：${extratags.height}`);
  if (extratags.length) meta.push(`长度：${extratags.length}`);
  if (extratags.operator) meta.push(`运营/管理：${extratags.operator}`);

  if (meta.length > 0) {
    parts.push(meta.join(' · '));
  }
  if (parts.length === 0 && buildingName && address) {
    return `${buildingName}，位于 ${address}。`;
  }
  return parts.length > 0 ? parts.join('\n') : undefined;
}

export async function reverseLookupLocation(
  lat: number,
  lng: number
): Promise<Omit<ClickedLocationInfo, 'loading'>> {
  const key = cacheKey(lat, lng);
  const cached = reverseCache.get(key);
  if (cached) return cached;

  const osmPromise = fetchWithTimeout(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&extratags=1&namedetails=1&accept-language=zh-CN,en`,
    { headers: { Accept: 'application/json' } },
    4500
  )
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);

  const arcgisPromise = fetchArcGisReverse(lat, lng);

  const [data, arcgis] = await Promise.all([osmPromise, arcgisPromise]);

  const namedetails = ((data?.namedetails as Record<string, string> | undefined) ?? {});
  const extratags = ((data?.extratags as Record<string, string> | undefined) ?? {});
  const addr = ((data?.address as Record<string, string> | undefined) ?? {});

  const buildingNameRaw =
    namedetails['name:zh'] ||
    data?.name ||
    namedetails.name ||
    addr.bridge ||
    addr.man_made ||
    addr.building ||
    addr.landmark ||
    addr.attraction ||
    addr.amenity ||
    addr.tourism ||
    addr.historic ||
    addr.office ||
    addr.university ||
    addr.stadium ||
    addr.leisure ||
    addr.road ||
    arcgis.buildingName ||
    undefined;

  const buildingName = buildingNameRaw ? String(buildingNameRaw) : undefined;

  const placeTypeRaw = data?.type || data?.category || arcgis.placeType || '';
  const placeType = placeTypeRaw ? String(placeTypeRaw).replace(/_/g, ' ') : undefined;

  const shortAddr = [
    addr.house_number && addr.road ? `${addr.house_number} ${addr.road}` : addr.road,
    addr.city || addr.town || addr.village || addr.county,
    addr.state,
    addr.country,
  ]
    .filter(Boolean)
    .join(', ');

  const address =
    shortAddr ||
    (data?.display_name ? String(data.display_name) : undefined) ||
    arcgis.address;

  const isBridgeOrStructure =
    Boolean(extratags.bridge) ||
    data?.type === 'bridge' ||
    data?.category === 'man_made' ||
    Boolean(addr.bridge);

  let summary: string | undefined;
  if (extratags.wikipedia || (buildingName && (data?.category !== 'highway' || isBridgeOrStructure))) {
    summary = await fetchWikiSummary(extratags.wikipedia, buildingName);
  }
  if (!summary) {
    summary = buildFallbackSummary(buildingName, placeType, address, extratags);
  }

  const result: Omit<ClickedLocationInfo, 'loading'> = {
    lat,
    lng,
    buildingName,
    placeType,
    address,
    summary,
  };

  if (buildingName || address) {
    reverseCache.set(key, result);
  }
  return result;
}
