import type { LayerCategory, MapEntity } from '../types/map';

export interface ParsedGame {
  id: string;
  dateIso: string;
  dateLabel: string;
  isHome: boolean;
  opponentName: string;
  opponentAbbr: string;
  opponentLogo?: string;
  completed: boolean;
  teamScore?: string;
  opponentScore?: string;
  isWin?: boolean;
  statusText?: string;
}

export interface TeamSeasonData {
  isLive: boolean;
  inSeason: boolean;
  seasonDisplay: string;
  recordSummary: string;
  standingSummary: string;
  teamLogo?: string;
  completedGames: ParsedGame[];
  upcomingGames: ParsedGame[];
}

const SPORTS_PATH_MAP: Partial<Record<LayerCategory, string>> = {
  nba: 'basketball/nba',
  wnba: 'basketball/wnba',
  nfl: 'football/nfl',
  mlb: 'baseball/mlb',
  nhl: 'hockey/nhl',
  football: 'soccer/eng.1',
};

function getSportPathForEntity(entity: MapEntity): string | undefined {
  if (entity.category === 'football') {
    if (entity.id.startsWith('fb-laliga-')) return 'soccer/esp.1';
    if (entity.id.startsWith('fb-bundes-')) return 'soccer/ger.1';
    if (entity.id.startsWith('fb-seriea-')) return 'soccer/ita.1';
    if (entity.id.startsWith('fb-ligue1-')) return 'soccer/fra.1';
    return 'soccer/eng.1';
  }
  return SPORTS_PATH_MAP[entity.category];
}

const ESPN_ABBR_OVERRIDES: Record<string, string> = {
  // NBA
  'nba-gsw': 'gs',
  'nba-nop': 'no',
  'nba-nyk': 'ny',
  'nba-sas': 'sa',
  'nba-uta': 'utah',
  'nba-was': 'wsh',
  // WNBA
  'wnba-nyl': 'ny',
  'wnba-lva': 'lv',
  'wnba-las': 'la',
  'wnba-con': 'conn',
  'wnba-gsv': 'gsv',
  'wnba-was': 'wsh',
  // NFL
  'nfl-was': 'wsh',
  // NHL
  'nhl-lak': 'la',
  'nhl-sjs': 'sj',
  'nhl-tbl': 'tb',
};

const cache = new Map<string, TeamSeasonData>();

export function isSportsCategory(cat: LayerCategory): boolean {
  return cat in SPORTS_PATH_MAP;
}

function formatGameDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString('zh-CN', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export async function fetchTeamSeasonData(entity: MapEntity): Promise<TeamSeasonData | null> {
  const sportPath = getSportPathForEntity(entity);
  if (!sportPath) return null;

  const cached = cache.get(entity.id);
  if (cached) return cached;

  const abbr = (ESPN_ABBR_OVERRIDES[entity.id] ?? entity.shortName).toLowerCase();
  const url = `https://site.api.espn.com/apis/site/v2/sports/${sportPath}/teams/${abbr}/schedule`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    const teamInfo = data.team ?? {};
    const seasonInfo = data.season ?? {};
    const rawEvents = Array.isArray(data.events) ? data.events : [];

    const completedGames: ParsedGame[] = [];
    const upcomingGames: ParsedGame[] = [];

    for (const ev of rawEvents) {
      const comp = ev.competitions?.[0];
      if (!comp || !Array.isArray(comp.competitors)) continue;

      const competitors = comp.competitors;
      const self = competitors.find(
        (c: { team?: { abbreviation?: string; id?: string } }) =>
          c.team?.abbreviation?.toLowerCase() === abbr || c.team?.id === teamInfo.id
      );
      const opponent = competitors.find((c: unknown) => c !== self);
      if (!self || !opponent) continue;

      const statusCompleted = Boolean(comp.status?.type?.completed);
      const hasScores = self.score !== undefined && opponent.score !== undefined;
      const completed = statusCompleted || (hasScores && Boolean(self.winner !== undefined));

      const game: ParsedGame = {
        id: String(ev.id),
        dateIso: String(ev.date ?? ''),
        dateLabel: formatGameDate(String(ev.date ?? '')),
        isHome: self.homeAway === 'home',
        opponentName: String(
          opponent.team?.shortDisplayName ?? opponent.team?.displayName ?? 'Opponent'
        ),
        opponentAbbr: String(opponent.team?.abbreviation ?? ''),
        opponentLogo: opponent.team?.logos?.[0]?.href,
        completed,
        teamScore:
          typeof self.score === 'object' ? self.score?.displayValue : String(self.score ?? ''),
        opponentScore:
          typeof opponent.score === 'object'
            ? opponent.score?.displayValue
            : String(opponent.score ?? ''),
        isWin: typeof self.winner === 'boolean' ? self.winner : undefined,
        statusText: comp.status?.type?.shortDetail,
      };

      if (completed) {
        completedGames.push(game);
      } else {
        upcomingGames.push(game);
      }
    }

    // Newest completed first, soonest upcoming first
    completedGames.sort((a, b) => new Date(b.dateIso).getTime() - new Date(a.dateIso).getTime());
    upcomingGames.sort((a, b) => new Date(a.dateIso).getTime() - new Date(b.dateIso).getTime());

    const inSeason = rawEvents.length > 0;
    const result: TeamSeasonData = {
      isLive: true,
      inSeason,
      seasonDisplay: seasonInfo.displayName
        ? `${seasonInfo.displayName} ${seasonInfo.name ?? ''}`.trim()
        : '当前赛季',
      recordSummary: teamInfo.recordSummary || (inSeason ? '暂无战绩' : '休赛期'),
      standingSummary: teamInfo.standingSummary || (inSeason ? '排名更新中' : '休赛期暂无排名'),
      teamLogo: teamInfo.logo,
      completedGames: completedGames.slice(0, 5),
      upcomingGames: upcomingGames.slice(0, 5),
    };

    cache.set(entity.id, result);
    return result;
  } catch {
    const fallback: TeamSeasonData = {
      isLive: false,
      inSeason: false,
      seasonDisplay: '暂无实时赛程',
      recordSummary: '—',
      standingSummary: '请检查网络或稍后重试',
      completedGames: [],
      upcomingGames: [],
    };
    return fallback;
  }
}

export interface ScoreboardGame {
  id: string;
  dateLabel: string;
  statusDetail: string;
  completed: boolean;
  inProgress: boolean;
  homeTeam: {
    abbr: string;
    name: string;
    score: string;
    logo?: string;
    winner?: boolean;
  };
  awayTeam: {
    abbr: string;
    name: string;
    score: string;
    logo?: string;
    winner?: boolean;
  };
}

export interface ScoreboardResult {
  games: ScoreboardGame[];
  error?: string;
}

function formatSportsFetchError(err: unknown): string {
  if (err instanceof DOMException && err.name === 'AbortError') {
    return '请求超时，请检查网络连接或代理设置';
  }
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('HTTP 403')) {
    return 'ESPN 接口拒绝访问 (HTTP 403)，请稍后重试或检查网络代理';
  }
  if (msg.startsWith('HTTP ')) {
    return `数据源返回异常 (${msg})`;
  }
  return '无法连接 ESPN 数据源，请检查网络或代理设置';
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 10000): Promise<Record<string, unknown>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as Record<string, unknown>;
  } finally {
    clearTimeout(timer);
  }
}

function formatYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}${m}${day}`;
}

function mapScoreboardEvent(ev: Record<string, unknown>): ScoreboardGame {
  const comps = (ev.competitions as Array<Record<string, unknown>>)?.[0] ?? {};
  const competitors = (comps.competitors as Array<Record<string, unknown>>) ?? [];
  const home = competitors.find((c) => c.homeAway === 'home') ?? competitors[0] ?? {};
  const away = competitors.find((c) => c.homeAway === 'away') ?? competitors[1] ?? {};
  const homeTeam = (home.team as Record<string, unknown>) ?? {};
  const awayTeam = (away.team as Record<string, unknown>) ?? {};
  const status = ((comps.status as Record<string, unknown>)?.type as Record<string, unknown>) ?? {};
  return {
    id: String(ev.id ?? ''),
    dateLabel: formatGameDate(String(ev.date ?? '')),
    statusDetail: String(status.shortDetail ?? ''),
    completed: Boolean(status.completed),
    inProgress: status.state === 'in',
    homeTeam: {
      abbr: String(homeTeam.abbreviation ?? ''),
      name: String(homeTeam.shortDisplayName ?? homeTeam.displayName ?? ''),
      score: String(home.score ?? '0'),
      logo: homeTeam.logo ? String(homeTeam.logo) : undefined,
      winner: Boolean(home.winner),
    },
    awayTeam: {
      abbr: String(awayTeam.abbreviation ?? ''),
      name: String(awayTeam.shortDisplayName ?? awayTeam.displayName ?? ''),
      score: String(away.score ?? '0'),
      logo: awayTeam.logo ? String(awayTeam.logo) : undefined,
      winner: Boolean(away.winner),
    },
  };
}

export async function fetchLeagueScoreboard(
  category: LayerCategory
): Promise<ScoreboardResult> {
  const sportPath = SPORTS_PATH_MAP[category];
  if (!sportPath) return { games: [] };

  const now = new Date();
  const todayKey = formatYmd(now);
  const prev = new Date(now);
  prev.setDate(now.getDate() - 1);
  const next = new Date(now);
  next.setDate(now.getDate() + 1);
  const dateRange = `${formatYmd(prev)}-${formatYmd(next)}`;

  const baseUrl = `https://site.api.espn.com/apis/site/v2/sports/${sportPath}/scoreboard`;
  try {
    let data: Record<string, unknown>;
    let usedRangeQuery = true;
    try {
      data = await fetchJsonWithTimeout(`${baseUrl}?dates=${dateRange}`);
    } catch (rangeErr) {
      // Fallback to default endpoint if a league rejects the dates range parameter
      const msg = rangeErr instanceof Error ? rangeErr.message : '';
      if (msg.includes('HTTP 400') || msg.includes('HTTP 404')) {
        usedRangeQuery = false;
        data = await fetchJsonWithTimeout(baseUrl);
      } else {
        throw rangeErr;
      }
    }

    const rawEvents = Array.isArray(data.events)
      ? (data.events as Array<Record<string, unknown>>)
      : [];

    const filteredEvents = usedRangeQuery
      ? rawEvents.filter((ev) => {
          if (!ev.date) return false;
          const d = new Date(String(ev.date));
          return !Number.isNaN(d.getTime()) && formatYmd(d) === todayKey;
        })
      : rawEvents;

    filteredEvents.sort(
      (a, b) => new Date(String(a.date ?? '')).getTime() - new Date(String(b.date ?? '')).getTime()
    );

    const games = filteredEvents.slice(0, 16).map(mapScoreboardEvent);
    return { games };
  } catch (err) {
    return { games: [], error: formatSportsFetchError(err) };
  }
}

export function findEntityByLeagueAbbr(
  category: LayerCategory,
  espnAbbr: string,
  allEntities: MapEntity[]
): MapEntity | undefined {
  const target = espnAbbr.toLowerCase();
  return allEntities.find((e) => {
    if (e.category !== category) return false;
    const override = ESPN_ABBR_OVERRIDES[e.id]?.toLowerCase();
    return override === target || e.shortName.toLowerCase() === target;
  });
}

// ==================== ROSTER & PLAYER CONTRACTS ====================

export interface PlayerContractYear {
  year: number;
  salary: number;
}

export interface PlayerInjuryDetail {
  status: string;
  statusZh: string;
  part?: string;
  detail?: string;
  returnDate?: string;
  shortComment?: string;
  longComment?: string;
  updatedAt?: string;
}

