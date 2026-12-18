export type BaseMapStyleId = '3d-city' | 'street' | 'satellite' | 'dark';

export type LayerCategory =
  | 'company'
  | 'nba'
  | 'wnba'
  | 'nfl'
  | 'mlb'
  | 'nhl'
  | 'football'
  | 'cba'
  | 'csl'
  | 'university';

export interface OverlayLayersState {
  states: boolean;
  flags: boolean;
  geoLines: boolean;
  terminator: boolean;
  heatmap: boolean;
  weatherRadar: boolean;
  weatherCities: boolean;
  company: boolean;
  nba: boolean;
  wnba: boolean;
  nfl: boolean;
  mlb: boolean;
  nhl: boolean;
  football: boolean;
  cba: boolean;
  csl: boolean;
  university: boolean;
}

export interface MapEntity {
  id: string;
  nameZh: string;
  nameEn: string;
  shortName: string;
  category: LayerCategory;
  subCategory: string;
  state: string;
  stateCode: string;
  city: string;
  lat: number;
  lng: number;
  venueOrHQ: string;
  founded: number;
  highlight: string;
  description: string;
  website?: string;
  color: string;
}

export interface StateInfo {
  fips: string;
  code: string;
  nameEn: string;
  nameZh: string;
  capital: string;
  capitalZh: string;
  lat: number;
  lng: number;
}

export interface SavedPlace {
  id: string;
  name: string;
  subtitle: string;
  lat: number;
  lng: number;
  placeType?: string;
  note?: string;
  tags?: string[];
  rating?: number;
}

export type MeasureMode = 'off' | 'distance' | 'area';

export interface UserLocation {
  lat: number;
  lng: number;
  accuracy?: number;
  source: 'gps' | 'ip';
  city?: string;
  country?: string;
}

export interface CategoryMeta {
  id: LayerCategory;
  labelZh: string;
  labelEn: string;
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  dotClass: string;
  group: 'business' | 'sports' | 'education';
}
