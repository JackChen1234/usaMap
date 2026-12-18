import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
  Search,
  X,
  MapPin,
  Building2,
  Trophy,
  GraduationCap,
  Globe2,
  Loader2,
  History,
  Trash2,
} from 'lucide-react';
import { CATEGORY_LIST, CATEGORY_META } from '../data/categories';
import { US_STATES } from '../data/states';
import { WORLD_CAPITALS } from '../data/worldGeoData';
import { searchPlacesByKeyword, type PlaceSearchResult } from '../services/geocodeService';
import type { LayerCategory, MapEntity, StateInfo } from '../types/map';

interface SearchHistoryItem {
  id: string;
  kind: 'entity' | 'state' | 'place';
  label: string;
  subtitle: string;
  entityId?: string;
  stateCode?: string;
  place?: PlaceSearchResult;
}

const HISTORY_STORAGE_KEY = 'usa-map-search-history';

interface SearchBarProps {
  entities: MapEntity[];
  activeFilter: LayerCategory | 'all';
  onFilterChange: (cat: LayerCategory | 'all') => void;
  onSelectEntity: (entity: MapEntity) => void;
  onSelectState: (state: StateInfo) => void;
  onSelectPlace: (place: PlaceSearchResult) => void;
  isDark?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  entities,
  activeFilter,
  onFilterChange,
  onSelectEntity,
  onSelectState,
  onSelectPlace,
  isDark = false,
}) => {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [remotePlaces, setRemotePlaces] = useState<PlaceSearchResult[]>([]);
  const [loadingRemote, setLoadingRemote] = useState(false);
  const [history, setHistory] = useState<SearchHistoryItem[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SearchHistoryItem[]) : [];
    } catch {
      return [];
    }
  });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore storage errors
    }
  }, [history]);

  const addHistory = (item: SearchHistoryItem) => {
    setHistory((prev) => [item, ...prev.filter((h) => h.id !== item.id)].slice(0, 10));
  };

  const removeHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory((prev) => prev.filter((h) => h.id !== id));
  };

  const clearHistory = () => {
    setHistory([]);
  };

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setRemotePlaces([]);
      setLoadingRemote(false);
      return;
    }
    let cancelled = false;
    setLoadingRemote(true);
    const timer = setTimeout(() => {
      searchPlacesByKeyword(q).then((res) => {
        if (!cancelled) {
          setRemotePlaces(res);
          setLoadingRemote(false);
        }
      });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { capitals: [], states: [], entities: [] };

    const matchedCapitals = WORLD_CAPITALS.filter(
      (c) =>
        c.countryZh.toLowerCase().includes(q) ||
        c.countryEn.toLowerCase().includes(q) ||
        c.capitalZh.toLowerCase().includes(q) ||
        c.capitalEn.toLowerCase().includes(q) ||
        c.code.toLowerCase() === q
    ).slice(0, 4);

    const matchedStates = US_STATES.filter(
      (s) =>
        s.nameZh.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.code.toLowerCase() === q ||
        s.capitalZh.toLowerCase().includes(q)
    ).slice(0, 4);

    const matchedEntities = entities
      .filter(
        (e) =>
          e.nameZh.toLowerCase().includes(q) ||
          e.nameEn.toLowerCase().includes(q) ||
          e.shortName.toLowerCase().includes(q) ||
          e.city.toLowerCase().includes(q) ||
          e.state.toLowerCase().includes(q) ||
          e.venueOrHQ.toLowerCase().includes(q)
      )
      .slice(0, 10);

    return { capitals: matchedCapitals, states: matchedStates, entities: matchedEntities };
  }, [query, entities]);

  const showDropdown = focused && query.trim().length > 0;
  const showHistoryDropdown = focused && query.trim().length === 0 && history.length > 0;

  const pickEntity = (entity: MapEntity) => {
    addHistory({
      id: `entity:${entity.id}`,
      kind: 'entity',
      label: entity.nameZh,
      subtitle: `${entity.nameEn} · ${entity.city}, ${entity.stateCode}`,
      entityId: entity.id,
    });
    onSelectEntity(entity);
    setFocused(false);
  };

  const pickState = (s: StateInfo) => {
    addHistory({
      id: `state:${s.code}`,
      kind: 'state',
      label: s.nameZh,
      subtitle: `${s.nameEn} (${s.code})`,
      stateCode: s.code,
    });
    onSelectState(s);
    setFocused(false);
  };

  const pickPlace = (place: PlaceSearchResult) => {
    addHistory({
      id: `place:${place.id}`,
      kind: 'place',
      label: place.name,
      subtitle: place.address,
      place,
    });
    onSelectPlace(place);
    setFocused(false);
  };

  const handleHistoryClick = (item: SearchHistoryItem) => {
    if (item.kind === 'entity' && item.entityId) {
      const found = entities.find((e) => e.id === item.entityId);
      if (found) pickEntity(found);
    } else if (item.kind === 'state' && item.stateCode) {
      const found = US_STATES.find((s) => s.code === item.stateCode);
      if (found) pickState(found);
    } else if (item.kind === 'place' && item.place) {
      pickPlace(item.place);
    }
  };

  const getCategoryIcon = (cat: LayerCategory) => {
    if (cat === 'company') return <Building2 className="w-3.5 h-3.5" />;
    if (cat === 'university') return <GraduationCap className="w-3.5 h-3.5" />;
    return <Trophy className="w-3.5 h-3.5" />;
  };

  return (
    <div
      ref={containerRef}
      className="fixed top-4 left-4 z-30 w-[calc(100vw-8.5rem)] sm:w-[388px] flex flex-col gap-2 pointer-events-auto"
    >
      {/* Search Input Box */}
      <div
        className={`relative flex items-center rounded-2xl shadow-lg border backdrop-blur-md transition-all ${
          isDark
            ? 'bg-slate-900/90 border-slate-700/80 text-slate-100'
            : 'bg-white/92 border-slate-200/90 text-slate-800'
        } ${focused ? 'ring-2 ring-blue-500/50' : ''}`}
      >
        <Search className="w-4 h-4 ml-3.5 text-slate-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              if (results.entities.length > 0) {
                pickEntity(results.entities[0]);
              } else if (results.states.length > 0) {
                pickState(results.states[0]);
              } else if (remotePlaces.length > 0) {
                pickPlace(remotePlaces[0]);
              }
            }
          }}
          placeholder="搜索全球地标、名企、NBA/足球豪门、高校或任意地址..."
          className="w-full bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-slate-400"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="p-1.5 mr-2 rounded-full hover:bg-slate-200/50 dark:hover:bg-slate-700/50 text-slate-400"
            title="清除搜索"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Quick Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          onClick={() => onFilterChange('all')}
          className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap shadow-sm border backdrop-blur-md transition-all cursor-pointer ${
            activeFilter === 'all'
              ? 'bg-slate-900 text-white border-slate-900 dark:bg-blue-600 dark:border-blue-500'
              : isDark
              ? 'bg-slate-900/85 text-slate-300 border-slate-700/70 hover:bg-slate-800'
              : 'bg-white/90 text-slate-700 border-slate-200/80 hover:bg-slate-50'
          }`}
        >
          全部
        </button>
        {CATEGORY_LIST.map((cat) => {
          const isActive = activeFilter === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onFilterChange(isActive ? 'all' : cat.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap shadow-sm border backdrop-blur-md transition-all cursor-pointer ${
                isActive
                  ? 'text-white border-transparent shadow-md'
                  : isDark
                  ? 'bg-slate-900/85 text-slate-300 border-slate-700/70 hover:bg-slate-800'
                  : 'bg-white/90 text-slate-700 border-slate-200/80 hover:bg-slate-50'
              }`}
              style={isActive ? { backgroundColor: cat.color } : undefined}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: isActive ? '#ffffff' : cat.color }}
              />
              {cat.labelZh}
            </button>
          );
        })}
      </div>

      {/* Autocomplete Dropdown */}
      {showDropdown && (
        <div
          className={`rounded-2xl shadow-2xl border backdrop-blur-md max-h-[380px] overflow-y-auto custom-scrollbar divide-y ${
            isDark
              ? 'bg-slate-900/95 border-slate-700 text-slate-100 divide-slate-800'
              : 'bg-white/95 border-slate-200 text-slate-800 divide-slate-100'
          }`}
        >
          {results.capitals.length === 0 &&
          results.states.length === 0 &&
          results.entities.length === 0 &&
          remotePlaces.length === 0 &&
          !loadingRemote ? (
            <div className="px-4 py-6 text-center text-sm text-slate-400">
              未找到与 “{query}” 相关的地点或机构
            </div>
          ) : (
            <>
              {results.capitals.length > 0 && (
                <div className="p-2">
                  <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    国家与首都
                  </div>
                  {results.capitals.map((c) => (
                    <button
                      key={`cap-${c.code}`}
                      onClick={() =>
                        pickPlace({
                          id: `cap-${c.code}`,
                          name: `${c.capitalZh} (${c.countryZh}首都)`,
                          address: `${c.countryZh} · ${c.capitalEn}, ${c.countryEn}`,
                          placeType: '国家首都',
                          lat: c.lat,
                          lng: c.lng,
                        })
                      }
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                        isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="p-1.5 rounded-lg bg-rose-500/15 text-rose-500">
                          <MapPin className="w-3.5 h-3.5" />
                        </span>
                        <div>
                          <div className="text-sm font-medium">
                            ★ {c.capitalZh} · {c.countryZh}
                          </div>
                          <div className="text-xs text-slate-400">
                            {c.capitalEn}, {c.countryEn}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-500">
                        首都
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {results.states.length > 0 && (
                <div className="p-2">
                  <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    行政区划 / 州
                  </div>
                  {results.states.map((s) => (
                    <button
                      key={s.code}
                      onClick={() => pickState(s)}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                        isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-600">
                          <MapPin className="w-3.5 h-3.5" />
                        </span>
                        <div>
                          <div className="text-sm font-medium">{s.nameZh}</div>
                          <div className="text-xs text-slate-400">
                            {s.nameEn} · 首府 {s.capitalZh}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800 text-slate-500">
                        {s.code}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {results.entities.length > 0 && (
                <div className="p-2">
                  <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    名企 · 球队 · 高校
                  </div>
                  {results.entities.map((entity) => {
                    const meta = CATEGORY_META[entity.category];
                    return (
                      <button
                        key={entity.id}
                        onClick={() => pickEntity(entity)}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                          isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="p-1.5 rounded-lg text-white shrink-0"
                            style={{ backgroundColor: meta.color }}
                          >
                            {getCategoryIcon(entity.category)}
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">
                              {entity.nameZh}{' '}
                              <span className="text-xs font-normal text-slate-400">
                                {entity.nameEn}
                              </span>
                            </div>
                            <div className="text-xs text-slate-400 truncate">
                              {entity.city}, {entity.stateCode} · {entity.venueOrHQ}
                            </div>
                          </div>
                        </div>
                        <span
                          className="ml-2 shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full text-white"
                          style={{ backgroundColor: meta.color }}
                        >
                          {meta.labelEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Global OSM Keyword Search Results */}
              {(loadingRemote || remotePlaces.length > 0) && (
                <div className="p-2">
                  <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                    <span>全球地区 / 建筑 / 关键字搜索</span>
                    {loadingRemote && <Loader2 className="w-3 h-3 animate-spin text-blue-500" />}
                  </div>
                  {remotePlaces.map((place) => (
                    <button
                      key={place.id}
                      onClick={() => pickPlace(place)}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                        isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="p-1.5 rounded-lg bg-sky-500/15 text-sky-600 shrink-0">
                          <Globe2 className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{place.name}</div>
                          <div className="text-xs text-slate-400 truncate">{place.address}</div>
                        </div>
                      </div>
                      {place.placeType && (
                        <span className="ml-2 shrink-0 text-[10px] px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-500">
                          {place.placeType}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Search History Dropdown */}
      {showHistoryDropdown && (
        <div
          className={`rounded-2xl shadow-2xl border backdrop-blur-md max-h-[320px] overflow-y-auto custom-scrollbar ${
            isDark
              ? 'bg-slate-900/95 border-slate-700 text-slate-100'
              : 'bg-white/95 border-slate-200 text-slate-800'
          }`}
        >
          <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-200/40 dark:border-slate-800">
            <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
              <History className="w-3.5 h-3.5" />
              最近搜索记录
            </span>
            <button
              onClick={clearHistory}
              className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              清空记录
            </button>
          </div>
          <div className="p-2 space-y-0.5">
            {history.map((item) => (
              <div
                key={item.id}
                onClick={() => handleHistoryClick(item)}
                className={`group flex items-center justify-between px-2.5 py-2 rounded-xl cursor-pointer transition-colors ${
                  isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <History className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-medium truncate">{item.label}</div>
                    <div className="text-[10px] text-slate-400 truncate">{item.subtitle}</div>
                  </div>
                </div>
                <button
                  onClick={(e) => removeHistoryItem(item.id, e)}
                  className="p-1 rounded-md text-slate-400 opacity-0 group-hover:opacity-100 hover:text-rose-500 transition-all cursor-pointer shrink-0"
                  title="删除此记录"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