export interface RosterPlayer {
  id: string;
  displayName: string;
  jersey: string;
  position: string;
  age?: number;
  displayHeight?: string;
  displayWeight?: string;
  college?: string;
  birthPlace?: string;
  experienceYears?: number;
  headshot?: string;
  isActive: boolean;
  rosterStatusText?: string;
  injuryStatus?: string;
  injuryDetail?: PlayerInjuryDetail;
  currentSalary?: number;
  contracts: PlayerContractYear[];
}

export interface TeamRosterData {
  coachName?: string;
  coachExperience?: number;
  players: RosterPlayer[];
}

const rosterCache = new Map<string, TeamRosterData>();
const injuriesCache = new Map<string, Map<string, PlayerInjuryDetail>>();

function translateInjuryStatus(raw: string): string {
  const s = raw.toLowerCase();
  if (s === 'out') return '缺阵 (Out)';
  if (s.includes('day-to-day') || s === 'dtd') return '每日观察 (DTD)';
  if (s.includes('questionable')) return '出战成疑 (Q)';
  if (s.includes('doubtful')) return '小概率出战 (D)';
  if (s.includes('probable')) return '大概率出战 (P)';
  if (s.includes('injured reserve') || s === 'ir') return '伤病名单 (IR)';
  if (s.includes('suspend')) return '禁赛 (Susp)';
  if (s.includes('rest')) return '轮休 (Rest)';
  return raw;
}

async function fetchLeagueInjuriesMap(
  category: LayerCategory
): Promise<Map<string, PlayerInjuryDetail>> {
  const sportPath = SPORTS_PATH_MAP[category];
  if (!sportPath) return new Map();

  const cached = injuriesCache.get(category);
  if (cached) return cached;

  const url = `https://site.api.espn.com/apis/site/v2/sports/${sportPath}/injuries`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const map = new Map<string, PlayerInjuryDetail>();

    const teams = Array.isArray(data.injuries) ? data.injuries : [];
    for (const t of teams) {
      const list = Array.isArray(t.injuries) ? t.injuries : [];
      for (const item of list) {
        const name = String(item.athlete?.displayName ?? '').toLowerCase();
        if (!name) continue;
        const status = String(item.status ?? '');
        const details = item.details as
          | {
              type?: string;
              location?: string;
              detail?: string;
              side?: string;
              returnDate?: string;
            }
          | undefined;
        const part = [details?.side, details?.type || details?.location]
          .filter(Boolean)
          .join(' ');

        map.set(name, {
          status,
          statusZh: translateInjuryStatus(status),
          part: part || undefined,
          detail: details?.detail || undefined,
          returnDate: details?.returnDate || undefined,
          shortComment: item.shortComment ? String(item.shortComment) : undefined,
          longComment: item.longComment ? String(item.longComment) : undefined,
          updatedAt: item.date ? formatGameDate(String(item.date)) : undefined,
        });
      }
    }

    injuriesCache.set(category, map);
    return map;
  } catch {
    return new Map();
  }
}

