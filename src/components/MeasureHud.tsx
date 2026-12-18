import React, { useMemo } from 'react';
import { Ruler, Hexagon, Undo2, Trash2, X, Navigation } from 'lucide-react';
import { getDistanceKm, getPolygonAreaKm2 } from '../utils/geo';
import type { MeasureMode, UserLocation } from '../types/map';

interface MeasureHudProps {
  mode: MeasureMode;
  points: Array<[number, number]>;
  userLocation: UserLocation | null;
  onChangeMode: (mode: MeasureMode) => void;
  onUndo: () => void;
  onClear: () => void;
  onClose: () => void;
  isDark?: boolean;
}

function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  const mi = km * 0.621371;
  if (km < 100) {
    return `${km.toFixed(2)} km (${mi.toFixed(2)} mi)`;
  }
  return `${km.toFixed(1)} km (${mi.toFixed(0)} mi)`;
}

function formatArea(km2: number): string {
  if (km2 < 0.01) {
    return `${Math.round(km2 * 1_000_000).toLocaleString()} m²`;
  }
  if (km2 < 1) {
    return `${(km2 * 100).toFixed(2)} 公顷 (${km2.toFixed(3)} km²)`;
  }
  return `${km2.toLocaleString('en-US', { maximumFractionDigits: 2 })} km²`;
}

export const MeasureHud: React.FC<MeasureHudProps> = ({
  mode,
  points,
  userLocation,
  onChangeMode,
  onUndo,
  onClear,
  onClose,
  isDark = false,
}) => {
  const stats = useMemo(() => {
    let totalKm = 0;
    for (let i = 1; i < points.length; i++) {
      totalKm += getDistanceKm(points[i - 1][1], points[i - 1][0], points[i][1], points[i][0]);
    }
    let areaKm2 = 0;
    let perimeterKm = totalKm;
    if (mode === 'area' && points.length >= 3) {
      areaKm2 = getPolygonAreaKm2(points);
      perimeterKm += getDistanceKm(
        points[points.length - 1][1],
        points[points.length - 1][0],
        points[0][1],
        points[0][0]
      );
    }
    let distFromUserKm: number | null = null;
    if (userLocation && points.length > 0) {
      const last = points[points.length - 1];
      distFromUserKm = getDistanceKm(userLocation.lat, userLocation.lng, last[1], last[0]);
    }
    return { totalKm, areaKm2, perimeterKm, distFromUserKm };
  }, [points, mode, userLocation]);

  if (mode === 'off') return null;

  return (
    <div
      className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border shadow-2xl backdrop-blur-xl max-w-[calc(100vw-2rem)] pointer-events-auto ${
        isDark
          ? 'bg-slate-900/94 border-slate-700/80 text-slate-100'
          : 'bg-white/95 border-slate-200/90 text-slate-800'
      }`}
    >
      {/* Mode Switch */}
      <div
        className={`flex items-center p-0.5 rounded-xl border ${
          isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-100 border-slate-200'
        }`}
      >
        <button
          onClick={() => onChangeMode('distance')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
            mode === 'distance'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Ruler className="w-3.5 h-3.5" />
          <span>测距</span>
        </button>
        <button
          onClick={() => onChangeMode('area')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
            mode === 'area'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Hexagon className="w-3.5 h-3.5" />
          <span>测面</span>
        </button>
      </div>

      {/* Live Readout */}
      <div className="flex flex-col min-w-[160px]">
        {points.length === 0 ? (
          <span className="text-xs text-slate-400">
            点击地图添加测量点（{mode === 'distance' ? '至少2点' : '至少3点'}）
          </span>
        ) : mode === 'distance' ? (
          <>
            <span className="text-xs font-bold text-blue-500 font-mono">
              {points.length < 2 ? '已选起点，请继续点击下一点' : formatDistance(stats.totalKm)}
            </span>
            <span className="text-[10px] text-slate-400">
              共 {points.length} 个点
              {stats.distFromUserKm !== null &&
                ` · 距当前位置 ${formatDistance(stats.distFromUserKm)}`}
            </span>
          </>
        ) : (
          <>
            <span className="text-xs font-bold text-emerald-500 font-mono">
              {points.length < 3
                ? `已选 ${points.length} 点，还需 ${3 - points.length} 点形成区域`
                : formatArea(stats.areaKm2)}
            </span>
            <span className="text-[10px] text-slate-400">
              周长 {formatDistance(stats.perimeterKm)}
              {stats.distFromUserKm !== null && (
                <span className="inline-flex items-center gap-0.5 ml-1.5">
                  <Navigation className="w-2.5 h-2.5 inline" />
                  距当前 {formatDistance(stats.distFromUserKm)}
                </span>
              )}
            </span>
          </>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button
          onClick={onUndo}
          disabled={points.length === 0}
          className={`p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-40 ${
            isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
          }`}
          title="撤销上一点"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          onClick={onClear}
          disabled={points.length === 0}
          className={`p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-40 ${
            isDark ? 'hover:bg-slate-800 text-rose-400' : 'hover:bg-slate-100 text-rose-500'
          }`}
          title="清空测量点"
        >
          <Trash2 className="w-4 h-4" />
        </button>
        <button
          onClick={onClose}
          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
            isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
          }`}
          title="退出测量"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
