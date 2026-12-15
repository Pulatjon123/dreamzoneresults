import { teachersOf } from '@/lib/utils';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import type { Lead, Student, Teacher, TimelineYear } from '@/types';
import { DEFAULT_BRAND, type Brand } from '@/config/brand';
import { supabase } from '@/lib/supabase';
import { submitLead } from '@/lib/leads';
import { uid } from '@/lib/slug';
import { SEED_STUDENTS, TEACHERS } from './students';
import { TIMELINE } from './timeline';
import * as remote from './remote';

/**
 * Site data store shared by the public pages and the admin panel.
 *
 * - "supabase" mode (VITE_SUPABASE_URL + VITE_SUPABASE_PUBLISHABLE_KEY set): data lives in Supabase,
 *   writes require a staff login and are enforced by row-level security in the database.
 * - "local" mode (no env vars): prototype fallback that keeps everything in this browser's localStorage.
 */

export type Mode = 'supabase' | 'local';
export interface SiteData {
  version: 1;
  students: Student[];
  teachers: Teacher[];
  timeline: TimelineYear[];
  brand: Brand;
  leads: Lead[];
}

const KEY = 'dz-site-data-v1';
const MODE: Mode = supabase ? 'supabase' : 'local';

export const defaultData = (): SiteData => ({ version: 1, students: SEED_STUDENTS, teachers: TEACHERS, timeline: TIMELINE, brand: DEFAULT_BRAND, leads: [] });

export function parseData(raw: string): SiteData {
  const d = JSON.parse(raw) as Partial<SiteData>;
  if (!d || typeof d !== 'object' || !Array.isArray(d.students)) throw new Error('Invalid file format: "students" not found');
  const base = defaultData();
  return {
    version: 1,
    students: d.students,
    teachers: Array.isArray(d.teachers) ? d.teachers : base.teachers,
    timeline: Array.isArray(d.timeline) ? d.timeline : base.timeline,
    brand: { ...base.brand, ...(d.brand ?? {}) },
    leads: Array.isArray(d.leads) ? d.leads : [],
  };
}

function loadLocal(): SiteData {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? parseData(raw) : defaultData();
  } catch {
    return defaultData();
  }
}

const empty = (): SiteData => ({ version: 1, students: [], teachers: [], timeline: [], brand: DEFAULT_BRAND, leads: [] });

interface Ctx {
  mode: Mode;
  data: SiteData;
  status: 'loading' | 'ready' | 'error';
  error: string | null;
  saveError: string | null;
  hiddenCount: number;
  reload: () => Promise<void>;
  // auth (supabase mode)
  user: User | null;
  isStaff: boolean;
  isOwner: boolean;
  authReady: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  // writes — all async, throw Error with an Uzbek message on failure
  saveStudent: (s: Student) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  patchStudent: (id: string, patch: Partial<Student>) => Promise<void>;
  saveTeacher: (t: Teacher, previousName?: string) => Promise<void>;
  deleteTeacher: (name: string) => Promise<void>;
  setTimeline: (t: TimelineYear[]) => Promise<void>;
  setBrand: (b: Brand) => Promise<void>;
  addLead: (l: Omit<Lead, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  patchLead: (id: string, patch: Partial<Lead>) => Promise<void>;
  deleteLead: (id: string) => Promise<void>;
  replaceAll: (d: SiteData) => Promise<void>;
  resetToDemo: () => Promise<void>;
  removeDemoStudents: () => Promise<void>;
}

const SiteDataCtx = createContext<Ctx | null>(null);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const sb = supabase;
  const [data, setData] = useState<SiteData>(() => (sb ? empty() : loadLocal()));
  const [status, setStatus] = useState<Ctx['status']>(sb ? 'loading' : 'ready');
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [hiddenCount, setHiddenCount] = useState(0);
  const [user, setUser] = useState<User | null>(null);
  const [staff, setStaff] = useState(false);
  const [owner, setOwner] = useState(false);
  const [authReady, setAuthReady] = useState(!sb);
  const fromOtherTab = useRef(false);