export async function fetchTeamRoster(entity: MapEntity): Promise<TeamRosterData> {
  const sportPath = getSportPathForEntity(entity);
  if (!sportPath) return { players: [] };

  const cached = rosterCache.get(entity.id);
  if (cached) return cached;

  const abbr = (ESPN_ABBR_OVERRIDES[entity.id] ?? entity.shortName).toLowerCase();
  const url = `https://site.api.espn.com/apis/site/v2/sports/${sportPath}/teams/${abbr}/roster`;

  try {
    const [res, injuryMap] = await Promise.all([
      fetch(url),
      fetchLeagueInjuriesMap(entity.category),
    ]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    const coachRaw = Array.isArray(data.coach) ? data.coach[0] : undefined;
    const coachName = coachRaw
      ? `${coachRaw.firstName ?? ''} ${coachRaw.lastName ?? ''}`.trim()
      : undefined;

    // Some sports (like NFL) group athletes by offense/defense/specialTeams in `athletes[]`
    const rawList: Array<Record<string, unknown>> = [];
    if (Array.isArray(data.athletes)) {
      for (const entry of data.athletes) {
        if (Array.isArray(entry.items)) {
          rawList.push(...entry.items);
        } else {
          rawList.push(entry);
        }
      }
    }

    const currentYear = new Date().getFullYear();

    const players: RosterPlayer[] = rawList.map((a) => {
      const contractsRaw = Array.isArray(a.contracts)
        ? (a.contracts as Array<{ salary?: number; season?: { year?: number } }>)
        : [];
      const contracts: PlayerContractYear[] = contractsRaw
        .filter((c) => typeof c.salary === 'number' && c.salary > 0)
        .map((c) => ({
          year: c.season?.year ?? currentYear,
          salary: c.salary ?? 0,
        }))
        .sort((x, y) => y.year - x.year);

      const currentContract =
        contracts.find((c) => c.year === currentYear || c.year === currentYear + 1) ??
        contracts[0];

      const bp = a.birthPlace as { city?: string; state?: string; country?: string } | undefined;
      const birthPlace = bp
        ? [bp.city, bp.state || bp.country].filter(Boolean).join(', ')
        : undefined;

      const displayName = String(a.displayName ?? a.fullName ?? '');
      const rawInjStatus =
        Array.isArray(a.injuries) && a.injuries.length > 0
          ? String((a.injuries[0] as { status?: string }).status ?? '')
          : undefined;
      const leagueInj = injuryMap.get(displayName.toLowerCase());
      const finalInjDetail: PlayerInjuryDetail | undefined =
        leagueInj ??
        (rawInjStatus
          ? {
              status: rawInjStatus,
              statusZh: translateInjuryStatus(rawInjStatus),
            }
          : undefined);

      const statusObj = a.status as { type?: string; name?: string } | undefined;
      const isActive = statusObj?.type ? statusObj.type === 'active' : true;
      const rosterStatusText = !isActive && statusObj?.name ? String(statusObj.name) : undefined;

      return {
        id: String(a.id ?? ''),
        displayName,
        jersey: String(a.jersey ?? '-'),
        position: String((a.position as { abbreviation?: string })?.abbreviation ?? '-'),
        age: typeof a.age === 'number' ? a.age : undefined,
        displayHeight: a.displayHeight ? String(a.displayHeight) : undefined,
        displayWeight: a.displayWeight ? String(a.displayWeight) : undefined,
        college: (a.college as { name?: string })?.name,
        birthPlace,
        experienceYears:
          typeof (a.experience as { years?: number })?.years === 'number'
            ? (a.experience as { years: number }).years
            : undefined,
        headshot: (a.headshot as { href?: string })?.href,
        isActive,
        rosterStatusText,
        injuryStatus: finalInjDetail?.status ?? rawInjStatus,
        injuryDetail: finalInjDetail,
        currentSalary: currentContract?.salary,
        contracts,
      };
    });

    // Sort by highest salary first, then jersey number
    players.sort((a, b) => (b.currentSalary ?? 0) - (a.currentSalary ?? 0));

    const result: TeamRosterData = {
      coachName,
      coachExperience: coachRaw?.experience,
      players,
    };
    rosterCache.set(entity.id, result);
    return result;
  } catch {
    return { players: [] };
  }
}

// ==================== PLAYER SEASON STATS ====================

export interface PlayerStatItem {
  label: string;
  value: string;
}

const playerStatsCache = new Map<string, PlayerStatItem[]>();

export async function fetchPlayerStats(
  category: LayerCategory,
  playerId: string
): Promise<PlayerStatItem[]> {
  const sportPath = SPORTS_PATH_MAP[category];
  if (!sportPath || !playerId) return [];

  const key = `${category}:${playerId}`;
  const cached = playerStatsCache.get(key);
  if (cached) return cached;

  const url = `https://site.web.api.espn.com/apis/common/v3/sports/${sportPath}/athletes/${playerId}/overview`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const labels: string[] = Array.isArray(data.statistics?.labels)
      ? data.statistics.labels
      : [];
    const splits = Array.isArray(data.statistics?.splits) ? data.statistics.splits : [];
    const reg =
      splits.find((s: { displayName?: string }) =>
        String(s.displayName ?? '').toLowerCase().includes('regular')
      ) ?? splits[0];
    const values: string[] = Array.isArray(reg?.stats) ? reg.stats : [];

    const items: PlayerStatItem[] = labels
      .map((label, idx) => ({
        label,
        value: values[idx] ?? '-',
      }))
      .slice(0, 12);

    playerStatsCache.set(key, items);
    return items;
  } catch {
    return [];
  }
}

