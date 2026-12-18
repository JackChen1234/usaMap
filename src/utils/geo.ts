import { feature, merge } from 'topojson-client';
import type { Topology, GeometryCollection, Polygon, MultiPolygon } from 'topojson-specification';
import statesAtlas from 'us-atlas/states-10m.json';
import countriesAtlas from 'world-atlas/countries-50m.json';
import { US_STATES } from '../data/states';
import { CONTINENTS, MAJOR_WORLD_CITIES, WORLD_CAPITALS } from '../data/worldGeoData';
import type { MapEntity } from '../types/map';

export function getDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getNearbyEntities(
  target: MapEntity,
  allEntities: MapEntity[],
  radiusKm = 55,
  limit = 6
): Array<{ entity: MapEntity; distanceKm: number }> {
  return allEntities
    .filter((e) => e.id !== target.id)
    .map((e) => ({
      entity: e,
      distanceKm: getDistanceKm(target.lat, target.lng, e.lat, e.lng),
    }))
    .filter((item) => item.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

export function getSharedVenueEntities(
  target: MapEntity,
  allEntities: MapEntity[]
): MapEntity[] {
  return allEntities.filter(
    (e) =>
      e.id !== target.id &&
      (e.venueOrHQ.toLowerCase() === target.venueOrHQ.toLowerCase() ||
        getDistanceKm(target.lat, target.lng, e.lat, e.lng) < 0.45)
  );
}

export function createArcGeoJSON(
  from: [number, number],
  to: [number, number],
  steps = 48
): GeoJSON.FeatureCollection {
  const coords: [number, number][] = [];
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const dist = Math.sqrt(dx * dx + dy * dy);
  const arcHeight = Math.min(dist * 0.18, 6);

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lng = from[0] + dx * t;
    const lat = from[1] + dy * t + Math.sin(t * Math.PI) * arcHeight;
    coords.push([lng, lat]);
  }

  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: coords,
        },
        properties: {},
      },
    ],
  };
}

export function entitiesToGeoJSON(entities: MapEntity[]): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: entities.map((e) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [e.lng, e.lat],
      },
      properties: {
        id: e.id,
        nameZh: e.nameZh,
        nameEn: e.nameEn,
        shortName: e.shortName,
        category: e.category,
        color: e.color,
        city: e.city,
        stateCode: e.stateCode,
      },
    })),
  };
}

let cachedCountriesGeoJSON: GeoJSON.FeatureCollection | null = null;

export function getCountriesGeoJSON(): GeoJSON.FeatureCollection {
  if (cachedCountriesGeoJSON) return cachedCountriesGeoJSON;
  const topology = countriesAtlas as unknown as Topology<{
    countries: GeometryCollection<{ name: string }>;
  }>;
  cachedCountriesGeoJSON = feature(
    topology,
    topology.objects.countries
  ) as GeoJSON.FeatureCollection;
  return cachedCountriesGeoJSON;
}

