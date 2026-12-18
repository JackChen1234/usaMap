import React, { useEffect, useState } from 'react';
import { CalendarDays, X, Loader2, Radio, ListOrdered, RefreshCw, AlertCircle } from 'lucide-react';
import { CATEGORY_META } from '../data/categories';
import {
  fetchLeagueScoreboard,
  fetchLeagueStandingsResult,
  findEntityByLeagueAbbr,
  type ScoreboardGame,
  type StandingsGroup,
} from '../services/sportsService';
import type { LayerCategory, MapEntity } from '../types/map';

const LEAGUES: LayerCategory[] = ['nba', 'football', 'nfl', 'nhl', 'wnba', 'mlb'];

export const ScoreboardButton: React.FC<{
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
    } ${isOpen ? 'ring-2 ring-orange-500/60 border-orange-500/50' : ''}`}
  >
    <CalendarDays className="w-4 h-4 text-orange-500 shrink-0" />
    <span className="hidden sm:inline">赛程与排名</span>
  </button>
);

export const ScoreboardDropdown: React.FC<{
  allEntities: MapEntity[];
  onSelectEntity: (entity: MapEntity) => void;
  onClose: () => void;
  isDark?: boolean;
}> = ({ allEntities, onSelectEntity, onClose, isDark = false }) => {
  const [mode, setMode] = useState<'scoreboard' | 'standings'>('scoreboard');
  const [league, setLeague] = useState<LayerCategory>('nba');
  const [games, setGames] = useState<ScoreboardGame[]>([]);
  const [standings, setStandings] = useState<StandingsGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    if (mode === 'scoreboard') {
      fetchLeagueScoreboard(league).then((res) => {
        if (cancelled) return;
        setGames(res.games);
        setError(res.error ?? null);
        setLoading(false);
      });
    } else {
      fetchLeagueStandingsResult(league).then((res) => {
        if (cancelled) return;
        setStandings(res.groups);
        setError(res.error ?? null);
        setLoading(false);
      });
    }

    return () => {
      cancelled = true;
    };
  }, [league, mode, retryCount]);

  const handleTeamClick = (abbr: string) => {
    const found = findEntityByLeagueAbbr(league, abbr, allEntities);
    if (found) {
      onSelectEntity(found);
      onClose();
    }
  };

  return (
    <div
      className={`w-[calc(100vw-2rem)] sm:w-96 rounded-2xl shadow-2xl border backdrop-blur-xl p-4 transition-all ${
        isDark
          ? 'bg-slate-900/95 border-slate-700 text-slate-100'
          : 'bg-white/95 border-slate-200 text-slate-800'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setMode('scoreboard')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              mode === 'scoreboard'
                ? 'bg-orange-500 text-white'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            今日赛程
          </button>
          <button
            onClick={() => setMode('standings')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              mode === 'standings'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5" />
            联盟排名
          </button>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* League Tabs */}
      <div className="flex items-center gap-1 mb-3 overflow-x-auto no-scrollbar">
        {LEAGUES.map((l) => {
          const meta = CATEGORY_META[l];
          const active = league === l;
          return (
            <button
              key={l}
              onClick={() => setLeague(l)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'text-white'
                  : isDark
                  ? 'text-slate-300 hover:bg-slate-800'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              style={active ? { backgroundColor: meta.color } : undefined}
            >
              {meta.labelEn}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="max-h-[360px] overflow-y-auto custom-scrollbar space-y-2 pr-0.5">
        {loading ? (
          <div className="py-10 flex flex-col items-center gap-2 text-xs text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
            <span>同步实时数据中...</span>
          </div>
        ) : error ? (
          <div className="py-8 px-3 flex flex-col items-center gap-2.5 text-center text-xs text-slate-400">
            <AlertCircle className="w-5 h-5 text-amber-500" />
            <span className="leading-relaxed">{error}</span>
            <button
              onClick={() => setRetryCount((c) => c + 1)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isDark
                  ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              重新加载
            </button>
          </div>
        ) : mode === 'scoreboard' ? (
          games.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              该联盟今日暂无比赛安排（或处于休赛期）
            </div>
          ) : (
            games.map((g) => (
              <div
                key={g.id}
                className={`p-2.5 rounded-xl border text-xs ${
                  isDark
                    ? 'bg-slate-800/50 border-slate-700/60'
                    : 'bg-slate-50/80 border-slate-200/70'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5">
                  <span>{g.dateLabel}</span>
                  <span
                    className={`font-medium ${
                      g.inProgress
                        ? 'text-rose-500'
                        : g.completed
                        ? 'text-emerald-600'
                        : 'text-slate-400'
                    }`}
                  >
                    {g.statusDetail}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <button
                    onClick={() => handleTeamClick(g.awayTeam.abbr)}
                    className="w-full flex items-center justify-between hover:text-blue-600 transition-colors cursor-pointer"
                    title="点击定位该球队主场"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {g.awayTeam.logo && (
                        <img
                          src={g.awayTeam.logo}
                          alt={g.awayTeam.abbr}
                          className="w-4 h-4 object-contain shrink-0"
                        />
                      )}
                      <span
                        className={`truncate ${
                          g.awayTeam.winner ? 'font-bold' : 'font-medium'
                        }`}
                      >
                        {g.awayTeam.name} (客)
                      </span>
                    </div>
                    {(g.completed || g.inProgress) && (
                      <span className="font-mono font-bold">{g.awayTeam.score}</span>
                    )}
                  </button>

                  <button
                    onClick={() => handleTeamClick(g.homeTeam.abbr)}
                    className="w-full flex items-center justify-between hover:text-blue-600 transition-colors cursor-pointer"
                    title="点击定位该球队主场"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {g.homeTeam.logo && (
                        <img
                          src={g.homeTeam.logo}
                          alt={g.homeTeam.abbr}
                          className="w-4 h-4 object-contain shrink-0"
                        />
                      )}
                      <span
                        className={`truncate ${
                          g.homeTeam.winner ? 'font-bold' : 'font-medium'
                        }`}
                      >
                        {g.homeTeam.name} (主)
                      </span>
                    </div>
                    {(g.completed || g.inProgress) && (
                      <span className="font-mono font-bold">{g.homeTeam.score}</span>
                    )}
                  </button>
                </div>
              </div>
            ))
          )
        ) : standings.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            暂无该联盟当前赛季排名数据
          </div>
        ) : (
          standings.map((grp) => (
            <div key={grp.name} className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1 pt-1">
                {grp.name}
              </div>
              {grp.entries.map((row) => (
                <button
                  key={row.abbr}
                  onClick={() => handleTeamClick(row.abbr)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-slate-800/40 border-slate-800 hover:border-blue-500'
                      : 'bg-slate-50/70 border-slate-200/60 hover:border-blue-400'
                  }`}
                  title="点击飞跃至该球队主场"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-4 text-center font-mono text-[11px] text-slate-400 shrink-0">
                      {row.rank}
                    </span>
                    {row.logo && (
                      <img
                        src={row.logo}
                        alt={row.abbr}
                        className="w-4 h-4 object-contain shrink-0"
                      />
                    )}
                    <span className="font-medium truncate">{row.teamName}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px] shrink-0 ml-2">
                    <span>
                      {row.wins}-{row.losses}
                    </span>
                    <span className="text-slate-400 w-9 text-right">{row.winPct}</span>
                  </div>
                </button>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
