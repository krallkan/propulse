import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface FavoritesState {
  teams: number[];
  competitions: number[];
  addTeam: (id: number) => void;
  removeTeam: (id: number) => void;
  toggleTeam: (id: number) => void;
  addCompetition: (id: number) => void;
  removeCompetition: (id: number) => void;
  toggleCompetition: (id: number) => void;
  isTeamFav: (id: number) => boolean;
  isCompFav: (id: number) => boolean;
  load: () => Promise<void>;
}

const STORAGE_KEY = 'propulse_favorites';

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  teams: [],
  competitions: [],

  addTeam: (id) => {
    set((s) => ({ teams: [...s.teams, id] }));
    save(get());
  },
  removeTeam: (id) => {
    set((s) => ({ teams: s.teams.filter((t) => t !== id) }));
    save(get());
  },
  toggleTeam: (id) => {
    get().isTeamFav(id) ? get().removeTeam(id) : get().addTeam(id);
  },
  addCompetition: (id) => {
    set((s) => ({ competitions: [...s.competitions, id] }));
    save(get());
  },
  removeCompetition: (id) => {
    set((s) => ({ competitions: s.competitions.filter((c) => c !== id) }));
    save(get());
  },
  toggleCompetition: (id) => {
    get().isCompFav(id) ? get().removeCompetition(id) : get().addCompetition(id);
  },
  isTeamFav: (id) => get().teams.includes(id),
  isCompFav: (id) => get().competitions.includes(id),

  load: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) set(JSON.parse(raw));
    } catch {}
  },
}));

function save(state: FavoritesState) {
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ teams: state.teams, competitions: state.competitions })).catch(() => {});
}
