import React from 'react';
import { Plus, Minus, Globe, LocateFixed, Loader2, Compass, Ruler, Box } from 'lucide-react';
import type { MeasureMode } from '../types/map';

interface MapControlsProps {
  zoom: number;
  bearing: number;
  pitch: number;
  measureMode: MeasureMode;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetWorld: () => void;
  onResetNorth: () => void;
  onToggle3D: () => void;
  onToggleMeasure: () => void;
  onLocateUser: () => void;
  hasUserLocation?: boolean;
  locatingLocation?: boolean;
  locationError?: string | null;
  onFlyToAsia: () => void;
  onFlyToEurope: () => void;
  onFlyToNorthAmerica: () => void;
  isDark?: boolean;
}

export const MapControls: React.FC<MapControlsProps> = ({
  zoom,
  bearing,
  pitch,
  measureMode,
  onZoomIn,
  onZoomOut,
  onResetWorld,
  onResetNorth,
  onToggle3D,
  onToggleMeasure,
  onLocateUser,
  hasUserLocation = false,
  locatingLocation = false,
  locationError = null,
  onFlyToAsia,
  onFlyToEurope,
  onFlyToNorthAmerica,
  isDark = false,
}) => {
  const cardClass = isDark
    ? 'bg-slate-900/90 border-slate-700/80 text-slate-100'
    : 'bg-white/92 border-slate-200/90 text-slate-700';

  return (
    <div className="fixed bottom-5 right-4 z-20 flex flex-col items-end gap-2.5 pointer-events-auto">
      {/* Quick Jumps for Continents */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={onFlyToAsia}
          className={`px-2.5 py-1.5 rounded-xl border shadow-md backdrop-blur-md text-xs font-medium transition-colors cursor-pointer ${cardClass} hover:border-blue-500`}
          title="飞跃至亚洲"
        >
          亚洲
        </button>
        <button
          onClick={onFlyToEurope}
          className={`px-2.5 py-1.5 rounded-xl border shadow-md backdrop-blur-md text-xs font-medium transition-colors cursor-pointer ${cardClass} hover:border-blue-500`}
          title="飞跃至欧洲"
        >
          欧洲
        </button>
        <button
          onClick={onFlyToNorthAmerica}
          className={`px-2.5 py-1.5 rounded-xl border shadow-md backdrop-blur-md text-xs font-medium transition-colors cursor-pointer ${cardClass} hover:border-blue-500`}
          title="飞跃至北美"
        >
          北美
        </button>
      </div>

      {/* Zoom & Reset Controls */}
      <div className="flex items-end gap-2">
        {locationError && (
          <div className="px-2.5 py-1.5 rounded-xl border border-red-500/40 bg-red-950/85 text-red-200 shadow-md backdrop-blur-md text-[11px] max-w-[220px]">
            {locationError}
          </div>
        )}

        <div
          className={`px-2.5 py-1.5 rounded-xl border shadow-md backdrop-blur-md text-[11px] font-mono ${cardClass}`}
        >
          Zoom {zoom.toFixed(1)} · {zoom >= 4.8 ? '区域展开' : '全球聚合'}
        </div>

        <div
          className={`flex flex-col rounded-2xl border shadow-lg backdrop-blur-md overflow-hidden ${cardClass}`}
        >
          <button
            onClick={onResetNorth}
            className="p-2.5 hover:bg-blue-500/10 hover:text-blue-600 transition-colors border-b border-slate-200/30 cursor-pointer flex items-center justify-center"
            title={`指北针 (${Math.round(bearing)}°)，点击回正正北`}
          >
            <Compass
              className={`w-4 h-4 transition-transform duration-150 ${
                Math.abs(bearing) > 1 ? 'text-rose-500' : ''
              }`}
              style={{ transform: `rotate(${-bearing}deg)` }}
            />
          </button>
          <button
            onClick={onToggle3D}
            className={`p-2.5 hover:bg-blue-500/10 hover:text-blue-600 transition-colors border-b border-slate-200/30 cursor-pointer flex items-center justify-center text-[10px] font-bold ${
              pitch >= 15 ? 'text-blue-500 bg-blue-500/10' : ''
            }`}
            title={pitch >= 15 ? '切换至 2D 俯视' : '切换至 3D 倾斜视角'}
          >
            {pitch >= 15 ? '3D' : <Box className="w-4 h-4" />}
          </button>
          <button
            onClick={onToggleMeasure}
            className={`p-2.5 hover:bg-blue-500/10 hover:text-blue-600 transition-colors border-b border-slate-200/30 cursor-pointer ${
              measureMode !== 'off' ? 'text-blue-500 bg-blue-500/12' : ''
            }`}
            title="测距 / 测面积工具"
          >
            <Ruler className="w-4 h-4" />
          </button>
          <button
            onClick={onLocateUser}
            disabled={locatingLocation}
            className={`relative p-2.5 hover:bg-blue-500/10 hover:text-blue-600 transition-colors border-b border-slate-200/30 cursor-pointer disabled:opacity-70 ${
              hasUserLocation ? 'text-blue-500' : ''
            }`}
            title={hasUserLocation ? '回到当前位置' : '定位到当前位置'}
          >
            {locatingLocation ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LocateFixed className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={onResetWorld}
            className="p-2.5 hover:bg-blue-500/10 hover:text-blue-600 transition-colors border-b border-slate-200/30 cursor-pointer"
            title="复位至世界全貌"
          >
            <Globe className="w-4 h-4" />
          </button>
          <button
            onClick={onZoomIn}
            className="p-2.5 hover:bg-blue-500/10 hover:text-blue-600 transition-colors border-b border-slate-200/30 cursor-pointer"
            title="放大"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={onZoomOut}
            className="p-2.5 hover:bg-blue-500/10 hover:text-blue-600 transition-colors cursor-pointer"
            title="缩小"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