const COUNTRY_ID_TO_CONTINENT: Record<string, string> = {
  // North America
  '028': 'north-america', '044': 'north-america', '052': 'north-america', '060': 'north-america',
  '084': 'north-america', '092': 'north-america',
  '124': 'north-america', '136': 'north-america', '188': 'north-america', '192': 'north-america',
  '212': 'north-america', '214': 'north-america', '222': 'north-america', '304': 'north-america',
  '308': 'north-america', '320': 'north-america', '332': 'north-america', '340': 'north-america',
  '388': 'north-america', '484': 'north-america', '500': 'north-america', '531': 'north-america',
  '533': 'north-america', '534': 'north-america', '558': 'north-america', '591': 'north-america',
  '630': 'north-america', '652': 'north-america', '659': 'north-america', '660': 'north-america',
  '662': 'north-america', '663': 'north-america', '666': 'north-america', '670': 'north-america',
  '780': 'north-america', '796': 'north-america', '840': 'north-america', '850': 'north-america',
  // South America
  '032': 'south-america', '068': 'south-america', '076': 'south-america', '152': 'south-america',
  '170': 'south-america', '218': 'south-america', '238': 'south-america', '254': 'south-america',
  '328': 'south-america', '600': 'south-america', '604': 'south-america', '740': 'south-america',
  '858': 'south-america', '862': 'south-america',
  // Europe
  '008': 'europe', '020': 'europe', '040': 'europe', '056': 'europe', '070': 'europe',
  '100': 'europe', '112': 'europe', '191': 'europe', '203': 'europe', '208': 'europe',
  '233': 'europe', '234': 'europe', '246': 'europe', '248': 'europe', '250': 'europe', '276': 'europe',
  '292': 'europe', '300': 'europe', '336': 'europe', '348': 'europe', '352': 'europe',
  '372': 'europe', '380': 'europe', '428': 'europe', '438': 'europe', '440': 'europe',
  '442': 'europe', '470': 'europe', '492': 'europe', '498': 'europe', '499': 'europe',
  '528': 'europe', '578': 'europe', '616': 'europe', '620': 'europe', '642': 'europe',
  '643': 'europe', '674': 'europe', '688': 'europe', '703': 'europe', '705': 'europe',
  '724': 'europe', '752': 'europe', '756': 'europe', '804': 'europe', '807': 'europe',
  '826': 'europe', '831': 'europe', '832': 'europe', '833': 'europe',
  // Asia
  '004': 'asia', '031': 'asia', '048': 'asia', '050': 'asia', '051': 'asia', '064': 'asia',
  '086': 'asia', '096': 'asia', '104': 'asia', '116': 'asia', '144': 'asia', '156': 'asia', '158': 'asia',
  '196': 'asia', '268': 'asia', '275': 'asia', '344': 'asia', '356': 'asia', '360': 'asia',
  '364': 'asia', '368': 'asia', '376': 'asia', '392': 'asia', '398': 'asia', '400': 'asia',
  '408': 'asia', '410': 'asia', '414': 'asia', '417': 'asia', '418': 'asia', '422': 'asia',
  '446': 'asia', '458': 'asia', '462': 'asia', '496': 'asia', '512': 'asia', '524': 'asia',
  '586': 'asia', '608': 'asia', '626': 'asia', '634': 'asia', '682': 'asia', '702': 'asia',
  '704': 'asia', '760': 'asia', '762': 'asia', '764': 'asia', '784': 'asia', '792': 'asia',
  '795': 'asia', '860': 'asia', '887': 'asia',
  // Africa
  '012': 'africa', '024': 'africa', '072': 'africa', '108': 'africa', '120': 'africa',
  '132': 'africa', '140': 'africa', '148': 'africa', '174': 'africa', '178': 'africa',
  '180': 'africa', '204': 'africa', '226': 'africa', '231': 'africa', '232': 'africa',
  '262': 'africa', '266': 'africa', '270': 'africa', '288': 'africa', '324': 'africa',
  '384': 'africa', '404': 'africa', '426': 'africa', '430': 'africa', '434': 'africa',
  '450': 'africa', '454': 'africa', '466': 'africa', '478': 'africa', '480': 'africa',
  '504': 'africa', '508': 'africa', '516': 'africa', '562': 'africa', '566': 'africa',
  '624': 'africa', '646': 'africa', '654': 'africa', '678': 'africa', '686': 'africa',
  '690': 'africa', '694': 'africa', '706': 'africa', '710': 'africa', '716': 'africa',
  '728': 'africa', '729': 'africa', '732': 'africa', '748': 'africa', '768': 'africa',
  '788': 'africa', '800': 'africa', '818': 'africa', '834': 'africa', '854': 'africa',
  '894': 'africa',
  // Oceania
  '016': 'oceania', '036': 'oceania', '090': 'oceania', '184': 'oceania', '242': 'oceania',
  '258': 'oceania', '296': 'oceania', '316': 'oceania', '520': 'oceania', '540': 'oceania',
  '548': 'oceania', '554': 'oceania', '570': 'oceania', '574': 'oceania', '580': 'oceania',
  '583': 'oceania', '584': 'oceania', '585': 'oceania', '598': 'oceania', '612': 'oceania',
  '776': 'oceania', '798': 'oceania', '876': 'oceania', '882': 'oceania',
  // Antarctica
  '010': 'antarctica', '239': 'antarctica', '260': 'antarctica', '334': 'antarctica',
};

const COUNTRY_NAME_TO_CONTINENT: Record<string, string> = {
  Kosovo: 'europe',
  'N. Cyprus': 'asia',
  Somaliland: 'africa',
  'Indian Ocean Ter.': 'asia',
  'Ashmore and Cartier Is.': 'oceania',
  'Siachen Glacier': 'asia',
};

let cachedContinentBoundariesGeoJSON: GeoJSON.FeatureCollection | null = null;

