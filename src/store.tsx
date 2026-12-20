import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SEED_AGENTS, SEED_LEADS, SEED_PROPERTIES, type Agent, type Lead, type LeadStatus, type Property } from './lib';

export type View =
  | { name: 'home' }
  | { name: 'detail'; propertyId: string }
  | { name: 'favorites' }
  | { name: 'calculator'; propertyId?: string }
  | { name: 'agency'; tab: 'dashboard' | 'leads' | 'add' };

interface PersistedState {
  properties: Property[];
  leads: Lead[];
  favorites: string[];
}

const STORAGE_KEY = 'nestlyn-state-v1';

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (Array.isArray(parsed.properties) && Array.isArray(parsed.leads) && Array.isArray(parsed.favorites)) {
        return parsed;
      }
    }
  } catch {
    /* fall through to seed */
  }
  return { properties: SEED_PROPERTIES, leads: SEED_LEADS, favorites: [] };
}

export interface Toast {
  id: number;
  title: string;
  body?: string;
}

interface Store {
  view: View;
  navigate: (v: View) => void;
  properties: Property[];
  leads: Lead[];
  favorites: string[];
  agents: Agent[];
  agentById: (id: string) => Agent;
  toggleFavorite: (id: string) => void;
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'status'>) => Lead;
  setLeadStatus: (id: string, status: LeadStatus) => void;
  deleteLead: (id: string) => void;
  addProperty: (p: Omit<Property, 'id' | 'views' | 'listedDaysAgo'>) => Property;
  toggleSold: (id: string) => void;
  recordView: (id: string) => void;
  resetData: () => void;
  toasts: Toast[];
  toast: (title: string, body?: string) => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<View>({ name: 'home' });
  const [state, setState] = useState<PersistedState>(loadState);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable — demo still works in-memory */
    }
  }, [state]);

  const toast = useCallback((title: string, body?: string) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, title, body }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const navigate = useCallback((v: View) => {
    setView(v);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const store = useMemo<Store>(() => ({
    view,
    navigate,
    properties: state.properties,
    leads: state.leads,
    favorites: state.favorites,
    agents: SEED_AGENTS,
    agentById: (id) => SEED_AGENTS.find((a) => a.id === id) ?? SEED_AGENTS[0],
    toggleFavorite: (id) => {
      const isFav = state.favorites.includes(id);
      setState((s) => ({
        ...s,
        favorites: isFav ? s.favorites.filter((f) => f !== id) : [...s.favorites, id],
      }));
      const prop = state.properties.find((p) => p.id === id);
      toast(isFav ? 'Removed from favorites' : 'Saved to favorites', prop?.title);
    },
    addLead: (lead) => {
      const created: Lead = {
        ...lead,
        id: `lead-${Date.now()}`,
        status: 'New',
        createdAt: new Date().toISOString(),
      };
      setState((s) => ({ ...s, leads: [created, ...s.leads] }));
      return created;
    },
    setLeadStatus: (id, status) => {
      setState((s) => ({ ...s, leads: s.leads.map((l) => (l.id === id ? { ...l, status } : l)) }));
      toast('Lead updated', `Status set to ${status}.`);
    },
    deleteLead: (id) => {
      setState((s) => ({ ...s, leads: s.leads.filter((l) => l.id !== id) }));
      toast('Lead deleted');
    },
    addProperty: (p) => {
      const created: Property = { ...p, id: `prop-${Date.now()}`, views: 0, listedDaysAgo: 0, isNew: true };
      setState((s) => ({ ...s, properties: [created, ...s.properties] }));
      return created;
    },
    toggleSold: (id) => {
      setState((s) => ({
        ...s,
        properties: s.properties.map((p) => (p.id === id ? { ...p, sold: !p.sold } : p)),
      }));
    },
    recordView: (id) => {
      setState((s) => ({
        ...s,
        properties: s.properties.map((p) => (p.id === id ? { ...p, views: p.views + 1 } : p)),
      }));
    },
    resetData: () => {
      setState({ properties: SEED_PROPERTIES, leads: SEED_LEADS, favorites: [] });
      toast('Sample data restored', 'Listings, leads and favorites are back to the demo set.');
    },
    toasts,
    toast,
  }), [view, navigate, state, toasts, toast]);

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
