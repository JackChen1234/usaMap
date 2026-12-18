import React from 'react';
import { Layers, Check, Map as MapIcon, ChevronDown, ChevronUp } from 'lucide-react';
import { BASE_MAP_OPTIONS, CATEGORY_LIST } from '../data/categories';
import type { BaseMapStyleId, OverlayLayersState } from '../types/map';

interface LayerPanelProps {
  isOpen: boolean;
  onToggle: () => void;
  baseStyle: BaseMapStyleId;
  onBaseStyleChange: (id: BaseMapStyleId) => void;
  overlays: OverlayLayersState;
  onToggleOverlay: (key: keyof OverlayLayersState) => void;
  onSetAllOverlays: (enabled: boolean) => void;
  countsByCategory: Record<string, number>;
  isDark?: boolean;
}

export const LayerPanelButton: React.FC<{
  isOpen: boolean;
  onToggle: () => void;
  isDark?: boolean;
}> = ({ isOpen, onToggle, isDark = false }) => (
  <button
    onClick={onToggle}
    className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-2.5 rounded-2xl shadow-lg border backdrop-blur-xl text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
      isDark
        ? 'bg-slate-900/90 border-slate-700/80 text-slate-100 hover:bg-slate-800'
        : 'bg-white/92 border-slate-200/90 text-slate-800 hover:bg-slate-50'
    } ${isOpen ? 'ring-2 ring-blue-500/60 border-blue-500/50' : ''}`}
  >
    <Layers className="w-4 h-4 text-blue-600 shrink-0" />
    <span className="hidden sm:inline">图层</span>
    {isOpen ? (
      <ChevronUp className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
    )}
  </button>
);

export const LayerPanelDropdown: React.FC<Omit<LayerPanelProps, 'isOpen' | 'onToggle'>> = ({
  baseStyle,
  onBaseStyleChange,
  overlays,
  onToggleOverlay,
  onSetAllOverlays,
  countsByCategory,
  isDark = false,
}) => {
  return (
    <div
      className={`w-[calc(100vw-2rem)] sm:w-80 rounded-2xl shadow-2xl border backdrop-blur-xl p-4 transition-all ${
        isDark
          ? 'bg-slate-900/95 border-slate-700 text-slate-100'
          : 'bg-white/95 border-slate-200 text-slate-800'
      }`}
    >
      {/* Section 1: Base Map Styles */}
      <div className="mb-4">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
          <MapIcon className="w-3.5 h-3.5" />
          <span>底图样式</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {BASE_MAP_OPTIONS.map((opt) => {
            const selected = baseStyle === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => onBaseStyleChange(opt.id)}
                className={`relative flex flex-col items-start p-2 rounded-xl border text-left transition-all cursor-pointer ${
                  selected
                    ? 'border-blue-500 ring-2 ring-blue-500/30'
                    : isDark
                    ? 'border-slate-700 hover:border-slate-600 bg-slate-800/40'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/60'
                }`}
              >
                <div
                  className={`w-full h-9 rounded-lg mb-1.5 bg-gradient-to-br ${opt.previewGradient} flex items-center justify-end p-1.5 border border-black/10`}
                >
                  {selected && (
                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shadow">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>
                <div className="text-xs font-semibold">{opt.nameZh}</div>
                <div className="text-[10px] text-slate-400 truncate w-full">
                  {opt.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Divider */}
      <div className={`h-px my-3 ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`} />

      {/* Section 2: Overlay Layers */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            业务信息图层
          </span>
          <div className="flex items-center gap-2 text-[11px]">
            <button
              onClick={() => onSetAllOverlays(true)}
              className="text-blue-600 hover:underline cursor-pointer"
            >
              全选
            </button>
            <span className="text-slate-300">|</span>
            <button
              onClick={() => onSetAllOverlays(false)}
              className="text-slate-400 hover:text-slate-600 hover:underline cursor-pointer"
            >
              清空
            </button>
          </div>
        </div>

        <div className="space-y-1.5 max-h-[260px] overflow-y-auto custom-scrollbar pr-1">
          {/* States & Administrative Boundaries Layer */}
          <label
            className={`flex items-center justify-between px-2.5 py-2 rounded-xl cursor-pointer transition-colors ${
              isDark ? 'hover:bg-slate-800/80' : 'hover:bg-slate-100/80'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-sm border-2 border-slate-500 bg-slate-500/20" />
              <span className="text-xs font-medium">大洲、国家与省州边界线</span>
            </div>
            <input
              type="checkbox"
              checked={overlays.states}
              onChange={() => onToggleOverlay('states')}
              className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
            />
          </label>

          {/* Country Names, Flags & Cities Layer */}
          <label
            className={`flex items-center justify-between px-2.5 py-2 rounded-xl cursor-pointer transition-colors ${
              isDark ? 'hover:bg-slate-800/80' : 'hover:bg-slate-100/80'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-sm border-2 border-blue-500 bg-blue-500/20" />
              <span className="text-xs font-medium">国家名称、国旗与城市标注</span>
            </div>
            <input
              type="checkbox"
              checked={overlays.flags}
              onChange={() => onToggleOverlay('flags')}
              className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
            />
          </label>

          {/* Geographic Reference Lines: Equator, Tropics, Polar Circles */}
          <label
            className={`flex items-center justify-between px-2.5 py-2 rounded-xl cursor-pointer transition-colors ${
              isDark ? 'hover:bg-slate-800/80' : 'hover:bg-slate-100/80'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-sm border-2 border-amber-500 bg-amber-500/20" />
              <span className="text-xs font-medium">赤道、回归线与极圈标注</span>
            </div>
            <input
              type="checkbox"
              checked={overlays.geoLines}
              onChange={() => onToggleOverlay('geoLines')}
              className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
            />
          </label>

          {/* Day/Night Terminator Overlay */}
          <label
            className={`flex items-center justify-between px-2.5 py-2 rounded-xl cursor-pointer transition-colors ${
              isDark ? 'hover:bg-slate-800/80' : 'hover:bg-slate-100/80'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-sm border-2 border-indigo-500 bg-indigo-900/50" />
              <span className="text-xs font-medium">昼夜晨昏线与夜半球</span>
            </div>
            <input
              type="checkbox"
              checked={overlays.terminator}
              onChange={() => onToggleOverlay('terminator')}
              className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
            />
          </label>

          {/* Entity Density Heatmap */}
          <label
            className={`flex items-center justify-between px-2.5 py-2 rounded-xl cursor-pointer transition-colors ${
              isDark ? 'hover:bg-slate-800/80' : 'hover:bg-slate-100/80'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-gradient-to-tr from-blue-500 via-amber-400 to-rose-500" />
              <span className="text-xs font-medium">实体密度热力图</span>
            </div>
            <input
              type="checkbox"
              checked={overlays.heatmap}
              onChange={() => onToggleOverlay('heatmap')}
              className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
            />
          </label>

          {/* Global Precipitation Radar */}
          <label
            className={`flex items-center justify-between px-2.5 py-2 rounded-xl cursor-pointer transition-colors ${
              isDark ? 'hover:bg-slate-800/80' : 'hover:bg-slate-100/80'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-sm border-2 border-cyan-500 bg-cyan-500/30" />
              <span className="text-xs font-medium">全球实时降水雷达</span>
            </div>
            <input
              type="checkbox"
              checked={overlays.weatherRadar}
              onChange={() => onToggleOverlay('weatherRadar')}
              className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
            />
          </label>

          {/* Global Major Cities Temperature Labels */}
          <label
            className={`flex items-center justify-between px-2.5 py-2 rounded-xl cursor-pointer transition-colors ${
              isDark ? 'hover:bg-slate-800/80' : 'hover:bg-slate-100/80'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full border-2 border-sky-400 bg-sky-500/30" />
              <span className="text-xs font-medium">全球城市实时气温标签</span>
            </div>
            <input
              type="checkbox"
              checked={overlays.weatherCities}
              onChange={() => onToggleOverlay('weatherCities')}
              className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
            />
          </label>

          {/* Entity Category Layers */}
          {CATEGORY_LIST.map((cat) => {
            const checked = overlays[cat.id];
            const count = countsByCategory[cat.id] ?? 0;
            return (
              <label
                key={cat.id}
                className={`flex items-center justify-between px-2.5 py-2 rounded-xl cursor-pointer transition-colors ${
                  isDark ? 'hover:bg-slate-800/80' : 'hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 rounded-full shadow-sm"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="text-xs font-medium">{cat.labelZh}</span>
                  <span className="text-[10px] text-slate-400 font-mono">({count})</span>
                </div>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleOverlay(cat.id)}
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
};