export function getContinentBoundariesGeoJSON(): GeoJSON.FeatureCollection {
  if (cachedContinentBoundariesGeoJSON) return cachedContinentBoundariesGeoJSON;
  const topology = countriesAtlas as unknown as Topology<{
    countries: GeometryCollection<{ name: string }>;
  }>;

  const grouped = new Map<string, Array<Polygon | MultiPolygon>>();
  for (const c of CONTINENTS) {
    grouped.set(c.id, []);
  }

  for (const geom of topology.objects.countries.geometries) {
    if (geom.type !== 'Polygon' && geom.type !== 'MultiPolygon') continue;
    const idStr = geom.id !== undefined ? String(geom.id).padStart(3, '0') : '';
    const name = geom.properties?.name ?? '';
    const continentId = COUNTRY_ID_TO_CONTINENT[idStr] ?? COUNTRY_NAME_TO_CONTINENT[name];
    if (continentId && grouped.has(continentId)) {
      grouped.get(continentId)!.push(geom as Polygon | MultiPolygon);
    }
  }

  const features: GeoJSON.Feature[] = [];
  for (const c of CONTINENTS) {
    const geoms = grouped.get(c.id);
    if (!geoms || geoms.length === 0) continue;
    const merged = merge(topology, geoms);
    features.push({
      type: 'Feature',
      geometry: merged,
      properties: {
        id: c.id,
        nameZh: c.nameZh,
        nameEn: c.nameEn,
      },
    });
  }

  cachedContinentBoundariesGeoJSON = {
    type: 'FeatureCollection',
    features,
  };
  return cachedContinentBoundariesGeoJSON;
}

let cachedStatesGeoJSON: GeoJSON.FeatureCollection | null = null;

export function getStatesGeoJSON(): GeoJSON.FeatureCollection {
  if (cachedStatesGeoJSON) return cachedStatesGeoJSON;
  const topology = statesAtlas as unknown as Topology<{
    states: GeometryCollection<{ name: string }>;
  }>;
  const geojson = feature(topology, topology.objects.states) as GeoJSON.FeatureCollection;
  const stateByFips = new Map(US_STATES.map((s) => [s.fips, s]));

  cachedStatesGeoJSON = {
    type: 'FeatureCollection',
    features: geojson.features.map((f) => {
      const idStr = String(f.id ?? '').padStart(2, '0');
      const info = stateByFips.get(idStr);
      return {
        ...f,
        properties: {
          ...f.properties,
          fips: idStr,
          code: info?.code ?? '',
          nameZh: info?.nameZh ?? (f.properties?.name as string) ?? '',
          nameEn: info?.nameEn ?? (f.properties?.name as string) ?? '',
        },
      };
    }),
  };

  return cachedStatesGeoJSON;
}

export function getStateLabelsGeoJSON(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: US_STATES.map((s) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [s.lng, s.lat],
      },
      properties: {
        fips: s.fips,
        code: s.code,
        nameZh: s.nameZh,
        nameEn: s.nameEn,
      },
    })),
  };
}

export function getContinentsGeoJSON(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: CONTINENTS.map((c) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [c.lng, c.lat],
      },
      properties: {
        id: c.id,
        nameZh: c.nameZh,
        nameEn: c.nameEn,
      },
    })),
  };
}

