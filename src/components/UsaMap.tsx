import React, { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { BASE_MAP_OPTIONS, CATEGORY_META } from '../data/categories';
import { ENTITY_BY_ID } from '../data/entities';
import { US_STATES } from '../data/states';
import {
  createArcGeoJSON,
  entitiesToGeoJSON,
  getDayNightTerminatorGeoJSON,
} from '../utils/geo';
import {
  EMPTY_FC,
  applyBaseMapTheme,
  buildMapStyle,
  runWhenMapLayersReady,
} from '../utils/mapStyle';
import { makeSavedPlaceId, renderLocationPopupHtml } from '../utils/locationPopup';
import {
  reverseLookupLocation,
  type ClickedLocationInfo,
  type PlaceSearchResult,
} from '../services/geocodeService';
import {
  fetchGlobalCitiesWeather,
  fetchRainViewerRadarTileUrl,
  fetchWeather,
} from '../services/weatherService';
import type {
  BaseMapStyleId,
  MapEntity,
  MeasureMode,
  SavedPlace,
  StateInfo,
  UserLocation,
} from '../types/map';

interface UsaMapProps {
  baseStyle: BaseMapStyleId;
  showStates: boolean;
  showFlags: boolean;
  showGeoLines: boolean;
  showTerminator: boolean;
  showHeatmap: boolean;
  showWeatherRadar: boolean;
  showWeatherCities: boolean;
  measureMode: MeasureMode;
  measurePoints: Array<[number, number]>;
  onAddMeasurePoint: (point: [number, number]) => void;
  filteredEntities: MapEntity[];
  selectedEntity: MapEntity | null;
  hoveredEntityId: string | null;
  selectedStateCode: string | null;
  matchupOpponent: MapEntity | null;
  searchedPlace: PlaceSearchResult | null;
  userLocation: UserLocation | null;
  savedPlaces: SavedPlace[];
  favoriteRouteCoords: Array<[number, number]>;
  showFavoritesRoute: boolean;
  onSelectEntity: (entity: MapEntity) => void;
  onSelectState: (state: StateInfo) => void;
  onToggleSavePlace: (place: SavedPlace) => void;
  onViewportChange: (
    bounds: maplibregl.LngLatBounds,
    zoom: number,
    bearing: number,
    pitch: number
  ) => void;
  mapRef: React.MutableRefObject<maplibregl.Map | null>;
}

export const UsaMap: React.FC<UsaMapProps> = ({
  baseStyle,
  showStates,
  showFlags,
  showGeoLines,
  showTerminator,
  showHeatmap,
  showWeatherRadar,
  showWeatherCities,
  measureMode,
  measurePoints,
  onAddMeasurePoint,
  filteredEntities,
  selectedEntity,
  hoveredEntityId,
  selectedStateCode,
  matchupOpponent,
  searchedPlace,
  userLocation,
  savedPlaces,
  favoriteRouteCoords,
  showFavoritesRoute,
  onSelectEntity,
  onSelectState,
  onToggleSavePlace,
  onViewportChange,
  mapRef,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pulseMarkerRef = useRef<maplibregl.Marker | null>(null);
  const opponentMarkerRef = useRef<maplibregl.Marker | null>(null);
  const userLocationMarkerRef = useRef<maplibregl.Marker | null>(null);
  const clickPinMarkerRef = useRef<maplibregl.Marker | null>(null);
  const clickPopupRef = useRef<maplibregl.Popup | null>(null);
  const hoverPopupRef = useRef<maplibregl.Popup | null>(null);

  const onSelectRef = useRef(onSelectEntity);
  const onSelectStateRef = useRef(onSelectState);
  const onToggleSavePlaceRef = useRef(onToggleSavePlace);
  const savedPlacesRef = useRef(savedPlaces);
  const onViewportRef = useRef(onViewportChange);
  const measureModeRef = useRef(measureMode);
  const onAddMeasurePointRef = useRef(onAddMeasurePoint);

  onSelectRef.current = onSelectEntity;
  onSelectStateRef.current = onSelectState;
  onToggleSavePlaceRef.current = onToggleSavePlace;
  savedPlacesRef.current = savedPlaces;
  onViewportRef.current = onViewportChange;
  measureModeRef.current = measureMode;
  onAddMeasurePointRef.current = onAddMeasurePoint;

  const showLocationPopup = async (
    map: maplibregl.Map,
    lng: number,
    lat: number,
    initialOverride?: Partial<ClickedLocationInfo>
  ) => {
    clickPinMarkerRef.current?.remove();
    const pinEl = document.createElement('div');
    pinEl.innerHTML = `
      <div style="width:16px;height:16px;border-radius:999px;background:#2563eb;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(37,99,235,0.55);"></div>
    `;
    clickPinMarkerRef.current = new maplibregl.Marker({ element: pinEl })
      .setLngLat([lng, lat])
      .addTo(map);

    const renderPopup = (info: ClickedLocationInfo, weather?: Awaited<ReturnType<typeof fetchWeather>>) =>
      renderLocationPopupHtml(
        info,
        savedPlacesRef.current.some((p) => p.id === makeSavedPlaceId(info.lat, info.lng)),
        weather
      );

    clickPopupRef.current?.remove();
    const popup = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 14,
    })
      .setLngLat([lng, lat])
      .setHTML(renderPopup({ lat, lng, loading: true, ...initialOverride }))
      .addTo(map);

    popup.on('close', () => {
      clickPinMarkerRef.current?.remove();
      clickPinMarkerRef.current = null;
    });
    clickPopupRef.current = popup;

    let currentInfo: ClickedLocationInfo = { lat, lng, loading: true, ...initialOverride };

    const attachPopupHandlers = () => {
      const saveBtn = document.getElementById('save-place-btn');
      if (saveBtn) {
        saveBtn.onclick = () => {
          const pid = makeSavedPlaceId(currentInfo.lat, currentInfo.lng);
          onToggleSavePlaceRef.current({
            id: pid,
            name: currentInfo.buildingName || `地图标记 (${currentInfo.lat.toFixed(4)}, ${currentInfo.lng.toFixed(4)})`,
            subtitle: currentInfo.address || `${currentInfo.lat.toFixed(5)}, ${currentInfo.lng.toFixed(5)}`,
            lat: currentInfo.lat,
            lng: currentInfo.lng,
            placeType: currentInfo.placeType,
          });
          const nowSaved = !savedPlacesRef.current.some((p) => p.id === pid);
          saveBtn.textContent = nowSaved ? '★ 已收藏' : '☆ 收藏';
          saveBtn.style.background = nowSaved ? 'rgba(245,158,11,0.28)' : 'rgba(148,163,184,0.16)';
          saveBtn.style.color = nowSaved ? '#fcd34d' : '#e2e8f0';
        };
      }
      const copyBtn = document.getElementById('copy-coord-btn');
      if (copyBtn) {
        copyBtn.onclick = () => {
          const val = copyBtn.getAttribute('data-coord') || '';
          navigator.clipboard?.writeText(val);
          copyBtn.textContent = '已复制 ✓';
          setTimeout(() => {
            copyBtn.textContent = '复制';
          }, 1500);
        };
      }
      const closeBtn = document.getElementById('close-coord-popup-btn');
      if (closeBtn) {
        closeBtn.onclick = () => {
          popup.remove();
        };
      }
    };
    attachPopupHandlers();

    const [resolved, weather] = await Promise.all([
      reverseLookupLocation(lat, lng),
      fetchWeather(lat, lng),
    ]);
    if (clickPopupRef.current === popup && popup.isOpen()) {
      currentInfo = {
        ...resolved,
        buildingName: resolved.buildingName ?? initialOverride?.buildingName,
        address: resolved.address ?? initialOverride?.address,
        placeType: resolved.placeType ?? initialOverride?.placeType,
        loading: false,
      };
      popup.setHTML(renderPopup(currentInfo, weather));
      attachPopupHandlers();
    }
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const initialOpt = BASE_MAP_OPTIONS.find((o) => o.id === baseStyle) ?? BASE_MAP_OPTIONS[0];

    const map = new maplibregl.Map({
      container: containerRef.current,
      center: [20, 22],
      zoom: 2.0,
      minZoom: 1.4,
      maxZoom: 18,
      pitch: 0,
      bearing: 0,
      attributionControl: false,
      style: buildMapStyle({
        initialOpt,
        baseStyle,
        filteredEntities,
        showTerminator,
        showGeoLines,
        showHeatmap,
        showWeatherCities,
      }),
    });

    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');

    const loadingFlagIds = new Set<string>();
    map.on('styleimagemissing', (e) => {
      const id = e.id;
      if (!id.startsWith('flag-') || loadingFlagIds.has(id) || map.hasImage(id)) return;
      const iso2 = id.slice(5).toLowerCase();
      if (!/^[a-z]{2}$/.test(iso2)) return;

      loadingFlagIds.add(id);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (map.hasImage(id)) return;
        const w = img.naturalWidth || 80;
        const h = img.naturalHeight || 56;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
          ctx.lineWidth = 2;
          ctx.strokeRect(1, 1, w - 2, h - 2);
          const imageData = ctx.getImageData(0, 0, w, h);
          map.addImage(id, imageData, { pixelRatio: 2 });
        }
      };
      img.onerror = () => {
        if (!map.hasImage(id)) {
          map.addImage(id, { width: 1, height: 1, data: new Uint8Array(4) });
        }
      };
      img.src = `https://flagcdn.com/w80/${iso2}.png`;
    });

    const hoverPopup = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 14,
    });
    hoverPopupRef.current = hoverPopup;

    const handleMoveEnd = () => {
      onViewportRef.current(map.getBounds(), map.getZoom(), map.getBearing(), map.getPitch());
    };

    map.on('load', handleMoveEnd);
    map.on('moveend', handleMoveEnd);
    map.on('rotate', handleMoveEnd);

    // Click cluster to zoom in
    map.on('click', 'clusters', async (e) => {
      const features = map.queryRenderedFeatures(e.point, { layers: ['clusters'] });
      if (!features.length) return;
      const clusterId = features[0].properties.cluster_id;
      const source = map.getSource('entities') as maplibregl.GeoJSONSource;
      try {
        const zoom = await source.getClusterExpansionZoom(clusterId);
        const coords = (features[0].geometry as GeoJSON.Point).coordinates as [number, number];
        map.easeTo({
          center: coords,
          zoom: Math.max(zoom, 6.2),
          duration: 600,
        });
      } catch {
        // ignore cluster zoom errors
      }
    });

    // Click unclustered point
    map.on('click', 'unclustered-point', (e) => {
      const features = map.queryRenderedFeatures(e.point, { layers: ['unclustered-point'] });
      if (!features.length) return;
      const id = features[0].properties.id as string;
      const entity = ENTITY_BY_ID[id];
      if (entity) {
        onSelectRef.current(entity);
      }
    });

    // Click saved custom place star
    map.on('click', 'saved-places-point', (e) => {
      const features = map.queryRenderedFeatures(e.point, { layers: ['saved-places-point'] });
      if (!features.length) return;
      const id = features[0].properties.id as string;
      const saved = savedPlacesRef.current.find((p) => p.id === id);
      if (saved) {
        void showLocationPopup(map, saved.lng, saved.lat, {
          buildingName: saved.name,
          address: saved.subtitle,
          placeType: saved.placeType,
        });
      }
    });

    map.on('mouseenter', 'saved-places-point', () => {
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', 'saved-places-point', () => {
      map.getCanvas().style.cursor = '';
    });

    // Click world capital point
    map.on('click', 'capital-points', (e) => {
      const features = map.queryRenderedFeatures(e.point, { layers: ['capital-points'] });
      if (!features.length) return;
      const props = features[0].properties;
      const coords = (features[0].geometry as GeoJSON.Point).coordinates as [number, number];
      map.flyTo({
        center: coords,
        zoom: Math.max(map.getZoom(), 7.5),
        duration: 800,
      });
      void showLocationPopup(map, coords[0], coords[1], {
        buildingName: `${props.capitalZh} (${props.capitalEn})`,
        address: `${props.countryZh} (${props.countryEn}) 首都`,
        placeType: '国家首都',
      });
    });

    map.on('mouseenter', 'capital-points', () => {
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', 'capital-points', () => {
      map.getCanvas().style.cursor = '';
    });

    // Click major world city point
    map.on('click', 'major-city-points', (e) => {
      const features = map.queryRenderedFeatures(e.point, { layers: ['major-city-points'] });
      if (!features.length) return;
      const props = features[0].properties;
      const coords = (features[0].geometry as GeoJSON.Point).coordinates as [number, number];
      map.flyTo({
        center: coords,
        zoom: Math.max(map.getZoom(), 7.5),
        duration: 800,
      });
      void showLocationPopup(map, coords[0], coords[1], {
        buildingName: `${props.nameZh} (${props.nameEn})`,
        address: `${props.countryZh} · 重要城市`,
        placeType: '重要城市',
      });
    });

    map.on('mouseenter', 'major-city-points', () => {
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', 'major-city-points', () => {
      map.getCanvas().style.cursor = '';
    });

    // Click country name or flag label to fly to country
    map.on('click', 'country-labels-layer', (e) => {
      const features = map.queryRenderedFeatures(e.point, { layers: ['country-labels-layer'] });
      if (!features.length) return;
      const props = features[0].properties;
      const coords = (features[0].geometry as GeoJSON.Point).coordinates as [number, number];
      map.flyTo({
        center: coords,
        zoom: Math.max(map.getZoom(), 4.8),
        duration: 850,
      });
      void showLocationPopup(map, coords[0], coords[1], {
        buildingName:
          props.nameEn && props.nameEn !== props.nameZh
            ? `${props.nameZh} (${props.nameEn})`
            : props.nameZh,
        address: '国家 / 地区',
        placeType: '国家与地区',
      });
    });

    map.on('mouseenter', 'country-labels-layer', () => {
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', 'country-labels-layer', () => {
      map.getCanvas().style.cursor = '';
    });

    // Click anywhere on map: measurement mode OR show coordinates + reverse-geocoded building name & summary
    map.on('click', async (e) => {
      if (measureModeRef.current !== 'off') {
        onAddMeasurePointRef.current([e.lngLat.lng, e.lngLat.lat]);
        return;
      }

      const hitEntities = map.queryRenderedFeatures(e.point, {
        layers: [
          'unclustered-point',
          'clusters',
          'saved-places-point',
          'capital-points',
          'major-city-points',
          'country-labels-layer',
        ],
      });
      if (hitEntities.length > 0) return;

      const { lng, lat } = e.lngLat;

      // Only trigger state selection & zoom when in macro view (zoom < 5.2)
      if (map.getZoom() < 5.2) {
        const stateFeatures = map.queryRenderedFeatures(e.point, { layers: ['states-fill'] });
        if (stateFeatures.length > 0) {
          const code = stateFeatures[0].properties?.code as string | undefined;
          const stateInfo = code ? US_STATES.find((s) => s.code === code) : undefined;
          if (stateInfo) {
            onSelectStateRef.current(stateInfo);
          }
        }
      }

      // Show coordinate, bridge & building popup when zoomed in (>= 12)
      if (map.getZoom() >= 12) {
        void showLocationPopup(map, lng, lat);
      }
    });

    // Hover Tooltip on unclustered points
    map.on('mouseenter', 'unclustered-point', (e) => {
      map.getCanvas().style.cursor = 'pointer';
      const features = map.queryRenderedFeatures(e.point, { layers: ['unclustered-point'] });
      if (!features.length) return;
      const id = features[0].properties.id as string;
      const entity = ENTITY_BY_ID[id];
      if (!entity) return;
      const meta = CATEGORY_META[entity.category];

      hoverPopup
        .setLngLat([entity.lng, entity.lat])
        .setHTML(
          `<div style="background: rgba(15,23,42,0.92); color: #f8fafc; padding: 8px 11px; border-radius: 10px; font-size: 12px; max-width: 230px; box-shadow: 0 10px 25px rgba(0,0,0,0.3); backdrop-filter: blur(8px);">
            <div style="display:flex; align-items:center; gap:6px; margin-bottom:2px;">
              <span style="display:inline-block; width:8px; height:8px; border-radius:999px; background:${meta.color};"></span>
              <strong style="font-size:13px;">${entity.nameZh}</strong>
            </div>
            <div style="color:#94a3b8; font-size:11px; margin-bottom:3px;">${entity.city}, ${entity.stateCode} · ${meta.labelEn}</div>
            <div style="color:#e2e8f0; font-size:11px; line-height:1.35;">${entity.highlight}</div>
          </div>`
        )
        .addTo(map);
    });

    map.on('mouseleave', 'unclustered-point', () => {
      map.getCanvas().style.cursor = '';
      hoverPopup.remove();
    });

    map.on('mouseenter', 'clusters', () => {
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', 'clusters', () => {
      map.getCanvas().style.cursor = '';
    });

    // Click weather city badge -> open location & weather popup
    map.on('click', 'weather-cities-circle', (e) => {
      if (measureModeRef.current !== 'off') return;
      const features = map.queryRenderedFeatures(e.point, { layers: ['weather-cities-circle'] });
      if (!features.length) return;
      const coords = (features[0].geometry as GeoJSON.Point).coordinates as [number, number];
      const nameZh = (features[0].properties?.nameZh as string) || '城市气象';
      void showLocationPopup(map, coords[0], coords[1], {
        buildingName: nameZh,
        placeType: '城市气象实况',
      });
    });
    map.on('mouseenter', 'weather-cities-circle', () => {
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', 'weather-cities-circle', () => {
      map.getCanvas().style.cursor = '';
    });

    mapRef.current = map;

    return () => {
      hoverPopup.remove();
      clickPopupRef.current?.remove();
      clickPinMarkerRef.current?.remove();
      pulseMarkerRef.current?.remove();
      opponentMarkerRef.current?.remove();
      userLocationMarkerRef.current?.remove();
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update Base Map Tile Source, 3D Buildings visibility, Pitch & Dark/Light label colors
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    return runWhenMapLayersReady(
      map,
      () => Boolean(map.getLayer('basemap-layer')),
      () => {
        const opt = BASE_MAP_OPTIONS.find((o) => o.id === baseStyle) ?? BASE_MAP_OPTIONS[0];
        const source = map.getSource('raster-basemap') as maplibregl.RasterTileSource | undefined;
        if (source && typeof source.setTiles === 'function') {
          source.setTiles([opt.tileUrl]);
        }

        const is3D = baseStyle === '3d-city';
        if (map.getLayer('3d-buildings')) {
          map.setLayoutProperty('3d-buildings', 'visibility', is3D ? 'visible' : 'none');
        }
        map.easeTo({
          pitch: is3D && map.getZoom() >= 8 ? 52 : 0,
          bearing: is3D && map.getZoom() >= 8 ? -12 : 0,
          duration: 700,
        });
        applyBaseMapTheme(map, opt.isDark);
      }
    );
  }, [baseStyle, mapRef]);

  // Toggle State/Country Boundaries & Country Flags/Cities independently
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    return runWhenMapLayersReady(
      map,
      () => Boolean(map.getLayer('continents-line')),
      () => {
        const boundaryVis = showStates ? 'visible' : 'none';
        for (const layerId of [
          'continents-line',
          'countries-line',
          'openfreemap-countries-line',
          'subnational-states-line',
          'continent-labels-layer',
          'states-fill',
          'states-line',
          'state-labels-layer',
          'states-highlight',
          'states-highlight-line',
        ]) {
          if (map.getLayer(layerId)) {
            map.setLayoutProperty(layerId, 'visibility', boundaryVis);
          }
        }

        const flagCityVis = showFlags ? 'visible' : 'none';
        for (const layerId of [
          'country-labels-layer',
          'capital-points',
          'capital-labels',
          'major-city-points',
          'major-city-labels',
          'openfreemap-cities-layer',
          'openfreemap-towns-layer',
        ]) {
          if (map.getLayer(layerId)) {
            map.setLayoutProperty(layerId, 'visibility', flagCityVis);
          }
        }

        const codeFilter = ['==', ['get', 'code'], selectedStateCode ?? ''] as maplibregl.FilterSpecification;
        if (map.getLayer('states-highlight')) {
          map.setFilter('states-highlight', codeFilter);
        }
        if (map.getLayer('states-highlight-line')) {
          map.setFilter('states-highlight-line', codeFilter);
        }
      }
    );
  }, [showStates, showFlags, selectedStateCode, mapRef]);

  // Update Entities GeoJSON when filters/layers change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const updateData = () => {
      const geojson = entitiesToGeoJSON(filteredEntities);
      const source = map.getSource('entities') as maplibregl.GeoJSONSource | undefined;
      if (source) {
        source.setData(geojson);
      }
      const rawSource = map.getSource('entities-raw') as maplibregl.GeoJSONSource | undefined;
      if (rawSource) {
        rawSource.setData(geojson);
      }
    };
    if (map.isStyleLoaded()) {
      updateData();
    } else {
      map.once('load', updateData);
    }
  }, [filteredEntities, mapRef]);

  // Toggle Geographic Reference Lines, Terminator & Heatmap Visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const applyVisibility = () => {
      const geoVis = showGeoLines ? 'visible' : 'none';
      if (map.getLayer('geo-ref-lines-layer')) {
        map.setLayoutProperty('geo-ref-lines-layer', 'visibility', geoVis);
      }
      if (map.getLayer('geo-ref-labels-layer')) {
        map.setLayoutProperty('geo-ref-labels-layer', 'visibility', geoVis);
      }

      const termVis = showTerminator ? 'visible' : 'none';
      if (map.getLayer('day-night-fill')) {
        map.setLayoutProperty('day-night-fill', 'visibility', termVis);
      }
      if (map.getLayer('day-night-line')) {
        map.setLayoutProperty('day-night-line', 'visibility', termVis);
      }
      if (showTerminator) {
        const termSource = map.getSource('day-night-terminator') as maplibregl.GeoJSONSource | undefined;
        termSource?.setData(getDayNightTerminatorGeoJSON());
      }

      const heatVis = showHeatmap ? 'visible' : 'none';
      if (map.getLayer('entities-heatmap')) {
        map.setLayoutProperty('entities-heatmap', 'visibility', heatVis);
      }
    };

    if (map.getLayer('day-night-fill') || map.getLayer('geo-ref-lines-layer')) {
      applyVisibility();
    } else {
      map.once('styledata', applyVisibility);
      map.once('load', applyVisibility);
      return () => {
        map.off('styledata', applyVisibility);
        map.off('load', applyVisibility);
      };
    }
  }, [showGeoLines, showTerminator, showHeatmap, mapRef]);

  // Refresh Day/Night Terminator every 60s when active
  useEffect(() => {
    if (!showTerminator) return;
    const timer = window.setInterval(() => {
      const map = mapRef.current;
      if (!map) return;
      const termSource = map.getSource('day-night-terminator') as maplibregl.GeoJSONSource | undefined;
      termSource?.setData(getDayNightTerminatorGeoJSON());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [showTerminator, mapRef]);

  // Update Measurement Tool Geometry & Cursor
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.getCanvas().style.cursor = measureMode !== 'off' ? 'crosshair' : '';

    return runWhenMapLayersReady(
      map,
      () => Boolean(map.getSource('measure-data')),
      () => {
        const src = map.getSource('measure-data') as maplibregl.GeoJSONSource | undefined;
        if (!src) return;

        const features: GeoJSON.Feature[] = measurePoints.map((pt, idx) => ({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: pt },
          properties: { index: idx },
        }));

        if (measurePoints.length >= 2) {
          if (measureMode === 'area' && measurePoints.length >= 3) {
            features.push({
              type: 'Feature',
              geometry: {
                type: 'Polygon',
                coordinates: [[...measurePoints, measurePoints[0]]],
              },
              properties: {},
            });
          } else {
            features.push({
              type: 'Feature',
              geometry: {
                type: 'LineString',
                coordinates: measurePoints,
              },
              properties: {},
            });
          }
        }

        src.setData({ type: 'FeatureCollection', features });
      }
    );
  }, [measureMode, measurePoints, mapRef]);

  // Global Precipitation Radar Raster Overlay (RainViewer)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    let cancelled = false;
    const syncRadar = async () => {
      if (!showWeatherRadar) {
        if (map.getLayer('weather-radar-layer')) {
          map.setLayoutProperty('weather-radar-layer', 'visibility', 'none');
        }
        return;
      }

      const radar = await fetchRainViewerRadarTileUrl();
      if (cancelled || !radar) return;

      if (map.getLayer('weather-radar-layer')) {
        map.setLayoutProperty('weather-radar-layer', 'visibility', 'visible');
        return;
      }

      if (!map.getSource('weather-radar-src')) {
        map.addSource('weather-radar-src', {
          type: 'raster',
          tiles: [radar.tileUrl],
          tileSize: 256,
          maxzoom: 12,
        });
      }

      map.addLayer(
        {
          id: 'weather-radar-layer',
          type: 'raster',
          source: 'weather-radar-src',
          paint: {
            'raster-opacity': 0.65,
            'raster-fade-duration': 200,
          },
        },
        map.getLayer('continents-line') ? 'continents-line' : undefined
      );
    };

    const cleanup = runWhenMapLayersReady(
      map,
      () => Boolean(map.getLayer('basemap-layer')),
      () => void syncRadar()
    );

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [showWeatherRadar, mapRef]);

  // Global Major Cities Real-Time Temperature & Weather Labels
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    let cancelled = false;
    const syncCities = async () => {
      const vis = showWeatherCities ? 'visible' : 'none';
      if (map.getLayer('weather-cities-circle')) {
        map.setLayoutProperty('weather-cities-circle', 'visibility', vis);
      }
      if (map.getLayer('weather-cities-label')) {
        map.setLayoutProperty('weather-cities-label', 'visibility', vis);
      }
      if (!showWeatherCities) return;

      const cities = await fetchGlobalCitiesWeather();
      if (cancelled || !cities.length) return;

      const src = map.getSource('weather-cities') as maplibregl.GeoJSONSource | undefined;
      if (!src) return;

      src.setData({
        type: 'FeatureCollection',
        features: cities.map((c) => ({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [c.lng, c.lat] },
          properties: {
            nameZh: c.nameZh,
            temperatureC: c.temperatureC,
            label: `${c.conditionEmoji} ${c.temperatureC}°C ${c.nameZh}`,
          },
        })),
      });
    };

    const cleanup = runWhenMapLayersReady(
      map,
      () => Boolean(map.getSource('weather-cities')),
      () => void syncCities()
    );

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [showWeatherCities, mapRef]);

  // Update Matchup Arc & Opponent Marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    return runWhenMapLayersReady(
      map,
      () => Boolean(map.getSource('matchup-arc')),
      () => {
        opponentMarkerRef.current?.remove();
        opponentMarkerRef.current = null;

        const arcSource = map.getSource('matchup-arc') as maplibregl.GeoJSONSource | undefined;
        if (!arcSource) return;

        if (selectedEntity && matchupOpponent) {
          arcSource.setData(
            createArcGeoJSON(
              [selectedEntity.lng, selectedEntity.lat],
              [matchupOpponent.lng, matchupOpponent.lat]
            )
          );

          const el = document.createElement('div');
          el.className = 'pointer-events-none flex items-center justify-center';
          el.innerHTML = `
            <div class="w-8 h-8 rounded-full border-2 border-white shadow-xl flex items-center justify-center text-[10px] font-bold text-white" style="background-color: #f97316">
              ${matchupOpponent.shortName.slice(0, 3)}
            </div>
          `;
          opponentMarkerRef.current = new maplibregl.Marker({ element: el })
            .setLngLat([matchupOpponent.lng, matchupOpponent.lat])
            .addTo(map);
        } else {
          arcSource.setData(EMPTY_FC);
        }
      }
    );
  }, [selectedEntity, matchupOpponent, mapRef]);

  // Update Saved Custom Places GeoJSON
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    return runWhenMapLayersReady(
      map,
      () => Boolean(map.getSource('saved-places')),
      () => {
        const source = map.getSource('saved-places') as maplibregl.GeoJSONSource | undefined;
        if (!source) return;
        source.setData({
          type: 'FeatureCollection',
          features: savedPlaces.map((p) => ({
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: [p.lng, p.lat],
            },
            properties: {
              id: p.id,
              name: p.name,
            },
          })),
        });
      }
    );
  }, [savedPlaces, mapRef]);

  // Update Favorites Route Line
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    return runWhenMapLayersReady(
      map,
      () => Boolean(map.getSource('favorites-route')),
      () => {
        const routeSource = map.getSource('favorites-route') as maplibregl.GeoJSONSource | undefined;
        if (!routeSource) return;

        if (showFavoritesRoute && favoriteRouteCoords.length >= 2) {
          routeSource.setData({
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                geometry: {
                  type: 'LineString',
                  coordinates: favoriteRouteCoords,
                },
                properties: {},
              },
            ],
          });
        } else {
          routeSource.setData(EMPTY_FC);
        }
      }
    );
  }, [favoriteRouteCoords, showFavoritesRoute, mapRef]);

  // Fly to searched global place & open coordinate/building popup
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !searchedPlace) return;
    map.flyTo({
      center: [searchedPlace.lng, searchedPlace.lat],
      zoom: 15.5,
      duration: 900,
      essential: true,
    });
    void showLocationPopup(map, searchedPlace.lng, searchedPlace.lat, {
      buildingName: searchedPlace.name,
      address: searchedPlace.address,
      placeType: searchedPlace.placeType,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchedPlace]);

  // Render animated highlight marker for selected or hovered entity
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    pulseMarkerRef.current?.remove();
    pulseMarkerRef.current = null;

    const target = selectedEntity ?? (hoveredEntityId ? ENTITY_BY_ID[hoveredEntityId] : null);
    if (!target) return;

    const el = document.createElement('div');
    el.className = 'pointer-events-none flex items-center justify-center';
    el.innerHTML = `
      <div class="w-9 h-9 rounded-full border-2 border-white shadow-xl marker-pulse flex items-center justify-center text-[10px] font-bold text-white" style="background-color: ${target.color}">
        ${target.shortName.slice(0, 3)}
      </div>
    `;

    pulseMarkerRef.current = new maplibregl.Marker({ element: el })
      .setLngLat([target.lng, target.lat])
      .addTo(map);
  }, [selectedEntity, hoveredEntityId, mapRef]);

  // Render current user location marker with pulsing halo
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    userLocationMarkerRef.current?.remove();
    userLocationMarkerRef.current = null;

    if (!userLocation) return;

    const el = document.createElement('div');
    el.className = 'relative flex items-center justify-center cursor-pointer';
    el.title = '当前位置';
    el.innerHTML = `
      <div class="w-9 h-9 rounded-full bg-blue-500/25 marker-pulse flex items-center justify-center">
        <div class="w-4 h-4 rounded-full bg-blue-600 border-[2.5px] border-white shadow-lg"></div>
      </div>
    `;

    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const sourceLabel = userLocation.source === 'gps' ? 'GPS/系统定位' : '网络IP定位';
      const fallbackAddress = [userLocation.city, userLocation.country].filter(Boolean).join(', ');
      void showLocationPopup(map, userLocation.lng, userLocation.lat, {
        buildingName: '当前位置',
        placeType: sourceLabel,
        address: fallbackAddress || undefined,
      });
    });

    userLocationMarkerRef.current = new maplibregl.Marker({ element: el })
      .setLngLat([userLocation.lng, userLocation.lat])
      .addTo(map);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userLocation, mapRef]);

  return <div ref={containerRef} className="w-full h-full" />;
};
