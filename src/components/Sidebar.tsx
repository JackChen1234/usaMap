import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Building2,
  Trophy,
  GraduationCap,
  ExternalLink,
  Navigation,
  Sparkles,
  Calendar,
  Clock,
  Star,
  Route,
  X,
  Compass,
  CloudSun,
  Pencil,
  Check,
  Tag,
  Download,
  Upload,
} from 'lucide-react';
import { CATEGORY_LIST, CATEGORY_META } from '../data/categories';
import { HOTSPOT_REGIONS, type HotspotRegion } from '../data/hotspots';
import { getDistanceKm, getNearbyEntities, getSharedVenueEntities } from '../utils/geo';
import { getStateLocalTime } from '../utils/timezone';
import { fetchWeather, type WeatherInfo } from '../services/weatherService';
import { TeamSeasonPanel } from './TeamSeasonPanel';
import type { LayerCategory, MapEntity, SavedPlace, StateInfo } from '../types/map';

interface SidebarProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  visibleEntities: MapEntity[];
  allEntities: MapEntity[];
  selectedEntity: MapEntity | null;
  selectedState: StateInfo | null;
  onClearState: () => void;
  onSelectEntity: (entity: MapEntity) => void;
  onClearSelected: () => void;
  onHoverEntity: (id: string | null) => void;
  onFlyToHotspot: (hotspot: HotspotRegion) => void;
  activeMatchupId: string | null;
  onSelectMatchup: (opponent: MapEntity | null, gameId: string) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  savedPlaces: SavedPlace[];
  onRemoveSavedPlace: (id: string) => void;
  onUpdateSavedPlace: (id: string, patch: Partial<SavedPlace>) => void;
  onImportSavedPlaces: (places: SavedPlace[]) => void;
  onSelectSavedPlace: (place: SavedPlace) => void;
  showFavoritesRoute: boolean;
  onToggleFavoritesRoute: () => void;
  zoom: number;
  isDark?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onToggleOpen,
  visibleEntities,
  allEntities,
  selectedEntity,
  selectedState,
  onClearState,
  onSelectEntity,
  onClearSelected,
  onHoverEntity,
  onFlyToHotspot,
  activeMatchupId,
  onSelectMatchup,
  favorites,
  onToggleFavorite,
  savedPlaces,
  onRemoveSavedPlace,
  onUpdateSavedPlace,
  onImportSavedPlaces,
  onSelectSavedPlace,
  showFavoritesRoute,
  onToggleFavoritesRoute,
  zoom,
  isDark = false,
}) => {
  const [tab, setTab] = useState<LayerCategory | 'all' | 'favorites'>('all');
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);
  const [editingPlaceId, setEditingPlaceId] = useState<string | null>(null);
  const [editNote, setEditNote] = useState('');
  const [editTags, setEditTags] = useState('');
  const [editRating, setEditRating] = useState(0);
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!selectedEntity) {
      setWeather(null);
      return;
    }
    let cancelled = false;
    setWeatherLoading(true);
    fetchWeather(selectedEntity.lat, selectedEntity.lng)
      .then((res) => {
        if (!cancelled) setWeather(res);
      })
      .finally(() => {
        if (!cancelled) setWeatherLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedEntity]);

  const allSavedTags = useMemo(() => {
    const set = new Set<string>();
    for (const p of savedPlaces) {
      for (const t of p.tags ?? []) {
        if (t.trim()) set.add(t.trim());
      }
    }
    return Array.from(set);
  }, [savedPlaces]);

  const displayedSavedPlaces = useMemo(() => {
    if (!activeTagFilter) return savedPlaces;
    return savedPlaces.filter((p) => (p.tags ?? []).includes(activeTagFilter));
  }, [savedPlaces, activeTagFilter]);

  const favoriteEntities = useMemo(
    () =>
      favorites
        .map((id) => allEntities.find((e) => e.id === id))
        .filter((e): e is MapEntity => Boolean(e)),
    [favorites, allEntities]
  );

  const totalFavoritesCount = favoriteEntities.length + savedPlaces.length;

  const totalRouteKm = useMemo(() => {
    const coords: Array<{ lat: number; lng: number }> = [
      ...favoriteEntities,
      ...savedPlaces,
    ];
    if (coords.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < coords.length; i++) {
      total += getDistanceKm(
        coords[i - 1].lat,
        coords[i - 1].lng,
        coords[i].lat,
        coords[i].lng
      );
    }
    return total;
  }, [favoriteEntities, savedPlaces]);

  const filteredList = useMemo(() => {
    if (tab === 'favorites') return favoriteEntities;
    if (tab === 'all') return visibleEntities;
    return visibleEntities.filter((e) => e.category === tab);
  }, [visibleEntities, favoriteEntities, tab]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: visibleEntities.length };
    for (const e of visibleEntities) {
      map[e.category] = (map[e.category] ?? 0) + 1;
    }
    return map;
  }, [visibleEntities]);

  const stateStats = useMemo(() => {
    if (!selectedState) return null;
    const inState = allEntities.filter((e) => e.stateCode === selectedState.code);
    const companies = inState.filter((e) => e.category === 'company').length;
    const universities = inState.filter((e) => e.category === 'university').length;
    const sports = inState.length - companies - universities;
    return { total: inState.length, companies, sports, universities };
  }, [selectedState, allEntities]);

  const sharedVenueList = useMemo(() => {
    if (!selectedEntity) return [];
    return getSharedVenueEntities(selectedEntity, allEntities);
  }, [selectedEntity, allEntities]);

  const nearbyList = useMemo(() => {
    if (!selectedEntity) return [];
    return getNearbyEntities(selectedEntity, allEntities, 55, 6);
  }, [selectedEntity, allEntities]);

  const localTime = useMemo(
    () => (selectedEntity ? getStateLocalTime(selectedEntity.stateCode) : null),
    [selectedEntity]
  );

  const getIcon = (cat: LayerCategory, className = 'w-4 h-4') => {
    if (cat === 'company') return <Building2 className={className} />;
    if (cat === 'university') return <GraduationCap className={className} />;
    return <Trophy className={className} />;
  };

  if (!isOpen) {
    return (
      <button
        onClick={onToggleOpen}
        className={`fixed top-[106px] left-4 z-20 flex items-center gap-2 px-3.5 py-2 rounded-2xl shadow-lg border backdrop-blur-md text-xs font-medium transition-all cursor-pointer pointer-events-auto ${
          isDark
            ? 'bg-slate-900/90 border-slate-700/80 text-slate-100 hover:bg-slate-800'
            : 'bg-white/92 border-slate-200/90 text-slate-800 hover:bg-slate-50'
        }`}
      >
        <ChevronRight className="w-4 h-4 text-blue-600" />
        <span>当前视野地标</span>
        <span className="px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-mono">
          {visibleEntities.length}
        </span>
      </button>
    );
  }

  return (
    <aside
      className={`fixed z-20 pointer-events-auto flex flex-col shadow-2xl border backdrop-blur-md transition-all
        bottom-0 left-0 right-0 max-h-[56vh] rounded-t-3xl
        sm:top-[106px] sm:left-4 sm:bottom-4 sm:right-auto sm:w-[388px] sm:max-h-none sm:rounded-2xl
        ${
          isDark
            ? 'bg-slate-900/92 border-slate-700/80 text-slate-100'
            : 'bg-white/94 border-slate-200/90 text-slate-800'
        }`}
    >
      {selectedEntity ? (
        /* ==================== DETAIL VIEW ==================== */
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div
            className={`flex items-center justify-between px-4 py-3 border-b ${
              isDark ? 'border-slate-800' : 'border-slate-100'
            }`}
          >
            <button
              onClick={onClearSelected}
              className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              返回区域列表 ({visibleEntities.length})
            </button>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onToggleFavorite(selectedEntity.id)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  favorites.includes(selectedEntity.id)
                    ? 'text-amber-500 bg-amber-500/10'
                    : 'text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800'
                }`}
                title={favorites.includes(selectedEntity.id) ? '取消收藏' : '加入收藏路线'}
              >
                <Star
                  className="w-4 h-4"
                  fill={favorites.includes(selectedEntity.id) ? 'currentColor' : 'none'}
                />
              </button>
              <button
                onClick={onToggleOpen}
                className="p-1.5 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
                title="收起侧边栏"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Detail Body */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
            <div className="flex items-start gap-3">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-sm shadow-md shrink-0"
                style={{ backgroundColor: CATEGORY_META[selectedEntity.category].color }}
              >
                {selectedEntity.shortName.slice(0, 4)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: CATEGORY_META[selectedEntity.category].color }}
                  >
                    {CATEGORY_META[selectedEntity.category].labelZh}
                  </span>
                  <span className="text-xs text-slate-400">{selectedEntity.subCategory}</span>
                </div>
                <h2 className="text-lg font-bold mt-1 leading-tight">{selectedEntity.nameZh}</h2>
                <p className="text-xs text-slate-400">{selectedEntity.nameEn}</p>
              </div>
            </div>

            {/* Co-located / Shared Venue Switcher */}
            {sharedVenueList.length > 0 && (
              <div
                className={`p-2.5 rounded-xl border ${
                  isDark ? 'bg-slate-800/50 border-slate-700/70' : 'bg-amber-50/70 border-amber-200/70'
                }`}
              >
                <div className="text-[10px] font-semibold text-amber-600 mb-1.5">
                  同场馆 / 同园区共享地标（点击切换）
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {sharedVenueList.map((peer) => (
                    <button
                      key={peer.id}
                      onClick={() => onSelectEntity(peer)}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-slate-900 border-slate-700 hover:border-blue-500 text-slate-200'
                          : 'bg-white border-slate-200 hover:border-blue-500 text-slate-700'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: CATEGORY_META[peer.category].color }}
                      />
                      <span>{peer.nameZh}</span>
                      <span className="text-[10px] text-slate-400">
                        ({CATEGORY_META[peer.category].labelEn})
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Highlight Banner */}
            <div
              className={`px-3 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 ${
                isDark ? 'bg-blue-500/15 text-blue-300' : 'bg-blue-50 text-blue-700'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{selectedEntity.highlight}</span>
            </div>

            {/* Key Facts */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div
                className={`p-2.5 rounded-xl border ${
                  isDark ? 'bg-slate-800/50 border-slate-700/60' : 'bg-slate-50 border-slate-200/70'
                }`}
              >
                <div className="text-[10px] text-slate-400 flex items-center gap-1 mb-0.5">
                  <MapPin className="w-3 h-3" /> 城市 / 州
                </div>
                <div className="font-semibold">
                  {selectedEntity.city}, {selectedEntity.stateCode}
                </div>
              </div>
              <div
                className={`p-2.5 rounded-xl border ${
                  isDark ? 'bg-slate-800/50 border-slate-700/60' : 'bg-slate-50 border-slate-200/70'
                }`}
              >
                <div className="text-[10px] text-slate-400 flex items-center gap-1 mb-0.5">
                  <Clock className="w-3 h-3" /> {localTime?.label ?? '当地时间'}
                </div>
                <div className="font-semibold font-mono">{localTime?.timeStr ?? '--:--'}</div>
              </div>
              <div
                className={`p-2.5 rounded-xl border ${
                  isDark ? 'bg-slate-800/50 border-slate-700/60' : 'bg-slate-50 border-slate-200/70'
                }`}
              >
                <div className="text-[10px] text-slate-400 flex items-center gap-1 mb-0.5">
                  <Calendar className="w-3 h-3" /> 创立年份
                </div>
                <div className="font-semibold">{selectedEntity.founded} 年</div>
              </div>
              <div
                className={`p-2.5 rounded-xl border ${
                  isDark ? 'bg-slate-800/50 border-slate-700/60' : 'bg-slate-50 border-slate-200/70'
                }`}
              >
                <div className="text-[10px] text-slate-400 flex items-center gap-1 mb-0.5">
                  <Navigation className="w-3 h-3" /> 总部 / 场馆
                </div>
                <div className="font-semibold truncate" title={selectedEntity.venueOrHQ}>
                  {selectedEntity.venueOrHQ}
                </div>
              </div>
              <div
                className={`col-span-2 p-2.5 rounded-xl border flex items-center justify-between ${
                  isDark ? 'bg-slate-800/50 border-slate-700/60' : 'bg-slate-50 border-slate-200/70'
                }`}
              >
                <div>
                  <div className="text-[10px] text-slate-400 mb-0.5">地理坐标 (Lat, Lng)</div>
                  <div className="font-semibold font-mono text-[11px]">
                    {selectedEntity.lat.toFixed(5)}, {selectedEntity.lng.toFixed(5)}
                  </div>
                </div>
                <button
                  onClick={() =>
                    navigator.clipboard?.writeText(
                      `${selectedEntity.lat.toFixed(6)}, ${selectedEntity.lng.toFixed(6)}`
                    )
                  }
                  className="px-2 py-1 rounded-lg text-[10px] font-medium bg-blue-500/15 text-blue-600 hover:bg-blue-500/25 transition-colors cursor-pointer"
                >
                  复制坐标
                </button>
              </div>
              <div
                className={`col-span-2 p-2.5 rounded-xl border flex items-center justify-between ${
                  isDark ? 'bg-slate-800/50 border-slate-700/60' : 'bg-slate-50 border-slate-200/70'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CloudSun className="w-4 h-4 text-sky-500 shrink-0" />
                  {weatherLoading ? (
                    <span className="text-[11px] text-slate-400">正在获取当地实时天气...</span>
                  ) : weather ? (
                    <div className="min-w-0">
                      <div className="text-xs font-semibold flex items-center gap-1.5">
                        <span>
                          {weather.conditionEmoji} {weather.temperatureC}°C
                        </span>
                        <span className="text-[11px] font-normal text-slate-400">
                          {weather.conditionText} · 体感 {weather.apparentTempC}°C
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        湿度 {weather.humidity}% · 风速 {weather.windSpeedKmh} km/h
                        {weather.localTimeStr ? ` · 当地 ${weather.localTimeStr}` : ''}
                      </div>
                    </div>
                  ) : (
                    <span className="text-[11px] text-slate-400">暂无天气数据</span>
                  )}
                </div>
              </div>
            </div>

            {/* Sports Team Live Schedule, Scores & Standings */}
            <TeamSeasonPanel
              entity={selectedEntity}
              allEntities={allEntities}
              activeMatchupId={activeMatchupId}
              onSelectMatchup={onSelectMatchup}
              onSelectTeam={onSelectEntity}
              isDark={isDark}
            />

            {/* Description */}
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-300">
              {selectedEntity.description}
            </p>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => onSelectEntity(selectedEntity)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5" />
                居中定位
              </button>
              <a
                href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${selectedEntity.lat},${selectedEntity.lng}`}
                target="_blank"
                rel="noreferrer"
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-medium transition-colors ${
                  isDark
                    ? 'border-slate-700 hover:bg-slate-800 text-emerald-400'
                    : 'border-slate-200 hover:bg-slate-100 text-emerald-600'
                }`}
                title="在浏览器中打开该位置的 360° 实景街景"
              >
                实景街景
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              {selectedEntity.website && (
                <a
                  href={selectedEntity.website}
                  target="_blank"
                  rel="noreferrer"
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-medium transition-colors ${
                    isDark
                      ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                      : 'border-slate-200 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  官网
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            {/* Nearby 55km Landmarks */}
            {nearbyList.length > 0 && (
              <div className="pt-2 border-t border-slate-200/50 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-400 mb-2">
                  附近 55km 内的其他知名地标
                </div>
                <div className="space-y-1.5">
                  {nearbyList.map(({ entity, distanceKm }) => (
                    <button
                      key={entity.id}
                      onClick={() => onSelectEntity(entity)}
                      onMouseEnter={() => onHoverEntity(entity.id)}
                      onMouseLeave={() => onHoverEntity(null)}
                      className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-colors cursor-pointer ${
                        isDark ? 'hover:bg-slate-800/80' : 'hover:bg-slate-100/80'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: CATEGORY_META[entity.category].color }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-medium truncate">{entity.nameZh}</div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {CATEGORY_META[entity.category].labelZh} · {entity.venueOrHQ}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0 ml-2">
                        {distanceKm < 1 ? '<1 km' : `${distanceKm.toFixed(0)} km`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ==================== LIST VIEW ==================== */
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div
            className={`flex items-center justify-between px-4 py-3 border-b ${
              isDark ? 'border-slate-800' : 'border-slate-100'
            }`}
          >
            <div>
              <div className="text-sm font-bold flex items-center gap-2">
                <span>当前视野探索</span>
                <span className="px-2 py-0.5 rounded-full bg-blue-600/15 text-blue-600 text-xs font-mono">
                  {visibleEntities.length}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {zoom >= 4.8
                  ? '已进入区域视图 · 点击卡片可定位跳转'
                  : '点击州界或下方热门都市圈快速探索'}
              </div>
            </div>
            <button
              onClick={onToggleOpen}
              className="p-1.5 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
              title="收起侧边栏"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Selected State Overview Card */}
          {selectedState && stateStats && (
            <div
              className={`mx-3 mt-2.5 p-2.5 rounded-xl border flex items-center justify-between ${
                isDark
                  ? 'bg-blue-500/10 border-blue-500/30 text-blue-100'
                  : 'bg-blue-50/80 border-blue-200 text-slate-800'
              }`}
            >
              <div className="min-w-0">
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <span>
                    {selectedState.nameZh} ({selectedState.code})
                  </span>
                  <span className="text-[10px] font-normal text-slate-400">
                    首府 {selectedState.capitalZh}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-300 mt-0.5">
                  名企 {stateStats.companies} · 球队 {stateStats.sports} · 高校{' '}
                  {stateStats.universities}
                </div>
              </div>
              <button
                onClick={onClearState}
                className="p-1 rounded-lg hover:bg-black/10 text-slate-400 cursor-pointer"
                title="取消州高亮"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Hotspot Bookmarks when zoomed out */}
          {zoom < 4.8 && tab !== 'favorites' && (
            <div className="px-3 pt-2.5 pb-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                <Compass className="w-3 h-3" /> 热门都市圈直达
              </div>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {HOTSPOT_REGIONS.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => onFlyToHotspot(h)}
                    className={`shrink-0 px-2.5 py-1.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      isDark
                        ? 'bg-slate-800/60 border-slate-700 hover:border-blue-500'
                        : 'bg-slate-50 border-slate-200/80 hover:border-blue-400 hover:bg-blue-50/40'
                    }`}
                  >
                    <div className="text-[11px] font-semibold">{h.nameZh}</div>
                    <div className="text-[10px] text-slate-400">{h.badge}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Category Tabs */}
          <div
            className={`flex items-center gap-1 px-3 py-2 overflow-x-auto no-scrollbar border-b ${
              isDark ? 'border-slate-800' : 'border-slate-100'
            }`}
          >
            <button
              onClick={() => setTab('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                tab === 'all'
                  ? 'bg-blue-600 text-white'
                  : isDark
                  ? 'text-slate-300 hover:bg-slate-800'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              全部 ({counts.all ?? 0})
            </button>
            <button
              onClick={() => setTab('favorites')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                tab === 'favorites'
                  ? 'bg-amber-500 text-white'
                  : isDark
                  ? 'text-slate-300 hover:bg-slate-800'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Star className="w-3 h-3" />
              收藏 ({totalFavoritesCount})
            </button>
            {CATEGORY_LIST.map((cat) => {
              const c = counts[cat.id] ?? 0;
              if (c === 0) return null;
              const active = tab === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setTab(cat.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'text-white'
                      : isDark
                      ? 'text-slate-300 hover:bg-slate-800'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                  style={active ? { backgroundColor: cat.color } : undefined}
                >
                  {cat.labelEn} ({c})
                </button>
              );
            })}
          </div>

          {/* Favorites Route Banner */}
          {tab === 'favorites' && totalFavoritesCount >= 2 && (
            <div
              className={`mx-3 mt-2 p-2.5 rounded-xl border flex items-center justify-between text-xs ${
                isDark
                  ? 'bg-slate-800/70 border-slate-700'
                  : 'bg-amber-50/70 border-amber-200/80'
              }`}
            >
              <div>
                <div className="font-semibold">
                  路线串联 · {totalFavoritesCount} 站
                </div>
                <div className="text-[10px] text-slate-400">
                  直线总里程约 {Math.round(totalRouteKm).toLocaleString()} km
                </div>
              </div>
              <button
                onClick={onToggleFavoritesRoute}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  showFavoritesRoute
                    ? 'bg-blue-600 text-white'
                    : isDark
                    ? 'bg-slate-700 text-slate-200'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                <Route className="w-3.5 h-3.5" />
                {showFavoritesRoute ? '隐藏连线' : '地图连线'}
              </button>
            </div>
          )}

          {/* Scrollable Entity Cards */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2.5 space-y-1.5">
            {tab === 'favorites' && (
              <div className="space-y-2 mb-2">
                {/* Tag Filter & Backup Actions */}
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar pb-0.5">
                    {allSavedTags.length > 0 && (
                      <>
                        <button
                          onClick={() => setActiveTagFilter(null)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium cursor-pointer whitespace-nowrap ${
                            activeTagFilter === null
                              ? 'bg-amber-500 text-white'
                              : isDark
                              ? 'bg-slate-800 text-slate-400 hover:text-slate-200'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          全部标签
                        </button>
                        {allSavedTags.map((tg) => (
                          <button
                            key={tg}
                            onClick={() =>
                              setActiveTagFilter((prev) => (prev === tg ? null : tg))
                            }
                            className={`px-2 py-0.5 rounded-full text-[10px] font-medium cursor-pointer whitespace-nowrap ${
                              activeTagFilter === tg
                                ? 'bg-amber-500 text-white'
                                : isDark
                                ? 'bg-slate-800 text-slate-400 hover:text-slate-200'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            #{tg}
                          </button>
                        ))}
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {savedPlaces.length > 0 && (
                      <button
                        onClick={() => {
                          const blob = new Blob([JSON.stringify(savedPlaces, null, 2)], {
                            type: 'application/json',
                          });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `saved-places-${new Date().toISOString().slice(0, 10)}.json`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className={`p-1 rounded-lg text-[10px] cursor-pointer ${
                          isDark
                            ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                        title="导出收藏地点 (JSON)"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => importInputRef.current?.click()}
                      className={`p-1 rounded-lg text-[10px] cursor-pointer ${
                        isDark
                          ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                      title="导入收藏地点 (JSON)"
                    >
                      <Upload className="w-3.5 h-3.5" />
                    </button>
                    <input
                      ref={importInputRef}
                      type="file"
                      accept=".json,application/json"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          try {
                            const parsed = JSON.parse(String(reader.result));
                            if (Array.isArray(parsed)) {
                              const valid = parsed.filter(
                                (p): p is SavedPlace =>
                                  p &&
                                  typeof p.id === 'string' &&
                                  typeof p.name === 'string' &&
                                  typeof p.lat === 'number' &&
                                  typeof p.lng === 'number'
                              );
                              if (valid.length > 0) onImportSavedPlaces(valid);
                            }
                          } catch {
                            // Ignore invalid JSON
                          }
                        };
                        reader.readAsText(file);
                        e.target.value = '';
                      }}
                    />
                  </div>
                </div>

                {displayedSavedPlaces.length > 0 && (
                  <div className="space-y-1.5">
                    {displayedSavedPlaces.map((place) => {
                      const isEditing = editingPlaceId === place.id;
                      return (
                        <div
                          key={place.id}
                          className={`group w-full p-2.5 rounded-xl border text-left transition-all ${
                            isDark
                              ? 'border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/15'
                              : 'border-amber-200 bg-amber-50/60 hover:bg-amber-50'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <button
                              onClick={() => onSelectSavedPlace(place)}
                              className="flex items-start gap-3 min-w-0 flex-1 text-left cursor-pointer"
                            >
                              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white bg-amber-500 shrink-0 shadow-sm mt-0.5">
                                <MapPin className="w-4 h-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-sm font-semibold truncate">
                                    {place.name}
                                  </span>
                                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-600 shrink-0">
                                    {place.placeType || '地图收藏'}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-400 truncate">
                                  {place.subtitle}
                                </div>
                                <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                                  {place.lat.toFixed(5)}, {place.lng.toFixed(5)}
                                  {place.rating ? ` · ${'★'.repeat(place.rating)}` : ''}
                                </div>
                              </div>
                            </button>
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                onClick={() => {
                                  if (isEditing) {
                                    setEditingPlaceId(null);
                                  } else {
                                    setEditingPlaceId(place.id);
                                    setEditNote(place.note ?? '');
                                    setEditTags((place.tags ?? []).join(', '));
                                    setEditRating(place.rating ?? 0);
                                  }
                                }}
                                className="p-1 rounded-lg text-slate-400 hover:text-blue-500 transition-colors cursor-pointer"
                                title="编辑备注与标签"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => onRemoveSavedPlace(place.id)}
                                className="p-1 rounded-lg text-amber-500 hover:text-rose-500 transition-colors cursor-pointer"
                                title="取消收藏"
                              >
                                <Star className="w-3.5 h-3.5" fill="currentColor" />
                              </button>
                            </div>
                          </div>

                          {/* Tags & Note Display */}
                          {!isEditing && ((place.tags && place.tags.length > 0) || place.note) && (
                            <div className="mt-2 pl-12 space-y-1">
                              {place.tags && place.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {place.tags.map((tg) => (
                                    <span
                                      key={tg}
                                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] bg-blue-500/15 text-blue-500"
                                    >
                                      <Tag className="w-2.5 h-2.5" />
                                      {tg}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {place.note && (
                                <div
                                  className={`text-[11px] leading-relaxed rounded-lg px-2 py-1 ${
                                    isDark
                                      ? 'bg-slate-800/70 text-slate-300'
                                      : 'bg-white/80 text-slate-600'
                                  }`}
                                >
                                  {place.note}
                                </div>
                              )}
                            </div>
                          )}

                          {/* Inline Note & Tag Editor */}
                          {isEditing && (
                            <div className="mt-2.5 pt-2 border-t border-amber-500/20 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] text-slate-400">评分</span>
                                <div className="flex items-center gap-1">
                                  {[1, 2, 3, 4, 5].map((n) => (
                                    <button
                                      key={n}
                                      type="button"
                                      onClick={() => setEditRating(editRating === n ? 0 : n)}
                                      className={`text-xs cursor-pointer ${
                                        n <= editRating ? 'text-amber-500' : 'text-slate-400'
                                      }`}
                                    >
                                      ★
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <input
                                type="text"
                                value={editTags}
                                onChange={(e) => setEditTags(e.target.value)}
                                placeholder="标签（逗号分隔，如：打卡, 球场, 美食）"
                                className={`w-full px-2 py-1 rounded-lg border text-[11px] outline-none ${
                                  isDark
                                    ? 'bg-slate-900 border-slate-700 text-slate-100'
                                    : 'bg-white border-slate-200 text-slate-800'
                                }`}
                              />
                              <textarea
                                rows={2}
                                value={editNote}
                                onChange={(e) => setEditNote(e.target.value)}
                                placeholder="添加个人备注..."
                                className={`w-full px-2 py-1 rounded-lg border text-[11px] outline-none resize-none ${
                                  isDark
                                    ? 'bg-slate-900 border-slate-700 text-slate-100'
                                    : 'bg-white border-slate-200 text-slate-800'
                                }`}
                              />
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingPlaceId(null)}
                                  className="px-2 py-1 rounded-lg text-[11px] text-slate-400 hover:text-slate-600 cursor-pointer"
                                >
                                  取消
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const parsedTags = editTags
                                      .split(/[,，]/)
                                      .map((t) => t.trim())
                                      .filter(Boolean);
                                    onUpdateSavedPlace(place.id, {
                                      note: editNote.trim() || undefined,
                                      tags: parsedTags.length > 0 ? parsedTags : undefined,
                                      rating: editRating > 0 ? editRating : undefined,
                                    });
                                    setEditingPlaceId(null);
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                                >
                                  <Check className="w-3 h-3" /> 保存
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {filteredList.length === 0 && (tab !== 'favorites' || savedPlaces.length === 0) ? (
              <div className="py-12 text-center text-xs text-slate-400">
                {tab === 'favorites'
                  ? '暂无收藏地标，点击任意地标或地图气泡上的星标即可加入收藏。'
                  : '当前视野内暂无符合筛选条件的地标，请尝试缩小地图或开启更多图层。'}
              </div>
            ) : (
              filteredList.map((entity) => {
                const meta = CATEGORY_META[entity.category];
                const isFav = favorites.includes(entity.id);
                return (
                  <div
                    key={entity.id}
                    onMouseEnter={() => onHoverEntity(entity.id)}
                    onMouseLeave={() => onHoverEntity(null)}
                    className={`group w-full flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                      isDark
                        ? 'border-slate-800/80 bg-slate-800/30 hover:bg-slate-800 hover:border-slate-700'
                        : 'border-slate-100 bg-white/60 hover:bg-blue-50/50 hover:border-blue-200'
                    }`}
                  >
                    <button
                      onClick={() => onSelectEntity(entity)}
                      className="flex items-start gap-3 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm mt-0.5"
                        style={{ backgroundColor: meta.color }}
                      >
                        {getIcon(entity.category, 'w-4 h-4')}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold truncate">{entity.nameZh}</span>
                          <span
                            className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md shrink-0"
                            style={{
                              backgroundColor: `${meta.color}18`,
                              color: meta.color,
                            }}
                          >
                            {meta.labelEn}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {entity.nameEn} · {entity.city}, {entity.stateCode}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-300 truncate mt-1">
                          {entity.highlight}
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={() => onToggleFavorite(entity.id)}
                      className={`p-1 rounded-lg transition-colors cursor-pointer shrink-0 ${
                        isFav
                          ? 'text-amber-500'
                          : 'text-slate-300 opacity-0 group-hover:opacity-100 hover:text-amber-500'
                      }`}
                      title={isFav ? '取消收藏' : '加入收藏'}
                    >
                      <Star className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </aside>
  );
};