const COUNTRY_ID_TO_INFO: Record<string, { zh: string; iso2: string }> = {
  // Africa
  '012': { zh: '阿尔及利亚', iso2: 'dz' }, '024': { zh: '安哥拉', iso2: 'ao' },
  '072': { zh: '博茨瓦纳', iso2: 'bw' }, '108': { zh: '布隆迪', iso2: 'bi' },
  '120': { zh: '喀麦隆', iso2: 'cm' }, '132': { zh: '佛得角', iso2: 'cv' },
  '140': { zh: '中非', iso2: 'cf' }, '148': { zh: '乍得', iso2: 'td' },
  '174': { zh: '科摩罗', iso2: 'km' }, '178': { zh: '刚果（布）', iso2: 'cg' },
  '180': { zh: '刚果（金）', iso2: 'cd' }, '204': { zh: '贝宁', iso2: 'bj' },
  '226': { zh: '赤道几内亚', iso2: 'gq' }, '231': { zh: '埃塞俄比亚', iso2: 'et' },
  '232': { zh: '厄立特里亚', iso2: 'er' }, '262': { zh: '吉布提', iso2: 'dj' },
  '266': { zh: '加蓬', iso2: 'ga' }, '270': { zh: '冈比亚', iso2: 'gm' },
  '288': { zh: '加纳', iso2: 'gh' }, '324': { zh: '几内亚', iso2: 'gn' },
  '384': { zh: '科特迪瓦', iso2: 'ci' }, '404': { zh: '肯尼亚', iso2: 'ke' },
  '426': { zh: '莱索托', iso2: 'ls' }, '430': { zh: '利比里亚', iso2: 'lr' },
  '434': { zh: '利比亚', iso2: 'ly' }, '450': { zh: '马达加斯加', iso2: 'mg' },
  '454': { zh: '马拉维', iso2: 'mw' }, '466': { zh: '马里', iso2: 'ml' },
  '478': { zh: '毛里塔尼亚', iso2: 'mr' }, '480': { zh: '毛里求斯', iso2: 'mu' },
  '504': { zh: '摩洛哥', iso2: 'ma' }, '508': { zh: '莫桑比克', iso2: 'mz' },
  '516': { zh: '纳米比亚', iso2: 'na' }, '562': { zh: '尼日尔', iso2: 'ne' },
  '566': { zh: '尼日利亚', iso2: 'ng' }, '624': { zh: '几内亚比绍', iso2: 'gw' },
  '646': { zh: '卢旺达', iso2: 'rw' }, '654': { zh: '圣赫勒拿', iso2: 'sh' },
  '678': { zh: '圣多美和普林西比', iso2: 'st' }, '686': { zh: '塞内加尔', iso2: 'sn' },
  '690': { zh: '塞舌尔', iso2: 'sc' }, '694': { zh: '塞拉利昂', iso2: 'sl' },
  '706': { zh: '索马里', iso2: 'so' }, '710': { zh: '南非', iso2: 'za' },
  '716': { zh: '津巴布韦', iso2: 'zw' }, '728': { zh: '南苏丹', iso2: 'ss' },
  '729': { zh: '苏丹', iso2: 'sd' }, '732': { zh: '西撒哈拉', iso2: 'eh' },
  '748': { zh: '斯威士兰', iso2: 'sz' }, '768': { zh: '多哥', iso2: 'tg' },
  '788': { zh: '突尼斯', iso2: 'tn' }, '800': { zh: '乌干达', iso2: 'ug' },
  '818': { zh: '埃及', iso2: 'eg' }, '834': { zh: '坦桑尼亚', iso2: 'tz' },
  '854': { zh: '布基纳法索', iso2: 'bf' }, '894': { zh: '赞比亚', iso2: 'zm' },
  // Asia
  '004': { zh: '阿富汗', iso2: 'af' }, '031': { zh: '阿塞拜疆', iso2: 'az' },
  '048': { zh: '巴林', iso2: 'bh' }, '050': { zh: '孟加拉国', iso2: 'bd' },
  '051': { zh: '亚美尼亚', iso2: 'am' }, '064': { zh: '不丹', iso2: 'bt' },
  '086': { zh: '英属印度洋领地', iso2: 'io' }, '096': { zh: '文莱', iso2: 'bn' },
  '104': { zh: '缅甸', iso2: 'mm' }, '116': { zh: '柬埔寨', iso2: 'kh' },
  '144': { zh: '斯里兰卡', iso2: 'lk' }, '156': { zh: '中国', iso2: 'cn' },
  '158': { zh: '中国台湾', iso2: 'tw' }, '196': { zh: '塞浦路斯', iso2: 'cy' },
  '268': { zh: '格鲁吉亚', iso2: 'ge' }, '275': { zh: '巴勒斯坦', iso2: 'ps' },
  '344': { zh: '中国香港', iso2: 'hk' }, '356': { zh: '印度', iso2: 'in' },
  '360': { zh: '印度尼西亚', iso2: 'id' }, '364': { zh: '伊朗', iso2: 'ir' },
  '368': { zh: '伊拉克', iso2: 'iq' }, '376': { zh: '以色列', iso2: 'il' },
  '392': { zh: '日本', iso2: 'jp' }, '398': { zh: '哈萨克斯坦', iso2: 'kz' },
  '400': { zh: '约旦', iso2: 'jo' }, '408': { zh: '朝鲜', iso2: 'kp' },
  '410': { zh: '韩国', iso2: 'kr' }, '414': { zh: '科威特', iso2: 'kw' },
  '417': { zh: '吉尔吉斯斯坦', iso2: 'kg' }, '418': { zh: '老挝', iso2: 'la' },
  '422': { zh: '黎巴嫩', iso2: 'lb' }, '446': { zh: '中国澳门', iso2: 'mo' },
  '458': { zh: '马来西亚', iso2: 'my' }, '462': { zh: '马尔代夫', iso2: 'mv' },
  '496': { zh: '蒙古', iso2: 'mn' }, '512': { zh: '阿曼', iso2: 'om' },
  '524': { zh: '尼泊尔', iso2: 'np' }, '586': { zh: '巴基斯坦', iso2: 'pk' },
  '608': { zh: '菲律宾', iso2: 'ph' }, '626': { zh: '东帝汶', iso2: 'tl' },
  '634': { zh: '卡塔尔', iso2: 'qa' }, '682': { zh: '沙特阿拉伯', iso2: 'sa' },
  '702': { zh: '新加坡', iso2: 'sg' }, '704': { zh: '越南', iso2: 'vn' },
  '760': { zh: '叙利亚', iso2: 'sy' }, '762': { zh: '塔吉克斯坦', iso2: 'tj' },
  '764': { zh: '泰国', iso2: 'th' }, '784': { zh: '阿联酋', iso2: 'ae' },
  '792': { zh: '土耳其', iso2: 'tr' }, '795': { zh: '土库曼斯坦', iso2: 'tm' },
  '860': { zh: '乌兹别克斯坦', iso2: 'uz' }, '887': { zh: '也门', iso2: 'ye' },
  // Europe
  '008': { zh: '阿尔巴尼亚', iso2: 'al' }, '020': { zh: '安道尔', iso2: 'ad' },
  '040': { zh: '奥地利', iso2: 'at' }, '056': { zh: '比利时', iso2: 'be' },
  '070': { zh: '波黑', iso2: 'ba' }, '100': { zh: '保加利亚', iso2: 'bg' },
  '112': { zh: '白俄罗斯', iso2: 'by' }, '191': { zh: '克罗地亚', iso2: 'hr' },
  '203': { zh: '捷克', iso2: 'cz' }, '208': { zh: '丹麦', iso2: 'dk' },
  '233': { zh: '爱沙尼亚', iso2: 'ee' }, '234': { zh: '法罗群岛', iso2: 'fo' },
  '246': { zh: '芬兰', iso2: 'fi' }, '248': { zh: '奥兰群岛', iso2: 'ax' },
  '250': { zh: '法国', iso2: 'fr' }, '276': { zh: '德国', iso2: 'de' },
  '300': { zh: '希腊', iso2: 'gr' }, '336': { zh: '梵蒂冈', iso2: 'va' },
  '348': { zh: '匈牙利', iso2: 'hu' }, '352': { zh: '冰岛', iso2: 'is' },
  '372': { zh: '爱尔兰', iso2: 'ie' }, '380': { zh: '意大利', iso2: 'it' },
  '428': { zh: '拉脱维亚', iso2: 'lv' }, '438': { zh: '列支敦士登', iso2: 'li' },
  '440': { zh: '立陶宛', iso2: 'lt' }, '442': { zh: '卢森堡', iso2: 'lu' },
  '470': { zh: '马耳他', iso2: 'mt' }, '492': { zh: '摩纳哥', iso2: 'mc' },
  '498': { zh: '摩尔多瓦', iso2: 'md' }, '499': { zh: '黑山', iso2: 'me' },
  '528': { zh: '荷兰', iso2: 'nl' }, '578': { zh: '挪威', iso2: 'no' },
  '616': { zh: '波兰', iso2: 'pl' }, '620': { zh: '葡萄牙', iso2: 'pt' },
  '642': { zh: '罗马尼亚', iso2: 'ro' }, '643': { zh: '俄罗斯', iso2: 'ru' },
  '674': { zh: '圣马力诺', iso2: 'sm' }, '688': { zh: '塞尔维亚', iso2: 'rs' },
  '703': { zh: '斯洛伐克', iso2: 'sk' }, '705': { zh: '斯洛文尼亚', iso2: 'si' },
  '724': { zh: '西班牙', iso2: 'es' }, '752': { zh: '瑞典', iso2: 'se' },
  '756': { zh: '瑞士', iso2: 'ch' }, '804': { zh: '乌克兰', iso2: 'ua' },
  '807': { zh: '北马其顿', iso2: 'mk' }, '826': { zh: '英国', iso2: 'gb' },
  '831': { zh: '根西岛', iso2: 'gg' }, '832': { zh: '泽西岛', iso2: 'je' },
  '833': { zh: '马恩岛', iso2: 'im' },
  // North America
  '028': { zh: '安提瓜和巴布达', iso2: 'ag' }, '044': { zh: '巴哈马', iso2: 'bs' },
  '052': { zh: '巴巴多斯', iso2: 'bb' }, '060': { zh: '百慕大', iso2: 'bm' },
  '084': { zh: '伯利兹', iso2: 'bz' }, '092': { zh: '英属维尔京群岛', iso2: 'vg' },
  '124': { zh: '加拿大', iso2: 'ca' }, '136': { zh: '开曼群岛', iso2: 'ky' },
  '188': { zh: '哥斯达黎加', iso2: 'cr' }, '192': { zh: '古巴', iso2: 'cu' },
  '212': { zh: '多米尼克', iso2: 'dm' }, '214': { zh: '多米尼加', iso2: 'do' },
  '222': { zh: '萨尔瓦多', iso2: 'sv' }, '304': { zh: '格陵兰', iso2: 'gl' },
  '308': { zh: '格林纳达', iso2: 'gd' }, '320': { zh: '危地马拉', iso2: 'gt' },
  '332': { zh: '海地', iso2: 'ht' }, '340': { zh: '洪都拉斯', iso2: 'hn' },
  '388': { zh: '牙买加', iso2: 'jm' }, '484': { zh: '墨西哥', iso2: 'mx' },
  '500': { zh: '蒙特塞拉特', iso2: 'ms' }, '531': { zh: '库拉索', iso2: 'cw' },
  '533': { zh: '阿鲁巴', iso2: 'aw' }, '534': { zh: '荷属圣马丁', iso2: 'sx' },
  '558': { zh: '尼加拉瓜', iso2: 'ni' }, '591': { zh: '巴拿马', iso2: 'pa' },
  '630': { zh: '波多黎各', iso2: 'pr' }, '652': { zh: '圣巴泰勒米', iso2: 'bl' },
  '659': { zh: '圣基茨和尼维斯', iso2: 'kn' }, '660': { zh: '安圭拉', iso2: 'ai' },
  '662': { zh: '圣卢西亚', iso2: 'lc' }, '663': { zh: '法属圣马丁', iso2: 'mf' },
  '666': { zh: '圣皮埃尔和密克隆', iso2: 'pm' }, '670': { zh: '圣文森特和格林纳丁斯', iso2: 'vc' },
  '780': { zh: '特立尼达和多巴哥', iso2: 'tt' }, '796': { zh: '特克斯和凯科斯群岛', iso2: 'tc' },
  '840': { zh: '美国', iso2: 'us' }, '850': { zh: '美属维尔京群岛', iso2: 'vi' },
  // South America
  '032': { zh: '阿根廷', iso2: 'ar' }, '068': { zh: '玻利维亚', iso2: 'bo' },
  '076': { zh: '巴西', iso2: 'br' }, '152': { zh: '智利', iso2: 'cl' },
  '170': { zh: '哥伦比亚', iso2: 'co' }, '218': { zh: '厄瓜多尔', iso2: 'ec' },
  '238': { zh: '福克兰群岛', iso2: 'fk' }, '328': { zh: '圭亚那', iso2: 'gy' },
  '600': { zh: '巴拉圭', iso2: 'py' }, '604': { zh: '秘鲁', iso2: 'pe' },
  '740': { zh: '苏里南', iso2: 'sr' }, '858': { zh: '乌拉圭', iso2: 'uy' },
  '862': { zh: '委内瑞拉', iso2: 've' },
  // Oceania & Antarctica
  '010': { zh: '南极洲', iso2: 'aq' }, '016': { zh: '美属萨摩亚', iso2: 'as' },
  '036': { zh: '澳大利亚', iso2: 'au' }, '090': { zh: '所罗门群岛', iso2: 'sb' },
  '184': { zh: '库克群岛', iso2: 'ck' }, '239': { zh: '南乔治亚和南桑威奇群岛', iso2: 'gs' },
  '242': { zh: '斐济', iso2: 'fj' }, '258': { zh: '法属波利尼西亚', iso2: 'pf' },
  '260': { zh: '法属南部领地', iso2: 'tf' }, '296': { zh: '基里巴斯', iso2: 'ki' },
  '316': { zh: '关岛', iso2: 'gu' }, '334': { zh: '赫德岛和麦克唐纳群岛', iso2: 'hm' },
  '520': { zh: '瑙鲁', iso2: 'nr' }, '540': { zh: '新喀里多尼亚', iso2: 'nc' },
  '548': { zh: '瓦努阿图', iso2: 'vu' }, '554': { zh: '新西兰', iso2: 'nz' },
  '570': { zh: '纽埃', iso2: 'nu' }, '574': { zh: '诺福克岛', iso2: 'nf' },
  '580': { zh: '北马里亚纳群岛', iso2: 'mp' }, '583': { zh: '密克罗尼西亚', iso2: 'fm' },
  '584': { zh: '马绍尔群岛', iso2: 'mh' }, '585': { zh: '帕劳', iso2: 'pw' },
  '598': { zh: '巴布亚新几内亚', iso2: 'pg' }, '612': { zh: '皮特凯恩群岛', iso2: 'pn' },
  '776': { zh: '汤加', iso2: 'to' }, '876': { zh: '瓦利斯和富图纳', iso2: 'wf' },
  '882': { zh: '萨摩亚', iso2: 'ws' },
};

