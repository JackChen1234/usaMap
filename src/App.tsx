import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { BASE_MAP_OPTIONS } from './data/categories';
import { ALL_ENTITIES } from './data/entities';
import type { HotspotRegion } from './data/hotspots';
import { UsaMap } from './components/UsaMap';
import { SearchBar } from './components/SearchBar';
import { LayerPanelButton, LayerPanelDropdown } from './components/LayerPanel';
import { ScoreboardButton, ScoreboardDropdown } from './components/ScoreboardPanel';
import { Sidebar } from './components/Sidebar';
import { MapControls } from './components/MapControls';
import { MeasureHud } from './components/MeasureHud';
import type { PlaceSearchResult } from './services/geocodeService';
import { getCurrentLocation } from './services/locationService';
import type {
  BaseMapStyleId,
  LayerCategory,
  MapEntity,
  MeasureMode,
  OverlayLayersState,
  SavedPlace,
  StateInfo,
  UserLocation,
} from './types/map';

const DEFAULT_OVERLAYS: OverlayLayersState = {
  states: true,
  flags: true,
  geoLines: true,
  terminator: false,
  heatmap: false,
  weatherRadar: false,
  weatherCities: false,
  company: true,
  nba: true,
  wnba: true,
  nfl: true,
  mlb: true,
  nhl: true,
  football: true,
  cba: true,
  csl: true,
  university: true,
};

const FAVORITES_STORAGE_KEY = 'usa-map-favorites';
const SAVED_PLACES_STORAGE_KEY = 'usa-map-saved-places';