  /* ---------- Supabase mode: load + auth ---------- */
  const reload = useCallback(async () => {
    if (!sb) return;
    try {
      const role = (await sb.auth.getSession()).data.session ? await remote.getRole(sb) : null;
      const isStaffNow = role !== null;
      setStaff(isStaffNow);
      setOwner(role === 'owner');
      const snap = await remote.loadAll(sb, isStaffNow);
      setData({ version: 1, students: snap.students, teachers: snap.teachers, timeline: snap.timeline, brand: snap.brand, leads: snap.leads });
      setHiddenCount(snap.hiddenCount);
      setStatus('ready');
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
      setStatus('error');
    }
  }, [sb]);

  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthReady(true);
      reload();
    });
    const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') reload();
    });
    return () => sub.subscription.unsubscribe();
  }, [sb, reload]);

  /* ---------- Local mode: persistence + cross-tab sync ---------- */
  useEffect(() => {
    if (sb) return;
    if (fromOtherTab.current) {
      fromOtherTab.current = false;
      return;
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      setSaveError(null);
    } catch (e) {
      const quota = e instanceof DOMException && (e.name === 'QuotaExceededError' || e.code === 22);
      setSaveError(quota ? 'Browser storage is full — delete some images or upload smaller ones.' : 'Could not save the data.');
    }
  }, [data, sb]);

  useEffect(() => {
    if (sb) return;
    const on = (e: StorageEvent) => {
      if (e.key !== KEY || !e.newValue) return;
      try {
        fromOtherTab.current = true;
        setData(parseData(e.newValue));
      } catch {
        /* ignore malformed */
      }
    };
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, [sb]);

  const local = useCallback((fn: (d: SiteData) => SiteData) => setData((d) => fn(d)), []);

  const value = useMemo<Ctx>(() => {
    const requireStaff = () => {
      if (sb && !staff) throw new Error('Sign in as an admin to do this');
    };
    return {
      mode: MODE,
      data,
      status,
      error,
      saveError,
      hiddenCount: sb ? hiddenCount : data.students.filter((s) => !s.hasConsent).length,
      reload,
      user,
      isStaff: sb ? staff : true,
      isOwner: sb ? owner : false,
      authReady,
      signIn: async (email, password) => {
        if (!sb) return;
        const { error: e } = await sb.auth.signInWithPassword({ email: remote.loginToEmail(email), password });
        if (e) throw new Error(e.message === 'Invalid login credentials' ? 'Incorrect login or password' : e.message);
        if (!(await remote.getRole(sb))) {
          await sb.auth.signOut();
          throw new Error('This account does not have admin access');
        }
      },
      signOut: async () => {
        await sb?.auth.signOut();
      },

      saveStudent: async (s) => {
        requireStaff();
        const saved = sb ? await remote.upsertStudent(sb, s) : s;
        local((d) => {
          const exists = d.students.some((x) => x.id === saved.id);
          return { ...d, students: exists ? d.students.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...d.students] };
        });
      },
      deleteStudent: async (id) => {
        requireStaff();
        if (sb) await remote.deleteStudent(sb, id);
        local((d) => ({ ...d, students: d.students.filter((x) => x.id !== id) }));
      },
      patchStudent: async (id, patch) => {
        requireStaff();
        if (sb) await remote.patchStudent(sb, id, patch);
        local((d) => ({ ...d, students: d.students.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
      },
      saveTeacher: async (t, previousName) => {
        requireStaff();
        if (sb) await remote.saveTeacher(sb, t, previousName);
        local((d) => ({
          ...d,
          teachers: previousName ? d.teachers.map((x) => (x.name === previousName ? t : x)) : [...d.teachers, t],
          students: previousName && previousName !== t.name ? d.students.map((s) => (teachersOf(s.teacher).includes(previousName) ? { ...s, teacher: teachersOf(s.teacher).map((n) => (n === previousName ? t.name : n)).join(', ') } : s)) : d.students,
        }));
      },
      deleteTeacher: async (name) => {
        requireStaff();
        if (sb) await remote.deleteTeacher(sb, name);
        local((d) => ({ ...d, teachers: d.teachers.filter((x) => x.name !== name) }));
      },
      setTimeline: async (timeline) => {
        requireStaff();
        const sorted = [...timeline].sort((a, b) => a.year - b.year);
        if (sb) await remote.replaceTimeline(sb, sorted);
        local((d) => ({ ...d, timeline: sorted }));
      },
      setBrand: async (brand) => {
        requireStaff();
        if (sb) await remote.saveBrand(sb, brand);
        local((d) => ({ ...d, brand }));
      },
      addLead: async (l) => {
        if (sb) {
          await remote.insertLead(sb, l);
          if (staff) await reload();
          return;
        }
        await submitLead(l.kind, l); // simulated network in local mode
        local((d) => ({ ...d, leads: [{ ...l, id: uid('lead'), createdAt: new Date().toISOString(), status: 'new' }, ...d.leads] }));
      },
      patchLead: async (id, patch) => {
        requireStaff();
        if (sb) await remote.patchLead(sb, id, patch);
        local((d) => ({ ...d, leads: d.leads.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
      },
      deleteLead: async (id) => {
        requireStaff();
        if (sb) await remote.deleteLead(sb, id);
        local((d) => ({ ...d, leads: d.leads.filter((x) => x.id !== id) }));
      },
      replaceAll: async (next) => {
        requireStaff();
        if (sb) {
          await remote.replaceContent(sb, next);
          await reload();
          return;
        }
        setData(next);
      },
      resetToDemo: async () => {
        requireStaff();
        const d = defaultData();
        if (sb) {
          await remote.replaceContent(sb, d);
          await reload();
          return;
        }
        setData(d);
      },
      removeDemoStudents: async () => {
        requireStaff();
        const keep = [...new Set(data.students.filter((s) => !s.isDemo).flatMap((s) => teachersOf(s.teacher)))];
        if (sb) await remote.deleteDemoStudents(sb, keep);
        local((d) => {
          const students = d.students.filter((s) => !s.isDemo);
          const used = new Set(students.flatMap((s) => teachersOf(s.teacher)));
          return { ...d, students, teachers: d.teachers.filter((t) => !t.isDemo || used.has(t.name)) };
        });
      },
    };
  }, [sb, data, status, error, saveError, hiddenCount, reload, user, staff, owner, authReady, local]);

  return <SiteDataCtx.Provider value={value}>{children}</SiteDataCtx.Provider>;
}

export function useSiteData() {
  const ctx = useContext(SiteDataCtx);
  if (!ctx) throw new Error('useSiteData must be used inside <SiteDataProvider>');
  return ctx;
}

export const useBrand = () => useSiteData().data.brand;