const COUNTRY_NAME_TO_INFO: Record<string, { zh: string; iso2: string }> = {
  Somaliland: { zh: '索马里兰', iso2: '' },
  Kosovo: { zh: '科索沃', iso2: 'xk' },
  'N. Cyprus': { zh: '北塞浦路斯', iso2: '' },
  'Indian Ocean Ter.': { zh: '澳属印度洋领地', iso2: 'au' },
  'Siachen Glacier': { zh: '锡亚琴冰川', iso2: '' },
};

function getRingAreaAndCenter(ring: number[][]): { area: number; center: [number, number] } {
  let minLng = Infinity;
  let maxLng = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const pt of ring) {
    if (pt[0] < minLng) minLng = pt[0];
    if (pt[0] > maxLng) maxLng = pt[0];
    if (pt[1] < minLat) minLat = pt[1];
    if (pt[1] > maxLat) maxLat = pt[1];
  }
  const area = Math.max(0, (maxLng - minLng) * (maxLat - minLat));
  return { area, center: [(minLng + maxLng) / 2, (minLat + maxLat) / 2] };
}

function getFeatureCenter(geom: GeoJSON.Geometry): [number, number] | null {
  if (geom.type === 'Polygon' && geom.coordinates.length > 0) {
    return getRingAreaAndCenter(geom.coordinates[0]).center;
  }
  if (geom.type === 'MultiPolygon' && geom.coordinates.length > 0) {
    let bestArea = -1;
    let bestCenter: [number, number] | null = null;
    for (const poly of geom.coordinates) {
      if (poly.length === 0) continue;
      const { area, center } = getRingAreaAndCenter(poly[0]);
      if (area > bestArea) {
        bestArea = area;
        bestCenter = center;
      }
    }
    return bestCenter;
  }
  return null;
}