export function App() {
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [baseStyle, setBaseStyle] = useState<BaseMapStyleId>('3d-city');
  const [overlays, setOverlays] = useState<OverlayLayersState>(DEFAULT_OVERLAYS);
  const [activeFilter, setActiveFilter] = useState<LayerCategory | 'all'>('all');

  const [zoom, setZoom] = useState(2.0);
  const [bearing, setBearing] = useState(0);
  const [pitch, setPitch] = useState(0);
  const [bounds, setBounds] = useState<maplibregl.LngLatBounds | null>(null);

  const [measureMode, setMeasureMode] = useState<MeasureMode>('off');
  const [measurePoints, setMeasurePoints] = useState<Array<[number, number]>>([]);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const userClosedRef = useRef(false);

  const [selectedEntity, setSelectedEntity] = useState<MapEntity | null>(null);
  const [selectedState, setSelectedState] = useState<StateInfo | null>(null);
  const [searchedPlace, setSearchedPlace] = useState<PlaceSearchResult | null>(null);
  const [hoveredEntityId, setHoveredEntityId] = useState<string | null>(null);

  const [matchupOpponent, setMatchupOpponent] = useState<MapEntity | null>(null);
  const [activeMatchupId, setActiveMatchupId] = useState<string | null>(null);

  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locatingLocation, setLocatingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const locationErrorTimerRef = useRef<number | null>(null);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_PLACES_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedPlace[]) : [];
    } catch {
      return [];
    }
  });
  const [showFavoritesRoute, setShowFavoritesRoute] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // ignore storage errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_PLACES_STORAGE_KEY, JSON.stringify(savedPlaces));
    } catch {
      // ignore storage errors
    }
  }, [savedPlaces]);
  const [topRightPanel, setTopRightPanel] = useState<'none' | 'scoreboard' | 'layers'>('none');
  const topRightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (topRightRef.current && !topRightRef.current.contains(e.target as Node)) {
        setTopRightPanel('none');
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTopRightPanel('none');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const isDark = useMemo(
    () => BASE_MAP_OPTIONS.find((o) => o.id === baseStyle)?.isDark ?? false,
    [baseStyle]
  );

  const countsByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of ALL_ENTITIES) {
      map[e.category] = (map[e.category] ?? 0) + 1;
    }
    return map;
  }, []);

  const filteredEntities = useMemo(() => {
    return ALL_ENTITIES.filter((e) => {
      if (!overlays[e.category]) return false;
      if (activeFilter !== 'all' && e.category !== activeFilter) return false;
      return true;
    });
  }, [overlays, activeFilter]);

  const visibleEntities = useMemo(() => {
    if (!bounds) return filteredEntities;
    return filteredEntities.filter((e) => bounds.contains([e.lng, e.lat]));
  }, [filteredEntities, bounds]);

  const favoriteRouteCoords = useMemo<Array<[number, number]>>(() => {
    const entityCoords = favorites
      .map((id) => ALL_ENTITIES.find((e) => e.id === id))
      .filter((e): e is MapEntity => Boolean(e))
      .map((e): [number, number] => [e.lng, e.lat]);
    const placeCoords = savedPlaces.map((p): [number, number] => [p.lng, p.lat]);
    return [...entityCoords, ...placeCoords];
  }, [favorites, savedPlaces]);

  const handleViewportChange = useCallback(
    (newBounds: maplibregl.LngLatBounds, newZoom: number, newBearing: number, newPitch: number) => {
      setBounds(newBounds);
      setZoom(newZoom);
      setBearing(newBearing);
      setPitch(newPitch);
      if (newZoom >= 4.8 && !userClosedRef.current) {
        setSidebarOpen(true);
      }
    },
    []
  );

  const handleToggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => {
      const next = !prev;
      userClosedRef.current = !next;
      return next;
    });
  }, []);

  const handleToggleOverlay = useCallback((key: keyof OverlayLayersState) => {
    setOverlays((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleSetAllOverlays = useCallback((enabled: boolean) => {
    setOverlays({
      states: enabled,
      flags: enabled,
      geoLines: enabled,
      terminator: enabled,
      heatmap: false,
      weatherRadar: false,
      weatherCities: false,
      company: enabled,
      nba: enabled,
      wnba: enabled,
      nfl: enabled,
      mlb: enabled,
      nhl: enabled,
      football: enabled,
      cba: enabled,
      csl: enabled,
      university: enabled,
    });
  }, []);

  const handleSelectEntity = useCallback((entity: MapEntity) => {
    setOverlays((prev) => (prev[entity.category] ? prev : { ...prev, [entity.category]: true }));
    setSelectedEntity(entity);
    setMatchupOpponent(null);
    setActiveMatchupId(null);
    setSidebarOpen(true);
    userClosedRef.current = false;

    const map = mapRef.current;
    if (map) {
      map.flyTo({
        center: [entity.lng, entity.lat],
        zoom: Math.max(map.getZoom(), 10.5),
        duration: 900,
        essential: true,
      });
    }
  }, []);

  const handleSelectState = useCallback((state: StateInfo) => {
    setSelectedEntity(null);
    setSelectedState(state);
    setMatchupOpponent(null);
    setActiveMatchupId(null);
    setSidebarOpen(true);
    userClosedRef.current = false;

    mapRef.current?.flyTo({
      center: [state.lng, state.lat],
      zoom: state.code === 'AK' ? 4.2 : state.code === 'HI' ? 6.5 : 5.8,
      duration: 900,
      essential: true,
    });
  }, []);

  const handleSelectPlace = useCallback((place: PlaceSearchResult) => {
    setSelectedEntity(null);
    setSelectedState(null);
    setMatchupOpponent(null);
    setActiveMatchupId(null);
    setSearchedPlace({ ...place });
  }, []);

  const handleFlyToHotspot = useCallback((hotspot: HotspotRegion) => {
    setSelectedEntity(null);
    setSelectedState(null);
    setSidebarOpen(true);
    userClosedRef.current = false;

    mapRef.current?.flyTo({
      center: [hotspot.lng, hotspot.lat],
      zoom: hotspot.zoom,
      duration: 900,
      essential: true,
    });
  }, []);

  const handleSelectMatchup = useCallback(
    (opponent: MapEntity | null, gameId: string) => {
      if (!opponent || !selectedEntity) {
        setMatchupOpponent(null);
        setActiveMatchupId(null);
        return;
      }
      setMatchupOpponent(opponent);
      setActiveMatchupId(gameId);

      const map = mapRef.current;
      if (map) {
        const b = new maplibregl.LngLatBounds(
          [selectedEntity.lng, selectedEntity.lat],
          [selectedEntity.lng, selectedEntity.lat]
        );
        b.extend([opponent.lng, opponent.lat]);
        map.fitBounds(b, {
          padding: { top: 100, bottom: 80, left: 420, right: 80 },
          duration: 900,
          maxZoom: 8,
        });
      }
    },
    [selectedEntity]
  );

  const handleToggleFavorite = useCallback((id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleToggleSavePlace = useCallback((place: SavedPlace) => {
    setSavedPlaces((prev) =>
      prev.some((p) => p.id === place.id)
        ? prev.filter((p) => p.id !== place.id)
        : [place, ...prev]
    );
  }, []);

  const handleUpdateSavedPlace = useCallback((id: string, patch: Partial<SavedPlace>) => {
    setSavedPlaces((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  const handleImportSavedPlaces = useCallback((imported: SavedPlace[]) => {
    setSavedPlaces((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const newItems = imported.filter((p) => !existingIds.has(p.id));
      return [...newItems, ...prev];
    });
  }, []);

  const handleSelectSavedPlace = useCallback((place: SavedPlace) => {
    setSelectedEntity(null);
    setSelectedState(null);
    setSearchedPlace({
      id: place.id,
      name: place.name,
      address: place.subtitle,
      placeType: place.placeType,
      lat: place.lat,
      lng: place.lng,
    });
  }, []);

  const handleFilterChange = useCallback((cat: LayerCategory | 'all') => {
    setActiveFilter(cat);
    if (cat !== 'all') {
      setOverlays((prev) => (prev[cat] ? prev : { ...prev, [cat]: true }));
    }
  }, []);

  const handleZoomIn = useCallback(() => {
    mapRef.current?.zoomIn({ duration: 300 });
  }, []);

  const handleZoomOut = useCallback(() => {
    mapRef.current?.zoomOut({ duration: 300 });
  }, []);

  const handleResetNorth = useCallback(() => {
    mapRef.current?.easeTo({ bearing: 0, duration: 450 });
  }, []);

  const handleToggle3D = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const nextPitch = map.getPitch() >= 15 ? 0 : 50;
    map.easeTo({ pitch: nextPitch, duration: 500 });
  }, []);

  const handleToggleMeasure = useCallback(() => {
    setMeasureMode((prev) => {
      if (prev === 'off') return 'distance';
      setMeasurePoints([]);
      return 'off';
    });
  }, []);

  const handleAddMeasurePoint = useCallback((pt: [number, number]) => {
    setMeasurePoints((prev) => [...prev, pt]);
  }, []);

  const handleResetWorld = useCallback(() => {
    setSelectedEntity(null);
    setSelectedState(null);
    setMatchupOpponent(null);
    setActiveMatchupId(null);
    mapRef.current?.flyTo({
      center: [20, 22],
      zoom: 2.0,
      pitch: 0,
      bearing: 0,
      duration: 800,
    });
  }, []);

  const flyToUserLocation = useCallback((loc: UserLocation) => {
    mapRef.current?.flyTo({
      center: [loc.lng, loc.lat],
      zoom: loc.source === 'gps' ? 14.5 : 11,
      pitch: 0,
      bearing: 0,
      duration: 900,
      essential: true,
    });
  }, []);

  // Silently show current location marker on mount if permission is already granted
  useEffect(() => {
    let cancelled = false;
    const trySilentLocate = async () => {
      try {
        if (navigator.permissions?.query) {
          const status = await navigator.permissions.query({ name: 'geolocation' });
          if (status.state !== 'granted') return;
        } else {
          return;
        }
        const loc = await getCurrentLocation();
        if (!cancelled) {
          setUserLocation(loc);
        }
      } catch {
        // Ignore silent locate failure
      }
    };
    void trySilentLocate();
    return () => {
      cancelled = true;
      if (locationErrorTimerRef.current) {
        window.clearTimeout(locationErrorTimerRef.current);
      }
    };
  }, []);

  const handleLocateUser = useCallback(async () => {
    if (locationErrorTimerRef.current) {
      window.clearTimeout(locationErrorTimerRef.current);
      locationErrorTimerRef.current = null;
    }
    setLocationError(null);
    setSelectedEntity(null);
    setSelectedState(null);
    setMatchupOpponent(null);
    setActiveMatchupId(null);

    if (userLocation) {
      flyToUserLocation(userLocation);
      // Refresh in background in case user moved
      getCurrentLocation()
        .then((fresh) => setUserLocation(fresh))
        .catch(() => {});
      return;
    }

    setLocatingLocation(true);
    try {
      const loc = await getCurrentLocation();
      setUserLocation(loc);
      flyToUserLocation(loc);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '无法获取当前位置';
      setLocationError(msg);
      locationErrorTimerRef.current = window.setTimeout(() => {
        setLocationError(null);
      }, 4000);
    } finally {
      setLocatingLocation(false);
    }
  }, [userLocation, flyToUserLocation]);

  const handleFlyToAsia = useCallback(() => {
    setSelectedEntity(null);
    setSelectedState(null);
    setSidebarOpen(true);
    mapRef.current?.flyTo({
      center: [114, 31],
      zoom: 3.6,
      pitch: 0,
      duration: 900,
    });
  }, []);

  const handleFlyToEurope = useCallback(() => {
    setSelectedEntity(null);
    setSelectedState(null);
    setSidebarOpen(true);
    mapRef.current?.flyTo({
      center: [6, 48.5],
      zoom: 4.3,
      pitch: 0,
      duration: 900,
    });
  }, []);

  const handleFlyToNorthAmerica = useCallback(() => {
    setSelectedEntity(null);
    setSelectedState(null);
    setSidebarOpen(true);
    mapRef.current?.flyTo({
      center: [-98.5795, 39.8283],
      zoom: 3.8,
      pitch: 0,
      duration: 900,
    });
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden select-none">
      {/* Fullscreen Interactive Map */}
      <UsaMap
        baseStyle={baseStyle}
        showStates={overlays.states}
        showFlags={overlays.flags}
        showGeoLines={overlays.geoLines}
        showTerminator={overlays.terminator}
        showHeatmap={overlays.heatmap}
        showWeatherRadar={overlays.weatherRadar}
        showWeatherCities={overlays.weatherCities}
        measureMode={measureMode}
        measurePoints={measurePoints}
        onAddMeasurePoint={handleAddMeasurePoint}
        filteredEntities={filteredEntities}
        selectedEntity={selectedEntity}
        hoveredEntityId={hoveredEntityId}
        selectedStateCode={selectedState?.code ?? null}
        matchupOpponent={matchupOpponent}
        searchedPlace={searchedPlace}
        userLocation={userLocation}
        savedPlaces={savedPlaces}
        favoriteRouteCoords={favoriteRouteCoords}
        showFavoritesRoute={showFavoritesRoute}
        onSelectEntity={handleSelectEntity}
        onSelectState={handleSelectState}
        onToggleSavePlace={handleToggleSavePlace}
        onViewportChange={handleViewportChange}
        mapRef={mapRef}
      />

      {/* Top-Left Search & Quick Filter Bar */}
      <SearchBar
        entities={ALL_ENTITIES}
        activeFilter={activeFilter}
        onFilterChange={handleFilterChange}
        onSelectEntity={handleSelectEntity}
        onSelectState={handleSelectState}
        onSelectPlace={handleSelectPlace}
        isDark={isDark}
      />

      {/* Left Viewport-Aware Discovery & Detail Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onToggleOpen={handleToggleSidebar}
        visibleEntities={visibleEntities}
        allEntities={ALL_ENTITIES}
        selectedEntity={selectedEntity}
        selectedState={selectedState}
        onClearState={() => setSelectedState(null)}
        onSelectEntity={handleSelectEntity}
        onClearSelected={() => {
          setSelectedEntity(null);
          setMatchupOpponent(null);
          setActiveMatchupId(null);
        }}
        onHoverEntity={setHoveredEntityId}
        onFlyToHotspot={handleFlyToHotspot}
        activeMatchupId={activeMatchupId}
        onSelectMatchup={handleSelectMatchup}
        favorites={favorites}
        onToggleFavorite={handleToggleFavorite}
        savedPlaces={savedPlaces}
        onRemoveSavedPlace={(id) =>
          setSavedPlaces((prev) => prev.filter((p) => p.id !== id))
        }
        onUpdateSavedPlace={handleUpdateSavedPlace}
        onImportSavedPlaces={handleImportSavedPlaces}
        onSelectSavedPlace={handleSelectSavedPlace}
        showFavoritesRoute={showFavoritesRoute}
        onToggleFavoritesRoute={() => setShowFavoritesRoute((p) => !p)}
        zoom={zoom}
        isDark={isDark}
      />

      {/* Unified Top-Right Toolbar: Scoreboard & Layers (zero overlap, mutually exclusive dropdowns) */}
      <div
        ref={topRightRef}
        className="fixed top-4 right-4 z-30 flex flex-col items-end gap-2 pointer-events-auto"
      >
        <div className="flex items-center gap-2">
          <ScoreboardButton
            isOpen={topRightPanel === 'scoreboard'}
            onToggle={() =>
              setTopRightPanel((p) => (p === 'scoreboard' ? 'none' : 'scoreboard'))
            }
            isDark={isDark}
          />
          <LayerPanelButton
            isOpen={topRightPanel === 'layers'}
            onToggle={() =>
              setTopRightPanel((p) => (p === 'layers' ? 'none' : 'layers'))
            }
            isDark={isDark}
          />
        </div>

        {topRightPanel === 'scoreboard' && (
          <ScoreboardDropdown
            allEntities={ALL_ENTITIES}
            onSelectEntity={handleSelectEntity}
            onClose={() => setTopRightPanel('none')}
            isDark={isDark}
          />
        )}

        {topRightPanel === 'layers' && (
          <LayerPanelDropdown
            baseStyle={baseStyle}
            onBaseStyleChange={setBaseStyle}
            overlays={overlays}
            onToggleOverlay={handleToggleOverlay}
            onSetAllOverlays={handleSetAllOverlays}
            countsByCategory={countsByCategory}
            isDark={isDark}
          />
        )}
      </div>

      {/* Bottom-Center Measurement Tool HUD */}
      <MeasureHud
        mode={measureMode}
        points={measurePoints}
        userLocation={userLocation}
        onChangeMode={(m) => setMeasureMode(m)}
        onUndo={() => setMeasurePoints((prev) => prev.slice(0, -1))}
        onClear={() => setMeasurePoints([])}
        onClose={() => {
          setMeasureMode('off');
          setMeasurePoints([]);
        }}
        isDark={isDark}
      />

      {/* Bottom-Right Zoom & Quick-Jump Controls */}
      <MapControls
        zoom={zoom}
        bearing={bearing}
        pitch={pitch}
        measureMode={measureMode}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetWorld={handleResetWorld}
        onResetNorth={handleResetNorth}
        onToggle3D={handleToggle3D}
        onToggleMeasure={handleToggleMeasure}
        onLocateUser={handleLocateUser}
        hasUserLocation={Boolean(userLocation)}
        locatingLocation={locatingLocation}
        locationError={locationError}
        onFlyToAsia={handleFlyToAsia}
        onFlyToEurope={handleFlyToEurope}
        onFlyToNorthAmerica={handleFlyToNorthAmerica}
        isDark={isDark}
      />
    </div>
  );
}

export default App;
