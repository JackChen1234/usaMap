import type maplibregl from 'maplibre-gl';
import type { BaseMapStyleId, MapEntity } from '../types/map';
import type { BASE_MAP_OPTIONS } from '../data/categories';
import {
  entitiesToGeoJSON,
  getCapitalsGeoJSON,
  getContinentBoundariesGeoJSON,
  getContinentsGeoJSON,
  getCountriesGeoJSON,
  getCountryLabelsGeoJSON,
  getDayNightTerminatorGeoJSON,
  getGeoReferenceLabelsGeoJSON,
  getGeoReferenceLinesGeoJSON,
  getMajorCitiesGeoJSON,
  getStateLabelsGeoJSON,
  getStatesGeoJSON,
} from './geo';

type BaseMapOption = (typeof BASE_MAP_OPTIONS)[number];

export const EMPTY_FC: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [],
};

export interface BuildMapStyleParams {
  initialOpt: BaseMapOption;
  baseStyle: BaseMapStyleId;
  filteredEntities: MapEntity[];
  showTerminator: boolean;
  showGeoLines: boolean;
  showHeatmap: boolean;
  showWeatherCities: boolean;
}

/**
 * Run `apply` immediately when `isReady()` is true, otherwise wait for `styledata`/`load`.
 * Returns a cleanup callback suitable for React `useEffect`.
 */
export function runWhenMapLayersReady(
  map: maplibregl.Map,
  isReady: () => boolean,
  apply: () => void
): (() => void) | undefined {
  if (isReady()) {
    apply();
    return undefined;
  }
  const onReady = () => {
    if (!isReady()) return;
    map.off('styledata', onReady);
    map.off('load', onReady);
    apply();
  };
  map.on('styledata', onReady);
  map.on('load', onReady);
  return () => {
    map.off('styledata', onReady);
    map.off('load', onReady);
  };
}

const DARK_LIGHT_LINE_LAYERS: Array<{ id: string; dark: string; light: string }> = [
  { id: 'continents-line', dark: '#60a5fa', light: '#2563eb' },
  { id: 'countries-line', dark: '#94a3b8', light: '#334155' },
  { id: 'openfreemap-countries-line', dark: '#94a3b8', light: '#334155' },
  { id: 'subnational-states-line', dark: '#64748b', light: '#475569' },
  { id: 'states-line', dark: '#64748b', light: '#475569' },
];

const DARK_LIGHT_TEXT_LAYERS: Array<{ id: string; dark: string; light: string }> = [
  { id: 'continent-labels-layer', dark: '#93c5fd', light: '#1e3a8a' },
  { id: 'country-labels-layer', dark: '#e2e8f0', light: '#1e293b' },
  { id: 'capital-labels', dark: '#fca5a5', light: '#991b1b' },
  { id: 'major-city-labels', dark: '#bae6fd', light: '#0369a1' },
  { id: 'openfreemap-cities-layer', dark: '#cbd5e1', light: '#334155' },
  { id: 'openfreemap-towns-layer', dark: '#94a3b8', light: '#475569' },
  { id: 'state-labels-layer', dark: '#cbd5e1', light: '#334155' },
  { id: 'unclustered-label', dark: '#f8fafc', light: '#0f172a' },
];

/**
 * Update vector overlay paint colors when switching between dark and light basemaps.
 */
export function applyBaseMapTheme(map: maplibregl.Map, isDark: boolean): void {
  const haloColor = isDark ? '#0f172a' : '#ffffff';

  for (const { id, dark, light } of DARK_LIGHT_LINE_LAYERS) {
    if (map.getLayer(id)) {
      map.setPaintProperty(id, 'line-color', isDark ? dark : light);
    }
  }

  if (map.getLayer('major-city-points')) {
    map.setPaintProperty('major-city-points', 'circle-color', isDark ? '#38bdf8' : '#0284c7');
  }

  for (const { id, dark, light } of DARK_LIGHT_TEXT_LAYERS) {
    if (map.getLayer(id)) {
      map.setPaintProperty(id, 'text-color', isDark ? dark : light);
      map.setPaintProperty(id, 'text-halo-color', haloColor);
    }
  }
}