let cachedCountryLabelsGeoJSON: GeoJSON.FeatureCollection | null = null;

export function getCountryLabelsGeoJSON(): GeoJSON.FeatureCollection {
  if (cachedCountryLabelsGeoJSON) return cachedCountryLabelsGeoJSON;
  const countries = getCountriesGeoJSON();
  const features: GeoJSON.Feature[] = [];

  for (const f of countries.features) {
    if (!f.geometry) continue;
    const center = getFeatureCenter(f.geometry);
    if (!center) continue;
    const idStr = f.id !== undefined ? String(f.id).padStart(3, '0') : '';
    const nameEn = String(f.properties?.name ?? '');
    const info = COUNTRY_ID_TO_INFO[idStr] ?? COUNTRY_NAME_TO_INFO[nameEn];
    const nameZh = info?.zh ?? nameEn;
    const iso2 = info?.iso2 ?? '';

    features.push({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: center,
      },
      properties: {
        id: idStr,
        iso2,
        nameZh,
        nameEn,
      },
    });
  }

  cachedCountryLabelsGeoJSON = {
    type: 'FeatureCollection',
    features,
  };
  return cachedCountryLabelsGeoJSON;
}

export function getMajorCitiesGeoJSON(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: MAJOR_WORLD_CITIES.map((c) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [c.lng, c.lat],
      },
      properties: {
        nameZh: c.nameZh,
        nameEn: c.nameEn,
        countryZh: c.countryZh,
      },
    })),
  };
}

