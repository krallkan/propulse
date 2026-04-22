const BASE = 'https://api.football-data.org/v4';
const API_KEY = process.env.EXPO_PUBLIC_FOOTBALL_API_KEY ?? '';

const headers = { 'X-Auth-Token': API_KEY };

const TIMEOUT_MS = 10000;

async function get<T>(path: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${BASE}${path}`, {
      headers,
      signal: controller.signal,
    });
    if (res.status === 429) throw new ApiError('Rate limit exceeded. Try again in a minute.', 429);
    if (res.status === 403) throw new ApiError('API key invalid or quota exceeded.', 403);
    if (!res.ok) throw new ApiError(`Server error (${res.status})`, res.status);
    return res.json();
  } catch (e: any) {
    if (e.name === 'AbortError') throw new ApiError('Request timed out. Check your connection.', 0);
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

export const api = {
  competitions: () => get<any>('/competitions'),

  matches: (params?: { dateFrom?: string; dateTo?: string; status?: string }) => {
    const q = new URLSearchParams(params as any).toString();
    return get<any>(`/matches${q ? '?' + q : ''}`);
  },

  competitionMatches: (id: number, params?: { matchday?: number; status?: string; dateFrom?: string; dateTo?: string }) => {
    const q = new URLSearchParams(params as any).toString();
    return get<any>(`/competitions/${id}/matches${q ? '?' + q : ''}`);
  },

  standings: (id: number) => get<any>(`/competitions/${id}/standings`),

  match: (id: number) => get<any>(`/matches/${id}`),

  team: (id: number) => get<any>(`/teams/${id}`),

  teamMatches: (id: number) => get<any>(`/teams/${id}/matches?limit=10`),

  scorers: (id: number) => get<any>(`/competitions/${id}/scorers`),

  searchTeams: (query: string) => get<any>(`/teams?name=${encodeURIComponent(query)}&limit=10`),
};

export function getTodayRange() {
  const today = new Date().toISOString().split('T')[0];
  return { dateFrom: today, dateTo: today };
}

export function getWeekRange() {
  const from = new Date();
  const to = new Date();
  to.setDate(to.getDate() + 7);
  return {
    dateFrom: from.toISOString().split('T')[0],
    dateTo: to.toISOString().split('T')[0],
  };
}

export function isLive(status: string) {
  return ['IN_PLAY', 'PAUSED', 'HALFTIME'].includes(status);
}

export function isFinished(status: string) {
  return status === 'FINISHED';
}

export function formatScore(match: any): string {
  const h = match.score?.fullTime?.home ?? match.score?.halfTime?.home ?? '-';
  const a = match.score?.fullTime?.away ?? match.score?.halfTime?.away ?? '-';
  return `${h} - ${a}`;
}

export function formatMatchTime(match: any): string {
  if (isLive(match.status)) return match.minute ? `${match.minute}'` : 'LIVE';
  if (isFinished(match.status)) return 'FT';
  if (match.status === 'SCHEDULED' || match.status === 'TIMED') {
    const d = new Date(match.utcDate);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return match.status;
}