/**
 * Build the initial MapLibre GL style specification.
 */
export function buildMapStyle({
  initialOpt,
  baseStyle,
  filteredEntities,
  showTerminator,
  showGeoLines,
  showHeatmap,
  showWeatherCities,
}: BuildMapStyleParams): maplibregl.StyleSpecification {
  const entitiesGeoJSON = entitiesToGeoJSON(filteredEntities);

  return {
    version: 8,
    sources: {
      'raster-basemap': {
        type: 'raster',
        tiles: [initialOpt.tileUrl],
        tileSize: 256,
        attribution: initialOpt.attribution,
      },
      openfreemap: {
        type: 'vector',
        url: 'https://tiles.openfreemap.org/planet',
      },
      'world-countries': {
        type: 'geojson',
        data: getCountriesGeoJSON(),
      },
      'country-labels': {
        type: 'geojson',
        data: getCountryLabelsGeoJSON(),
      },
      'continent-boundaries': {
        type: 'geojson',
        data: getContinentBoundariesGeoJSON(),
      },
      continents: {
        type: 'geojson',
        data: getContinentsGeoJSON(),
      },
      'world-capitals': {
        type: 'geojson',
        data: getCapitalsGeoJSON(),
      },
      'world-major-cities': {
        type: 'geojson',
        data: getMajorCitiesGeoJSON(),
      },
      'us-states': {
        type: 'geojson',
        data: getStatesGeoJSON(),
      },
      'us-state-labels': {
        type: 'geojson',
        data: getStateLabelsGeoJSON(),
      },
      'matchup-arc': {
        type: 'geojson',
        data: EMPTY_FC,
      },
      'favorites-route': {
        type: 'geojson',
        data: EMPTY_FC,
      },
      'saved-places': {
        type: 'geojson',
        data: EMPTY_FC,
      },
      'geo-ref-lines': {
        type: 'geojson',
        data: getGeoReferenceLinesGeoJSON(),
      },
      'geo-ref-labels': {
        type: 'geojson',
        data: getGeoReferenceLabelsGeoJSON(),
      },
      'day-night-terminator': {
        type: 'geojson',
        data: getDayNightTerminatorGeoJSON(),
      },
      'measure-data': {
        type: 'geojson',
        data: EMPTY_FC,
      },
      'weather-cities': {
        type: 'geojson',
        data: EMPTY_FC,
      },
      'entities-raw': {
        type: 'geojson',
        data: entitiesGeoJSON,
      },
      entities: {
        type: 'geojson',
        data: entitiesGeoJSON,
        cluster: true,
        clusterMaxZoom: 5.5,
        clusterRadius: 46,
      },
    },
    layers: [
      {
        id: 'basemap-layer',
        type: 'raster',
        source: 'raster-basemap',
      },
      {
        id: '3d-buildings',
        type: 'fill-extrusion',
        source: 'openfreemap',
        'source-layer': 'building',
        minzoom: 13,
        layout: {
          visibility: baseStyle === '3d-city' ? 'visible' : 'none',
        },
        paint: {
          'fill-extrusion-color': [
            'interpolate',
            ['linear'],
            ['coalesce', ['get', 'render_height'], 12],
            0,
            '#cbd5e1',
            60,
            '#93c5fd',
            180,
            '#60a5fa',
          ],
          'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 12],
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
          'fill-extrusion-opacity': 0.84,
        },
      },
      {
        id: 'continents-line',
        type: 'line',
        source: 'continent-boundaries',
        paint: {
          'line-color': initialOpt.isDark ? '#60a5fa' : '#2563eb',
          'line-width': ['interpolate', ['linear'], ['zoom'], 1.4, 1.5, 4, 2.2, 7, 1.2],
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 1.4, 0.72, 4.5, 0.55, 7, 0.25],
        },
      },
      {
        id: 'countries-line',
        type: 'line',
        source: 'world-countries',
        paint: {
          'line-color': initialOpt.isDark ? '#94a3b8' : '#334155',
          'line-width': ['interpolate', ['linear'], ['zoom'], 1.5, 0.8, 5, 1.5, 8, 1.8],
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 1.5, 0.65, 5, 0.72, 6.5, 0.25],
        },
      },
      {
        id: 'openfreemap-countries-line',
        type: 'line',
        source: 'openfreemap',
        'source-layer': 'boundary',
        minzoom: 4.5,
        filter: [
          'all',
          ['==', ['get', 'admin_level'], 2],
          ['!=', ['get', 'maritime'], 1],
        ],
        paint: {
          'line-color': initialOpt.isDark ? '#94a3b8' : '#334155',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4.5, 1.2, 8, 2.0, 12, 2.5],
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 4.5, 0.35, 6, 0.75],
        },
      },
      {
        id: 'subnational-states-line',
        type: 'line',
        source: 'openfreemap',
        'source-layer': 'boundary',
        minzoom: 2.5,
        filter: [
          'all',
          ['==', ['get', 'admin_level'], 4],
          ['!=', ['get', 'maritime'], 1],
        ],
        paint: {
          'line-color': initialOpt.isDark ? '#64748b' : '#475569',
          'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.8, 7, 1.8],
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 2.5, 0.35, 3.5, 0.55],
        },
      },
      {
        id: 'states-fill',
        type: 'fill',
        source: 'us-states',
        minzoom: 3,
        paint: {
          'fill-color': '#3b82f6',
          'fill-opacity': 0.03,
        },
      },
      {
        id: 'states-highlight',
        type: 'fill',
        source: 'us-states',
        filter: ['==', ['get', 'code'], ''],
        paint: {
          'fill-color': '#2563eb',
          'fill-opacity': 0.14,
        },
      },
      {
        id: 'states-line',
        type: 'line',
        source: 'us-states',
        paint: {
          'line-color': initialOpt.isDark ? '#64748b' : '#475569',
          'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.8, 7, 1.8],
          'line-opacity': 0.55,
        },
      },
      {
        id: 'states-highlight-line',
        type: 'line',
        source: 'us-states',
        filter: ['==', ['get', 'code'], ''],
        paint: {
          'line-color': '#2563eb',
          'line-width': 2.5,
          'line-opacity': 0.9,
        },
      },
      {
        id: 'state-labels-layer',
        type: 'symbol',
        source: 'us-state-labels',
        minzoom: 3.5,
        layout: {
          'text-field': ['concat', ['get', 'nameZh'], '\n', ['get', 'code']],
          'text-font': ['Open Sans Regular', 'Arial Unicode MS Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 3.5, 10, 6, 13],
          'text-allow-overlap': false,
        },
        paint: {
          'text-color': initialOpt.isDark ? '#cbd5e1' : '#334155',
          'text-halo-color': initialOpt.isDark ? '#0f172a' : '#ffffff',
          'text-halo-width': 1.5,
          'text-opacity': 0.8,
        },
      },
      // Continent Labels (Macro Global View)
      {
        id: 'continent-labels-layer',
        type: 'symbol',
        source: 'continents',
        maxzoom: 4.5,
        layout: {
          'text-field': ['concat', ['get', 'nameZh'], '\n', ['get', 'nameEn']],
          'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 1.5, 13, 4, 16],
          'text-allow-overlap': true,
        },
        paint: {
          'text-color': initialOpt.isDark ? '#93c5fd' : '#1e3a8a',
          'text-halo-color': initialOpt.isDark ? '#0f172a' : '#ffffff',
          'text-halo-width': 2.2,
          'text-opacity': 0.88,
        },
      },
      // Country Name & Flag Labels
      {
        id: 'country-labels-layer',
        type: 'symbol',
        source: 'country-labels',
        minzoom: 2.0,
        maxzoom: 7.5,
        layout: {
          'icon-image': [
            'case',
            ['!=', ['get', 'iso2'], ''],
            ['concat', 'flag-', ['get', 'iso2']],
            '',
          ],
          'icon-size': ['interpolate', ['linear'], ['zoom'], 2, 0.45, 5, 0.65],
          'icon-anchor': 'bottom',
          'icon-offset': [0, -3],
          'icon-optional': true,
          'text-field': ['get', 'nameZh'],
          'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 2, 10, 5, 13],
          'text-anchor': 'top',
          'text-offset': [0, 0.25],
          'text-optional': true,
        },
        paint: {
          'text-color': initialOpt.isDark ? '#e2e8f0' : '#1e293b',
          'text-halo-color': initialOpt.isDark ? '#0f172a' : '#ffffff',
          'text-halo-width': 1.6,
          'text-opacity': 0.88,
        },
      },
      // World Capital Points & Labels
      {
        id: 'capital-points',
        type: 'circle',
        source: 'world-capitals',
        minzoom: 2.0,
        paint: {
          'circle-color': '#ef4444',
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 2, 4, 6, 6.5],
          'circle-stroke-width': 2,
          'circle-stroke-color': '#ffffff',
        },
      },
      {
        id: 'capital-labels',
        type: 'symbol',
        source: 'world-capitals',
        minzoom: 3.2,
        layout: {
          'text-field': ['concat', '★ ', ['get', 'capitalZh'], ' (', ['get', 'countryZh'], ')'],
          'text-font': ['Open Sans Regular', 'Arial Unicode MS Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 2.3, 10, 6, 12],
          'text-offset': [0, 1.15],
          'text-anchor': 'top',
          'text-optional': true,
        },
        paint: {
          'text-color': initialOpt.isDark ? '#fca5a5' : '#991b1b',
          'text-halo-color': initialOpt.isDark ? '#0f172a' : '#ffffff',
          'text-halo-width': 1.6,
        },
      },
      // Major World Cities (Zoom >= 3.8)
      {
        id: 'major-city-points',
        type: 'circle',
        source: 'world-major-cities',
        minzoom: 3.8,
        paint: {
          'circle-color': initialOpt.isDark ? '#38bdf8' : '#0284c7',
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 3.8, 3, 7, 5.5],
          'circle-stroke-width': 1.5,
          'circle-stroke-color': '#ffffff',
        },
      },
      {
        id: 'major-city-labels',
        type: 'symbol',
        source: 'world-major-cities',
        minzoom: 4.0,
        layout: {
          'text-field': ['get', 'nameZh'],
          'text-font': ['Open Sans Regular', 'Arial Unicode MS Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 4, 10, 7, 12.5],
          'text-offset': [0, 1.0],
          'text-anchor': 'top',
          'text-optional': true,
        },
        paint: {
          'text-color': initialOpt.isDark ? '#bae6fd' : '#0369a1',
          'text-halo-color': initialOpt.isDark ? '#0f172a' : '#ffffff',
          'text-halo-width': 1.5,
        },
      },
      // Detailed Vector Cities & Towns when zoomed in further
      {
        id: 'openfreemap-cities-layer',
        type: 'symbol',
        source: 'openfreemap',
        'source-layer': 'place',
        minzoom: 5.2,
        filter: ['==', ['get', 'class'], 'city'],
        layout: {
          'text-field': ['coalesce', ['get', 'name:zh'], ['get', 'name']],
          'text-font': ['Open Sans Regular', 'Arial Unicode MS Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 5.2, 10, 9, 13],
          'text-optional': true,
        },
        paint: {
          'text-color': initialOpt.isDark ? '#cbd5e1' : '#334155',
          'text-halo-color': initialOpt.isDark ? '#0f172a' : '#ffffff',
          'text-halo-width': 1.5,
          'text-opacity': 0.9,
        },
      },
      {
        id: 'openfreemap-towns-layer',
        type: 'symbol',
        source: 'openfreemap',
        'source-layer': 'place',
        minzoom: 8.5,
        filter: ['==', ['get', 'class'], 'town'],
        layout: {
          'text-field': ['coalesce', ['get', 'name:zh'], ['get', 'name']],
          'text-font': ['Open Sans Regular', 'Arial Unicode MS Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 8.5, 9.5, 12, 12],
          'text-optional': true,
        },
        paint: {
          'text-color': initialOpt.isDark ? '#94a3b8' : '#475569',
          'text-halo-color': initialOpt.isDark ? '#0f172a' : '#ffffff',
          'text-halo-width': 1.3,
          'text-opacity': 0.85,
        },
      },
      // Favorites Route Line
      {
        id: 'favorites-route-line',
        type: 'line',
        source: 'favorites-route',
        paint: {
          'line-color': '#3b82f6',
          'line-width': 3,
          'line-dasharray': [2, 1.5],
          'line-opacity': 0.85,
        },
      },
      // Matchup Flight Arc Line
      {
        id: 'matchup-arc-line',
        type: 'line',
        source: 'matchup-arc',
        paint: {
          'line-color': '#f97316',
          'line-width': 3.2,
          'line-dasharray': [3, 2],
          'line-opacity': 0.92,
        },
      },
      // Saved Custom Places (Gold Stars)
      {
        id: 'saved-places-point',
        type: 'circle',
        source: 'saved-places',
        paint: {
          'circle-color': '#f59e0b',
          'circle-radius': 8,
          'circle-stroke-width': 2.5,
          'circle-stroke-color': '#ffffff',
        },
      },
      {
        id: 'saved-places-label',
        type: 'symbol',
        source: 'saved-places',
        layout: {
          'text-field': ['concat', '★ ', ['get', 'name']],
          'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
          'text-size': 11,
          'text-offset': [0, 1.3],
          'text-anchor': 'top',
        },
        paint: {
          'text-color': '#f59e0b',
          'text-halo-color': '#0f172a',
          'text-halo-width': 1.5,
        },
      },
      // Clustered circles
      {
        id: 'clusters',
        type: 'circle',
        source: 'entities',
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': [
            'step',
            ['get', 'point_count'],
            '#2563eb',
            10,
            '#7c3aed',
            25,
            '#ea580c',
          ],
          'circle-radius': ['step', ['get', 'point_count'], 18, 10, 23, 25, 28],
          'circle-stroke-width': 3,
          'circle-stroke-color': '#ffffff',
          'circle-opacity': 0.92,
        },
      },
      // Cluster counts
      {
        id: 'cluster-count',
        type: 'symbol',
        source: 'entities',
        filter: ['has', 'point_count'],
        layout: {
          'text-field': '{point_count_abbreviated}',
          'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
          'text-size': 12,
        },
        paint: {
          'text-color': '#ffffff',
        },
      },
      // Unclustered entity points
      {
        id: 'unclustered-point',
        type: 'circle',
        source: 'entities',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': ['get', 'color'],
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 6, 8, 10, 12, 13],
          'circle-stroke-width': 2.5,
          'circle-stroke-color': '#ffffff',
        },
      },
      // ShortName badge inside point at higher zoom
      {
        id: 'unclustered-badge',
        type: 'symbol',
        source: 'entities',
        filter: ['!', ['has', 'point_count']],
        minzoom: 7.5,
        layout: {
          'text-field': ['get', 'shortName'],
          'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
          'text-size': 8.5,
          'text-allow-overlap': true,
        },
        paint: {
          'text-color': '#ffffff',
        },
      },
      // Unclustered entity labels
      {
        id: 'unclustered-label',
        type: 'symbol',
        source: 'entities',
        filter: ['!', ['has', 'point_count']],
        minzoom: 5.2,
        layout: {
          'text-field': ['get', 'nameZh'],
          'text-font': ['Open Sans Regular', 'Arial Unicode MS Regular'],
          'text-size': 11,
          'text-offset': [0, 1.4],
          'text-anchor': 'top',
          'text-optional': true,
        },
        paint: {
          'text-color': initialOpt.isDark ? '#f8fafc' : '#0f172a',
          'text-halo-color': initialOpt.isDark ? '#0f172a' : '#ffffff',
          'text-halo-width': 1.8,
        },
      },
      // Day/Night Terminator Overlay
      {
        id: 'day-night-fill',
        type: 'fill',
        source: 'day-night-terminator',
        filter: ['==', ['get', 'type'], 'night-shadow'],
        layout: {
          visibility: showTerminator ? 'visible' : 'none',
        },
        paint: {
          'fill-color': '#0f172a',
          'fill-opacity': 0.28,
        },
      },
      {
        id: 'day-night-line',
        type: 'line',
        source: 'day-night-terminator',
        filter: ['==', ['get', 'type'], 'terminator-line'],
        layout: {
          visibility: showTerminator ? 'visible' : 'none',
        },
        paint: {
          'line-color': '#f59e0b',
          'line-width': 1.5,
          'line-dasharray': [4, 2],
          'line-opacity': 0.72,
        },
      },
      // Geographic Reference Lines (Equator, Tropics, Polar Circles, Prime Meridian)
      {
        id: 'geo-ref-lines-layer',
        type: 'line',
        source: 'geo-ref-lines',
        layout: {
          visibility: showGeoLines ? 'visible' : 'none',
        },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': ['case', ['==', ['get', 'kind'], 'equator'], 2, 1.3],
          'line-dasharray': [5, 3],
          'line-opacity': 0.78,
        },
      },
      {
        id: 'geo-ref-labels-layer',
        type: 'symbol',
        source: 'geo-ref-labels',
        layout: {
          visibility: showGeoLines ? 'visible' : 'none',
          'text-field': ['get', 'nameZh'],
          'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
          'text-size': 11,
          'text-offset': [0, -0.7],
          'text-allow-overlap': false,
        },
        paint: {
          'text-color': ['get', 'color'],
          'text-halo-color': initialOpt.isDark ? '#0f172a' : '#ffffff',
          'text-halo-width': 1.6,
          'text-opacity': 0.92,
        },
      },
      // Entity Density Heatmap
      {
        id: 'entities-heatmap',
        type: 'heatmap',
        source: 'entities-raw',
        layout: {
          visibility: showHeatmap ? 'visible' : 'none',
        },
        paint: {
          'heatmap-weight': 1,
          'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 1.4, 0.7, 8, 2.2],
          'heatmap-color': [
            'interpolate',
            ['linear'],
            ['heatmap-density'],
            0,
            'rgba(59,130,246,0)',
            0.2,
            'rgba(59,130,246,0.55)',
            0.45,
            'rgba(16,185,129,0.72)',
            0.7,
            'rgba(245,158,11,0.85)',
            1,
            'rgba(239,68,68,0.95)',
          ],
          'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 1.4, 15, 5, 24, 10, 36],
          'heatmap-opacity': 0.82,
        },
      },
      // Measurement Tool Layers
      {
        id: 'measure-fill',
        type: 'fill',
        source: 'measure-data',
        filter: ['==', ['geometry-type'], 'Polygon'],
        paint: {
          'fill-color': '#10b981',
          'fill-opacity': 0.18,
        },
      },
      {
        id: 'measure-line',
        type: 'line',
        source: 'measure-data',
        paint: {
          'line-color': '#2563eb',
          'line-width': 2.8,
          'line-dasharray': [2, 1.5],
        },
      },
      {
        id: 'measure-points',
        type: 'circle',
        source: 'measure-data',
        filter: ['==', ['geometry-type'], 'Point'],
        paint: {
          'circle-radius': 5.5,
          'circle-color': '#ffffff',
          'circle-stroke-width': 2.5,
          'circle-stroke-color': '#2563eb',
        },
      },
      // Global Cities Real-Time Weather Labels
      {
        id: 'weather-cities-circle',
        type: 'circle',
        source: 'weather-cities',
        layout: {
          visibility: showWeatherCities ? 'visible' : 'none',
        },
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 1.5, 6, 6, 9],
          'circle-color': [
            'interpolate',
            ['linear'],
            ['get', 'temperatureC'],
            -10,
            '#38bdf8',
            5,
            '#0284c7',
            16,
            '#10b981',
            26,
            '#f59e0b',
            35,
            '#ef4444',
          ],
          'circle-stroke-width': 2,
          'circle-stroke-color': '#ffffff',
          'circle-opacity': 0.92,
        },
      },
      {
        id: 'weather-cities-label',
        type: 'symbol',
        source: 'weather-cities',
        layout: {
          visibility: showWeatherCities ? 'visible' : 'none',
          'text-field': ['get', 'label'],
          'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 1.5, 10.5, 6, 12.5],
          'text-offset': [0, 1.35],
          'text-anchor': 'top',
          'text-allow-overlap': true,
        },
        paint: {
          'text-color': initialOpt.isDark ? '#f8fafc' : '#0f172a',
          'text-halo-color': initialOpt.isDark ? '#0f172a' : '#ffffff',
          'text-halo-width': 1.8,
        },
      },
    ],
  };
}