// ==================== LEAGUE OVERALL STANDINGS ====================

export interface StandingsRow {
  rank: number;
  abbr: string;
  teamName: string;
  logo?: string;
  wins: string;
  losses: string;
  winPct: string;
  gamesBehind: string;
  streak: string;
  overall: string;
}

export interface StandingsGroup {
  name: string;
  entries: StandingsRow[];
}

export interface StandingsResult {
  groups: StandingsGroup[];
  error?: string;
}

const standingsCache = new Map<string, StandingsGroup[]>();

export async function fetchLeagueStandingsResult(
  category: LayerCategory
): Promise<StandingsResult> {
  const sportPath = SPORTS_PATH_MAP[category];
  if (!sportPath) return { groups: [] };

  const cached = standingsCache.get(category);
  if (cached) return { groups: cached };

  const url = `https://site.api.espn.com/apis/v2/sports/${sportPath}/standings`;
  try {
    const data = await fetchJsonWithTimeout(url);

    const rawGroups: Array<Record<string, unknown>> = Array.isArray(data.children)
      ? (data.children as Array<Record<string, unknown>>)
      : data.standings
      ? [{ name: '联盟总排名', standings: data.standings }]
      : [];

    const groups: StandingsGroup[] = rawGroups.map((grp) => {
      const st = (grp.standings as { entries?: Array<Record<string, unknown>> }) ?? {};
      const entriesRaw = Array.isArray(st.entries) ? st.entries : [];

      const rows: StandingsRow[] = entriesRaw.map((entry, idx) => {
        const team = (entry.team as Record<string, unknown>) ?? {};
        const stats = Array.isArray(entry.stats)
          ? (entry.stats as Array<{ name?: string; displayValue?: string; value?: number }>)
          : [];
        const getStat = (n: string) => stats.find((s) => s.name === n)?.displayValue ?? '-';
        const getStatNum = (n: string) => stats.find((s) => s.name === n)?.value ?? 999;

        const seed = getStatNum('playoffSeed');
        return {
          rank: seed < 999 ? seed : idx + 1,
          abbr: String(team.abbreviation ?? ''),
          teamName: String(team.shortDisplayName ?? team.displayName ?? ''),
          logo: (team.logos as Array<{ href?: string }>)?.[0]?.href,
          wins: getStat('wins'),
          losses: getStat('losses'),
          winPct: getStat('winPercent'),
          gamesBehind: getStat('gamesBehind'),
          streak: getStat('streak'),
          overall: getStat('overall'),
        };
      });

      rows.sort((a, b) => {
        if (a.rank !== b.rank) return a.rank - b.rank;
        return parseFloat(b.winPct || '0') - parseFloat(a.winPct || '0');
      });

      return {
        name: String(grp.name ?? 'Standings'),
        entries: rows,
      };
    });

    standingsCache.set(category, groups);
    return { groups };
  } catch (err) {
    return { groups: [], error: formatSportsFetchError(err) };
  }
}

export async function fetchLeagueStandings(
  category: LayerCategory
): Promise<StandingsGroup[]> {
  const { groups } = await fetchLeagueStandingsResult(category);
  return groups;
}