export function getCapitalsGeoJSON(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: WORLD_CAPITALS.map((c) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [c.lng, c.lat],
      },
      properties: {
        code: c.code,
        countryZh: c.countryZh,
        countryEn: c.countryEn,
        capitalZh: c.capitalZh,
        capitalEn: c.capitalEn,
      },
    })),
  };
}

/**
 * Compute spherical polygon area on Earth in km² using the surveyor's spherical excess formula.
 */
export function getPolygonAreaKm2(coords: Array<[number, number]>): number {
  if (coords.length < 3) return 0;
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  let total = 0;
  for (let i = 0; i < coords.length; i++) {
    const [lng1, lat1] = coords[i];
    const [lng2, lat2] = coords[(i + 1) % coords.length];
    total += toRad(lng2 - lng1) * (2 + Math.sin(toRad(lat1)) + Math.sin(toRad(lat2)));
  }
  return Math.abs((total * R * R) / 2);
}

interface GeoRefLineDef {
  id: string;
  nameZh: string;
  kind: 'equator' | 'tropic' | 'polar' | 'meridian';
  color: string;
  lat?: number;
  lng?: number;
}

const GEO_REF_LINES: GeoRefLineDef[] = [
  { id: 'arctic-circle', nameZh: '北极圈 66°34′N', kind: 'polar', color: '#38bdf8', lat: 66.5622 },
  { id: 'tropic-cancer', nameZh: '北回归线 23°26′N', kind: 'tropic', color: '#f59e0b', lat: 23.4362 },
  { id: 'equator', nameZh: '赤道 0°', kind: 'equator', color: '#10b981', lat: 0 },
  { id: 'tropic-capricorn', nameZh: '南回归线 23°26′S', kind: 'tropic', color: '#f59e0b', lat: -23.4362 },
  { id: 'antarctic-circle', nameZh: '南极圈 66°34′S', kind: 'polar', color: '#38bdf8', lat: -66.5622 },
  { id: 'prime-meridian', nameZh: '本初子午线 0°', kind: 'meridian', color: '#a855f7', lng: 0 },
];

