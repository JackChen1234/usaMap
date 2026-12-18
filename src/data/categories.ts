import type { BaseMapStyleId, CategoryMeta, LayerCategory } from '../types/map';

export interface BaseMapOption {
  id: BaseMapStyleId;
  nameZh: string;
  nameEn: string;
  description: string;
  tileUrl: string;
  attribution: string;
  previewGradient: string;
  isDark: boolean;
}

export const BASE_MAP_OPTIONS: BaseMapOption[] = [
  {
    id: '3d-city',
    nameZh: '3D 城市',
    nameEn: '3D City',
    description: '倾斜视角 + 立体地形城市图',
    tileUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri &copy; OpenFreeMap',
    previewGradient: 'from-indigo-200 via-sky-100 to-slate-200',
    isDark: false,
  },
  {
    id: 'street',
    nameZh: '街景详图',
    nameEn: 'Street Map',
    description: '高精街道门牌 · 支持实景跳转',
    tileUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri World Street Map',
    previewGradient: 'from-amber-100 via-emerald-50 to-sky-100',
    isDark: false,
  },
  {
    id: 'satellite',
    nameZh: '卫星影像',
    nameEn: 'Satellite',
    description: '真实航拍地貌与场馆俯瞰',
    tileUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri World Imagery',
    previewGradient: 'from-emerald-900 via-teal-800 to-slate-900',
    isDark: true,
  },
  {
    id: 'dark',
    nameZh: '深色科技',
    nameEn: 'Dark Mode',
    description: '高对比度暗色数据视图',
    tileUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri Dark Gray Canvas',
    previewGradient: 'from-slate-900 via-indigo-950 to-slate-800',
    isDark: true,
  },
];

export const CATEGORY_META: Record<LayerCategory, CategoryMeta> = {
  company: {
    id: 'company',
    labelZh: '知名企业',
    labelEn: 'Companies',
    color: '#2563eb',
    bgClass: 'bg-blue-50',
    textClass: 'text-blue-700',
    borderClass: 'border-blue-200',
    dotClass: 'bg-blue-600',
    group: 'business',
  },
  nba: {
    id: 'nba',
    labelZh: 'NBA 球队',
    labelEn: 'NBA',
    color: '#ea580c',
    bgClass: 'bg-orange-50',
    textClass: 'text-orange-700',
    borderClass: 'border-orange-200',
    dotClass: 'bg-orange-600',
    group: 'sports',
  },
  wnba: {
    id: 'wnba',
    labelZh: 'WNBA 球队',
    labelEn: 'WNBA',
    color: '#db2777',
    bgClass: 'bg-pink-50',
    textClass: 'text-pink-700',
    borderClass: 'border-pink-200',
    dotClass: 'bg-pink-600',
    group: 'sports',
  },
  nfl: {
    id: 'nfl',
    labelZh: 'NFL 橄榄球',
    labelEn: 'NFL',
    color: '#16a34a',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-200',
    dotClass: 'bg-emerald-600',
    group: 'sports',
  },
  mlb: {
    id: 'mlb',
    labelZh: 'MLB 棒球',
    labelEn: 'MLB',
    color: '#dc2626',
    bgClass: 'bg-red-50',
    textClass: 'text-red-700',
    borderClass: 'border-red-200',
    dotClass: 'bg-red-600',
    group: 'sports',
  },
  nhl: {
    id: 'nhl',
    labelZh: 'NHL 冰球',
    labelEn: 'NHL',
    color: '#0891b2',
    bgClass: 'bg-cyan-50',
    textClass: 'text-cyan-700',
    borderClass: 'border-cyan-200',
    dotClass: 'bg-cyan-600',
    group: 'sports',
  },
  football: {
    id: 'football',
    labelZh: '欧洲/国际足球',
    labelEn: 'Football',
    color: '#0d9488',
    bgClass: 'bg-teal-50',
    textClass: 'text-teal-700',
    borderClass: 'border-teal-200',
    dotClass: 'bg-teal-600',
    group: 'sports',
  },
  cba: {
    id: 'cba',
    labelZh: 'CBA / NBL 篮球',
    labelEn: 'CBA/NBL',
    color: '#d97706',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-700',
    borderClass: 'border-amber-200',
    dotClass: 'bg-amber-600',
    group: 'sports',
  },
  csl: {
    id: 'csl',
    labelZh: '中超联赛',
    labelEn: 'CSL',
    color: '#15803d',
    bgClass: 'bg-green-50',
    textClass: 'text-green-700',
    borderClass: 'border-green-200',
    dotClass: 'bg-green-700',
    group: 'sports',
  },
  university: {
    id: 'university',
    labelZh: '知名高校',
    labelEn: 'Universities',
    color: '#7c3aed',
    bgClass: 'bg-violet-50',
    textClass: 'text-violet-700',
    borderClass: 'border-violet-200',
    dotClass: 'bg-violet-600',
    group: 'education',
  },
};

export const CATEGORY_LIST: CategoryMeta[] = Object.values(CATEGORY_META);
