import React, { useEffect, useState } from 'react';
import {
  X,
  DollarSign,
  BarChart3,
  Loader2,
  GraduationCap,
  MapPin,
  User,
  Activity,
  HeartPulse,
} from 'lucide-react';
import {
  fetchPlayerStats,
  type PlayerStatItem,
  type RosterPlayer,
} from '../services/sportsService';
import type { MapEntity } from '../types/map';

interface PlayerDetailModalProps {
  player: RosterPlayer;
  team: MapEntity;
  onClose: () => void;
  isDark?: boolean;
}

export function formatSalaryUsd(amount?: number): string {
  if (!amount || amount <= 0) return '未公开';
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(2)}M (${Math.round(amount / 10_000).toLocaleString()} 万美元)`;
  }
  return `$${amount.toLocaleString()}`;
}

export const PlayerDetailModal: React.FC<PlayerDetailModalProps> = ({
  player,
  team,
  onClose,
  isDark = false,
}) => {
  const [stats, setStats] = useState<PlayerStatItem[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoadingStats(true);
    fetchPlayerStats(team.category, player.id).then((res) => {
      if (cancelled) return;
      setStats(res);
      setLoadingStats(false);
    });
    return () => {
      cancelled = true;
    };
  }, [team.category, player.id]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[88vh] ${
          isDark
            ? 'bg-slate-900 border-slate-700 text-slate-100'
            : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        {/* Top Hero */}
        <div
          className="relative px-5 pt-5 pb-4 flex items-center gap-4 border-b border-black/10"
          style={{
            background: `linear-gradient(135deg, ${team.color}22 0%, ${team.color}08 100%)`,
          }}
        >
          <button
            onClick={onClose}
            className="absolute top-3.5 right-3.5 p-1.5 rounded-full bg-black/10 hover:bg-black/20 transition-colors cursor-pointer"
            title="关闭"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-200/40 dark:bg-slate-800 flex items-center justify-center shrink-0 border border-white/20 shadow-md">
            {player.headshot ? (
              <img
                src={player.headshot}
                alt={player.displayName}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <User className="w-9 h-9 text-slate-400" />
            )}
          </div>

          <div className="min-w-0 flex-1 pr-6">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="px-2 py-0.5 rounded-md text-[11px] font-bold text-white"
                style={{ backgroundColor: team.color }}
              >
                #{player.jersey} · {player.position}
              </span>
              {player.injuryStatus && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-rose-500/15 text-rose-500">
                  {player.injuryStatus}
                </span>
              )}
            </div>
            <h3 className="text-lg font-bold mt-1 truncate">{player.displayName}</h3>
            <p className="text-xs text-slate-400 truncate">
              {team.nameZh} ({team.nameEn})
            </p>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4">
          {/* Physical & Bio Grid */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div
              className={`p-2.5 rounded-xl border ${
                isDark ? 'bg-slate-800/50 border-slate-700/60' : 'bg-slate-50 border-slate-200/70'
              }`}
            >
              <div className="text-[10px] text-slate-400">年龄 / 球龄</div>
              <div className="font-semibold mt-0.5">
                {player.age ? `${player.age} 岁` : '—'} ·{' '}
                {player.experienceYears !== undefined ? `${player.experienceYears}年` : '—'}
              </div>
            </div>
            <div
              className={`p-2.5 rounded-xl border ${
                isDark ? 'bg-slate-800/50 border-slate-700/60' : 'bg-slate-50 border-slate-200/70'
              }`}
            >
              <div className="text-[10px] text-slate-400">身高</div>
              <div className="font-semibold mt-0.5">{player.displayHeight ?? '—'}</div>
            </div>
            <div
              className={`p-2.5 rounded-xl border ${
                isDark ? 'bg-slate-800/50 border-slate-700/60' : 'bg-slate-50 border-slate-200/70'
              }`}
            >
              <div className="text-[10px] text-slate-400">体重</div>
              <div className="font-semibold mt-0.5">{player.displayWeight ?? '—'}</div>
            </div>
          </div>

          {(player.college || player.birthPlace) && (
            <div className="flex flex-wrap gap-3 text-xs text-slate-400">
              {player.college && (
                <span className="flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5" />
                  毕业院校：{player.college}
                </span>
              )}
              {player.birthPlace && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  出生地：{player.birthPlace}
                </span>
              )}
            </div>
          )}

          {/* Injury & Rest Status Section */}
          {player.injuryDetail || !player.isActive ? (
            <div
              className={`p-3.5 rounded-2xl border space-y-2 ${
                isDark
                  ? 'bg-rose-500/10 border-rose-500/30'
                  : 'bg-rose-50/80 border-rose-200/80'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold flex items-center gap-1.5 text-rose-500">
                  <HeartPulse className="w-4 h-4" />
                  最新伤病与休赛状态
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white">
                  {player.injuryDetail?.statusZh ?? player.rosterStatusText ?? '休战中'}
                </span>
              </div>

              {(player.injuryDetail?.part || player.injuryDetail?.returnDate) && (
                <div className="flex flex-wrap gap-3 text-[11px]">
                  {player.injuryDetail.part && (
                    <span>
                      <strong className="text-slate-500 dark:text-slate-300">部位/原因：</strong>
                      {player.injuryDetail.part}
                      {player.injuryDetail.detail ? ` (${player.injuryDetail.detail})` : ''}
                    </span>
                  )}
                  {player.injuryDetail.returnDate && (
                    <span className="text-rose-600 font-medium">
                      预计复出：{player.injuryDetail.returnDate}
                    </span>
                  )}
                </div>
              )}

              {(player.injuryDetail?.longComment || player.injuryDetail?.shortComment) && (
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {player.injuryDetail.longComment ?? player.injuryDetail.shortComment}
                </p>
              )}

              {player.injuryDetail?.updatedAt && (
                <div className="text-[10px] text-slate-400">
                  更新于：{player.injuryDetail.updatedAt}
                </div>
              )}
            </div>
          ) : (
            <div
              className={`px-3.5 py-2.5 rounded-2xl border flex items-center justify-between text-xs ${
                isDark
                  ? 'bg-slate-800/40 border-slate-700/60 text-slate-300'
                  : 'bg-slate-50 border-slate-200/70 text-slate-600'
              }`}
            >
              <span className="flex items-center gap-1.5 font-medium">
                <Activity className="w-3.5 h-3.5 text-emerald-500" />
                出战状态
              </span>
              <span className="text-[11px] font-semibold text-emerald-600">
                健康可出战 (Active)
              </span>
            </div>
          )}

          {/* Salary & Contract Section */}
          <div
            className={`p-3.5 rounded-2xl border ${
              isDark
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : 'bg-emerald-50/70 border-emerald-200/80'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold flex items-center gap-1.5 text-emerald-600">
                <DollarSign className="w-4 h-4" />
                合同与年薪信息
              </span>
              <span className="text-xs font-bold font-mono text-emerald-600">
                {formatSalaryUsd(player.currentSalary)}
              </span>
            </div>
            {player.contracts.length > 0 ? (
              <div className="space-y-1.5 mt-2 pt-2 border-t border-emerald-500/20">
                {player.contracts.slice(0, 5).map((c) => (
                  <div
                    key={c.year}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="text-slate-500 dark:text-slate-300 font-mono">
                      {c.year - 1}-{String(c.year).slice(-2)} 赛季
                    </span>
                    <span className="font-mono font-semibold">
                      ${c.salary.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-[11px] text-slate-400">
                联盟暂未公开该球员详细多年合同薪资数据
              </div>
            )}
          </div>

          {/* Season Statistics Section */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold mb-2.5">
              <BarChart3 className="w-4 h-4 text-blue-500" />
              <span>本赛季常规赛数据</span>
            </div>
            {loadingStats ? (
              <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                <span>加载球员技术统计中...</span>
              </div>
            ) : stats.length === 0 ? (
              <div className="py-4 text-center text-xs text-slate-400 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                本赛季暂无出场统计数据
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {stats.map((s) => (
                  <div
                    key={s.label}
                    className={`p-2 rounded-xl border text-center ${
                      isDark
                        ? 'bg-slate-800/50 border-slate-700/60'
                        : 'bg-slate-50 border-slate-200/70'
                    }`}
                  >
                    <div className="text-[10px] text-slate-400 font-mono">{s.label}</div>
                    <div className="text-sm font-bold font-mono mt-0.5">{s.value}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
