import React, { useEffect, useMemo, useState } from 'react';
import {
  Trophy,
  CalendarClock,
  CheckCircle2,
  Radio,
  Loader2,
  Plane,
  Users,
  ListOrdered,
  User,
  Search,
  DollarSign,
} from 'lucide-react';
import {
  fetchLeagueStandings,
  fetchTeamRoster,
  fetchTeamSeasonData,
  findEntityByLeagueAbbr,
  isSportsCategory,
  type RosterPlayer,
  type StandingsGroup,
  type TeamRosterData,
  type TeamSeasonData,
} from '../services/sportsService';
import { PlayerDetailModal } from './PlayerDetailModal';
import type { MapEntity } from '../types/map';

interface TeamSeasonPanelProps {
  entity: MapEntity;
  allEntities: MapEntity[];
  activeMatchupId: string | null;
  onSelectMatchup: (opponent: MapEntity | null, gameId: string) => void;
  onSelectTeam?: (team: MapEntity) => void;
  isDark?: boolean;
}

type SubTab = 'completed' | 'upcoming' | 'roster' | 'standings';

export const TeamSeasonPanel: React.FC<TeamSeasonPanelProps> = ({
  entity,
  allEntities,
  activeMatchupId,
  onSelectMatchup,
  onSelectTeam,
  isDark = false,
}) => {
  const [data, setData] = useState<TeamSeasonData | null>(null);
  const [roster, setRoster] = useState<TeamRosterData | null>(null);
  const [standings, setStandings] = useState<StandingsGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [loadingStandings, setLoadingStandings] = useState(false);
  const [subTab, setSubTab] = useState<SubTab>('completed');
  const [selectedPlayer, setSelectedPlayer] = useState<RosterPlayer | null>(null);
  const [rosterQuery, setRosterQuery] = useState('');
  const [onlyInjured, setOnlyInjured] = useState(false);

  const isSports = isSportsCategory(entity.category);

  const totalPayroll = useMemo(() => {
    if (!roster) return 0;
    return roster.players.reduce((sum, p) => sum + (p.currentSalary ?? 0), 0);
  }, [roster]);

  const injuredCount = useMemo(() => {
    if (!roster) return 0;
    return roster.players.filter((p) => p.injuryDetail || !p.isActive).length;
  }, [roster]);

  const filteredPlayers = useMemo(() => {
    if (!roster) return [];
    const q = rosterQuery.trim().toLowerCase();
    return roster.players.filter((p) => {
      if (onlyInjured && !p.injuryDetail && p.isActive) return false;
      if (!q) return true;
      return (
        p.displayName.toLowerCase().includes(q) ||
        p.position.toLowerCase().includes(q) ||
        p.jersey.toLowerCase() === q
      );
    });
  }, [roster, rosterQuery, onlyInjured]);

  useEffect(() => {
    setSelectedPlayer(null);
    setRoster(null);
    setStandings([]);
    if (!isSports) {
      setData(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchTeamSeasonData(entity).then((res) => {
      if (cancelled) return;
      setData(res);
      setLoading(false);
      if (res && res.completedGames.length === 0 && res.upcomingGames.length > 0) {
        setSubTab('upcoming');
      } else {
        setSubTab('completed');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [entity, isSports]);

  // Lazy-load Roster when user clicks "球队阵容"
  useEffect(() => {
    if (!isSports || subTab !== 'roster' || roster) return;
    let cancelled = false;
    setLoadingRoster(true);
    fetchTeamRoster(entity).then((res) => {
      if (cancelled) return;
      setRoster(res);
      setLoadingRoster(false);
    });
    return () => {
      cancelled = true;
    };
  }, [entity, isSports, subTab, roster]);

  // Lazy-load League Standings when user clicks "联盟排名"
  useEffect(() => {
    if (!isSports || subTab !== 'standings' || standings.length > 0) return;
    let cancelled = false;
    setLoadingStandings(true);
    fetchLeagueStandings(entity.category).then((res) => {
      if (cancelled) return;
      setStandings(res);
      setLoadingStandings(false);
    });
    return () => {
      cancelled = true;
    };
  }, [entity.category, isSports, subTab, standings.length]);

  if (!isSports) return null;

  const formatShortSalary = (salary?: number) => {
    if (!salary) return '—';
    if (salary >= 1_000_000) return `$${(salary / 1_000_000).toFixed(1)}M`;
    return `$${Math.round(salary / 1000)}K`;
  };

  return (
    <>
      <div
        className={`rounded-2xl border p-3.5 space-y-3 ${
          isDark ? 'bg-slate-800/45 border-slate-700/70' : 'bg-slate-50/90 border-slate-200/80'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span>球队战绩 · 赛程 · 阵容 · 排名</span>
          </div>
          {loading ? (
            <span className="flex items-center gap-1 text-[10px] text-slate-400">
              <Loader2 className="w-3 h-3 animate-spin" /> 同步中...
            </span>
          ) : data?.isLive ? (
            <span
              className={`flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${
                data.inSeason
                  ? 'bg-emerald-500/15 text-emerald-600'
                  : 'bg-slate-500/15 text-slate-500'
              }`}
            >
              <Radio className="w-2.5 h-2.5" />
              {data.inSeason ? '赛季中 · 实时' : '休赛期'}
            </span>
          ) : (
            <span className="text-[10px] text-slate-400">离线</span>
          )}
        </div>

        {loading ? (
          <div className="py-6 flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
            <span>正在同步联盟战绩与赛程...</span>
          </div>
        ) : data ? (
          <>
            {/* Standings & Record Summary */}
            <div
              className={`flex items-center justify-between p-2.5 rounded-xl border ${
                isDark ? 'bg-slate-900/70 border-slate-700/60' : 'bg-white border-slate-200/70'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {data.teamLogo && (
                  <img
                    src={data.teamLogo}
                    alt={entity.nameEn}
                    className="w-8 h-8 object-contain shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-400 truncate">{data.seasonDisplay}</div>
                  <div className="text-xs font-semibold truncate">{data.standingSummary}</div>
                </div>
              </div>
              <div className="text-right shrink-0 ml-2">
                <div className="text-[10px] text-slate-400">当前战绩</div>
                <div className="text-sm font-bold font-mono text-blue-600">
                  {data.recordSummary}
                </div>
              </div>
            </div>

            {/* 4 Sub-Tabs */}
            <div className="grid grid-cols-4 gap-1">
              <button
                onClick={() => setSubTab('completed')}
                className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                  subTab === 'completed'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : isDark
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/70'
                }`}
              >
                <CheckCircle2 className="w-3 h-3" />
                赛果
              </button>
              <button
                onClick={() => setSubTab('upcoming')}
                className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                  subTab === 'upcoming'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : isDark
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/70'
                }`}
              >
                <CalendarClock className="w-3 h-3" />
                赛程
              </button>
              <button
                onClick={() => setSubTab('roster')}
                className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                  subTab === 'roster'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : isDark
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/70'
                }`}
              >
                <Users className="w-3 h-3" />
                阵容
              </button>
              <button
                onClick={() => setSubTab('standings')}
                className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                  subTab === 'standings'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : isDark
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/70'
                }`}
              >
                <ListOrdered className="w-3 h-3" />
                排名
              </button>
            </div>

            {/* Tab Content */}
            <div className="space-y-1.5">
              {subTab === 'completed' && (
                data.completedGames.length === 0 ? (
                  <div className="py-4 text-center text-xs text-slate-400">
                    本赛季暂无已完赛记录
                  </div>
                ) : (
                  data.completedGames.map((g) => {
                    const opponentEntity = findEntityByLeagueAbbr(
                      entity.category,
                      g.opponentAbbr,
                      allEntities
                    );
                    const isArcActive = activeMatchupId === g.id;
                    return (
                      <button
                        key={g.id}
                        onClick={() =>
                          opponentEntity &&
                          onSelectMatchup(isArcActive ? null : opponentEntity, g.id)
                        }
                        disabled={!opponentEntity}
                        title={
                          opponentEntity
                            ? '点击在地图上绘制主客场航线连线'
                            : '暂无对手球馆坐标'
                        }
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl border text-xs text-left transition-all ${
                          opponentEntity ? 'cursor-pointer' : 'cursor-default'
                        } ${
                          isArcActive
                            ? 'border-orange-500 ring-1 ring-orange-500/40 bg-orange-500/10'
                            : isDark
                            ? 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                            : 'bg-white border-slate-200/60 hover:border-blue-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0 ${
                              g.isWin === true
                                ? 'bg-emerald-500/15 text-emerald-600'
                                : g.isWin === false
                                ? 'bg-rose-500/15 text-rose-600'
                                : 'bg-slate-500/15 text-slate-500'
                            }`}
                          >
                            {g.isWin === true ? '胜' : g.isWin === false ? '负' : '平'}
                          </span>
                          {g.opponentLogo && (
                            <img
                              src={g.opponentLogo}
                              alt={g.opponentAbbr}
                              className="w-5 h-5 object-contain shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <div className="font-medium truncate flex items-center gap-1">
                              <span>
                                {g.isHome ? 'vs ' : '@ '}
                                {g.opponentName}
                              </span>
                              {opponentEntity && (
                                <Plane
                                  className={`w-3 h-3 shrink-0 ${
                                    isArcActive ? 'text-orange-500' : 'text-slate-300'
                                  }`}
                                />
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400">{g.dateLabel}</div>
                          </div>
                        </div>
                        <div className="font-mono font-bold text-xs shrink-0 ml-2">
                          {g.teamScore} - {g.opponentScore}
                        </div>
                      </button>
                    );
                  })
                )
              )}

              {subTab === 'upcoming' && (
                data.upcomingGames.length === 0 ? (
                  <div className="py-4 text-center text-xs text-slate-400">
                    暂无即将开始的赛程安排
                  </div>
                ) : (
                  data.upcomingGames.map((g) => {
                    const opponentEntity = findEntityByLeagueAbbr(
                      entity.category,
                      g.opponentAbbr,
                      allEntities
                    );
                    const isArcActive = activeMatchupId === g.id;
                    return (
                      <button
                        key={g.id}
                        onClick={() =>
                          opponentEntity &&
                          onSelectMatchup(isArcActive ? null : opponentEntity, g.id)
                        }
                        disabled={!opponentEntity}
                        title={
                          opponentEntity
                            ? '点击在地图上绘制主客场航线连线'
                            : '暂无对手球馆坐标'
                        }
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl border text-xs text-left transition-all ${
                          opponentEntity ? 'cursor-pointer' : 'cursor-default'
                        } ${
                          isArcActive
                            ? 'border-orange-500 ring-1 ring-orange-500/40 bg-orange-500/10'
                            : isDark
                            ? 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                            : 'bg-white border-slate-200/60 hover:border-blue-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-medium shrink-0 ${
                              g.isHome
                                ? 'bg-blue-500/15 text-blue-600'
                                : 'bg-amber-500/15 text-amber-600'
                            }`}
                          >
                            {g.isHome ? '主场' : '客场'}
                          </span>
                          {g.opponentLogo && (
                            <img
                              src={g.opponentLogo}
                              alt={g.opponentAbbr}
                              className="w-5 h-5 object-contain shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <div className="font-medium truncate flex items-center gap-1">
                              <span>
                                {g.isHome ? 'vs ' : '@ '}
                                {g.opponentName}
                              </span>
                              {opponentEntity && (
                                <Plane
                                  className={`w-3 h-3 shrink-0 ${
                                    isArcActive ? 'text-orange-500' : 'text-slate-300'
                                  }`}
                                />
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400">{g.dateLabel}</div>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0 ml-2">
                          {g.opponentAbbr}
                        </span>
                      </button>
                    );
                  })
                )
              )}

              {subTab === 'roster' && (
                loadingRoster ? (
                  <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-400">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                    <span>加载球队成员与薪资中...</span>
                  </div>
                ) : !roster || roster.players.length === 0 ? (
                  <div className="py-4 text-center text-xs text-slate-400">
                    暂无球队阵容数据
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {roster.coachName && (
                      <div
                        className={`px-2.5 py-2 rounded-xl border text-xs flex items-center justify-between ${
                          isDark
                            ? 'bg-slate-900/60 border-slate-700/60'
                            : 'bg-blue-50/60 border-blue-200/60'
                        }`}
                      >
                        <span className="text-slate-400">主教练 Head Coach</span>
                        <span className="font-semibold">
                          {roster.coachName}
                          {roster.coachExperience ? ` (执教 ${roster.coachExperience}年)` : ''}
                        </span>
                      </div>
                    )}

                    {/* Team Payroll Summary */}
                    {totalPayroll > 0 && (
                      <div
                        className={`px-2.5 py-2 rounded-xl border text-xs flex items-center justify-between ${
                          isDark
                            ? 'bg-emerald-500/10 border-emerald-500/25'
                            : 'bg-emerald-50/70 border-emerald-200/70'
                        }`}
                      >
                        <span className="flex items-center gap-1 text-emerald-600 font-medium">
                          <DollarSign className="w-3.5 h-3.5" />
                          全队公开薪资总计 ({roster.players.length}人)
                        </span>
                        <span className="font-mono font-bold text-emerald-600">
                          ${(totalPayroll / 1_000_000).toFixed(1)}M
                        </span>
                      </div>
                    )}

                    {/* Roster Search & Injury Filter */}
                    <div className="flex items-center gap-1.5">
                      <div
                        className={`flex-1 flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs ${
                          isDark
                            ? 'bg-slate-900/60 border-slate-700/70 text-slate-100'
                            : 'bg-white border-slate-200/80 text-slate-800'
                        }`}
                      >
                        <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <input
                          type="text"
                          value={rosterQuery}
                          onChange={(e) => setRosterQuery(e.target.value)}
                          placeholder="筛选姓名、位置或球衣号..."
                          className="w-full bg-transparent outline-none placeholder:text-slate-400 text-xs"
                        />
                      </div>
                      {injuredCount > 0 && (
                        <button
                          onClick={() => setOnlyInjured((v) => !v)}
                          className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            onlyInjured
                              ? 'bg-rose-500 text-white border-rose-500'
                              : isDark
                              ? 'bg-slate-900/60 border-slate-700 text-rose-400 hover:border-rose-500/60'
                              : 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                          }`}
                          title="仅看伤病或休赛球员"
                        >
                          伤病/休赛 ({injuredCount})
                        </button>
                      )}
                    </div>

                    <div className="max-h-[240px] overflow-y-auto custom-scrollbar space-y-1 pr-0.5">
                      {filteredPlayers.map((p) => {
                        const inj = p.injuryDetail;
                        const isOut =
                          inj?.status.toLowerCase() === 'out' ||
                          inj?.status.toLowerCase().includes('injured') ||
                          !p.isActive;
                        return (
                          <button
                            key={p.id}
                            onClick={() => setSelectedPlayer(p)}
                            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl border text-xs text-left transition-colors cursor-pointer ${
                              isDark
                                ? 'bg-slate-900/50 border-slate-800 hover:border-blue-500'
                                : 'bg-white border-slate-200/60 hover:border-blue-400'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-7 h-7 rounded-full overflow-hidden bg-slate-200/40 dark:bg-slate-800 flex items-center justify-center shrink-0">
                                {p.headshot ? (
                                  <img
                                    src={p.headshot}
                                    alt={p.displayName}
                                    className="w-full h-full object-cover object-top"
                                  />
                                ) : (
                                  <User className="w-3.5 h-3.5 text-slate-400" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-semibold truncate">{p.displayName}</span>
                                  {(inj || !p.isActive) && (
                                    <span
                                      className={`px-1.5 py-0.2 rounded text-[9px] font-bold shrink-0 ${
                                        isOut
                                          ? 'bg-rose-500/15 text-rose-500'
                                          : 'bg-amber-500/15 text-amber-600'
                                      }`}
                                    >
                                      {inj?.statusZh ?? p.rosterStatusText ?? '休战'}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate">
                                  #{p.jersey} · {p.position}
                                  {p.age ? ` · ${p.age}岁` : ''}
                                  {inj?.part ? ` · ${inj.part}` : ''}
                                  {inj?.returnDate ? ` · 预计复出 ${inj.returnDate}` : ''}
                                </div>
                              </div>
                            </div>
                            <span className="text-[11px] font-mono font-semibold text-emerald-600 shrink-0 ml-2">
                              {formatShortSalary(p.currentSalary)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="text-[10px] text-center text-slate-400 pt-0.5">
                      点击任意球员可查看详细数据、年薪与合同
                    </div>
                  </div>
                )
              )}

              {subTab === 'standings' && (
                loadingStandings ? (
                  <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-400">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                    <span>加载联盟整体排名中...</span>
                  </div>
                ) : standings.length === 0 ? (
                  <div className="py-4 text-center text-xs text-slate-400">
                    暂无当前赛季联盟排名数据
                  </div>
                ) : (
                  <div className="max-h-[280px] overflow-y-auto custom-scrollbar space-y-3 pr-0.5">
                    {standings.map((grp) => (
                      <div key={grp.name}>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 px-1">
                          {grp.name}
                        </div>
                        <div className="space-y-1">
                          {grp.entries.map((row) => {
                            const matched = findEntityByLeagueAbbr(
                              entity.category,
                              row.abbr,
                              allEntities
                            );
                            const isSelf = matched?.id === entity.id;
                            return (
                              <button
                                key={row.abbr}
                                onClick={() => matched && !isSelf && onSelectTeam?.(matched)}
                                disabled={!matched || isSelf}
                                className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-[11px] border text-left transition-colors ${
                                  matched && !isSelf ? 'cursor-pointer hover:border-blue-400' : 'cursor-default'
                                } ${
                                  isSelf
                                    ? 'border-blue-500 bg-blue-500/15 font-bold'
                                    : isDark
                                    ? 'border-slate-800 bg-slate-900/40'
                                    : 'border-slate-200/60 bg-white'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="w-4 text-center font-mono text-slate-400 shrink-0">
                                    {row.rank}
                                  </span>
                                  {row.logo && (
                                    <img
                                      src={row.logo}
                                      alt={row.abbr}
                                      className="w-4 h-4 object-contain shrink-0"
                                    />
                                  )}
                                  <span className="truncate">{row.teamName}</span>
                                </div>
                                <div className="flex items-center gap-2.5 font-mono shrink-0 ml-2">
                                  <span>
                                    {row.wins}-{row.losses}
                                  </span>
                                  <span className="text-[10px] text-slate-400 w-9 text-right">
                                    {row.winPct}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>
          </>
        ) : null}
      </div>

      {selectedPlayer && (
        <PlayerDetailModal
          player={selectedPlayer}
          team={entity}
          onClose={() => setSelectedPlayer(null)}
          isDark={isDark}
        />
      )}
    </>
  );
};