export function getGeoReferenceLinesGeoJSON(): GeoJSON.FeatureCollection {
  const features: GeoJSON.Feature[] = GEO_REF_LINES.map((def) => {
    const coordinates: Array<[number, number]> = [];
    if (def.lat !== undefined) {
      for (let lng = -180; lng <= 180; lng += 5) {
        coordinates.push([lng, def.lat]);
      }
    } else if (def.lng !== undefined) {
      for (let lat = -85; lat <= 85; lat += 5) {
        coordinates.push([def.lng, lat]);
      }
    }
    return {
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates,
      },
      properties: {
        id: def.id,
        nameZh: def.nameZh,
        kind: def.kind,
        color: def.color,
      },
    };
  });

  return { type: 'FeatureCollection', features };
}

export function getGeoReferenceLabelsGeoJSON(): GeoJSON.FeatureCollection {
  const features: GeoJSON.Feature[] = [];
  const labelLngs = [-85, 22, 118];

  for (const def of GEO_REF_LINES) {
    if (def.lat !== undefined) {
      for (const lng of labelLngs) {
        features.push({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [lng, def.lat] },
          properties: {
            id: `${def.id}-${lng}`,
            nameZh: def.nameZh,
            kind: def.kind,
            color: def.color,
          },
        });
      }
    } else if (def.lng !== undefined) {
      for (const lat of [32, -28]) {
        features.push({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [def.lng, lat] },
          properties: {
            id: `${def.id}-${lat}`,
            nameZh: def.nameZh,
            kind: def.kind,
            color: def.color,
          },
        });
      }
    }
  }

  return { type: 'FeatureCollection', features };
}

/**
 * Compute day/night terminator polygon (night hemisphere) for a given UTC Date.
 */
export function getDayNightTerminatorGeoJSON(date = new Date()): GeoJSON.FeatureCollection {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;

  // Julian centuries / days since J2000.0
  const jd = date.getTime() / 86400000 + 2440587.5;
  const n = jd - 2451545.0;

  // Mean longitude & mean anomaly of the Sun
  const L = (280.46 + 0.9856474 * n) % 360;
  const g = ((357.528 + 0.9856003 * n) % 360) * rad;
  const lambda = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;

  // Obliquity of the ecliptic & solar declination
  const epsilon = (23.439 - 0.0000004 * n) * rad;
  const declination = Math.asin(Math.sin(epsilon) * Math.sin(lambda));

  // Greenwich Mean Sidereal Time & Equation of Time approximation via subsolar longitude
  const utcHours =
    date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  const eotMinutes =
    4 * (L - Math.atan2(Math.cos(epsilon) * Math.sin(lambda), Math.cos(lambda)) * deg);
  const normalizedEot = ((((eotMinutes + 720) % 1440) + 1440) % 1440) - 720;
  const subsolarLng = -15 * (utcHours - 12) - normalizedEot / 4;

  const tanDec = Math.tan(declination);
  const safeTanDec = Math.abs(tanDec) < 1e-5 ? (tanDec >= 0 ? 1e-5 : -1e-5) : tanDec;

  const curve: Array<[number, number]> = [];
  for (let lng = -180; lng <= 180; lng += 3) {
    const hourAngle = (lng - subsolarLng) * rad;
    const lat = Math.atan(-Math.cos(hourAngle) / safeTanDec) * deg;
    curve.push([lng, Math.max(-85, Math.min(85, lat))]);
  }

  // Close polygon over the pole that is currently in darkness
  const nightPoleLat = declination >= 0 ? -85 : 85;
  const polygonCoords: Array<[number, number]> = [
    ...curve,
    [180, nightPoleLat],
    [-180, nightPoleLat],
    curve[0],
  ];

  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [polygonCoords],
        },
        properties: {
          type: 'night-shadow',
        },
      },
      {
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: curve,
        },
        properties: {
          type: 'terminator-line',
        },
      },
    ],
  };
}
