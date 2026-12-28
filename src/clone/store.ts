import { create } from "zustand";
import type { Project } from "../types";

export type StopId = "home" | "about" | "craft" | "record" | "work" | "contact";
export type CraftTab = "skills" | "aiml" | "agents";
export type RecordTab = "experience" | "education";
export type WorkTab = "featured" | "github";
export type Quality = "high" | "medium" | "low";

export type Travel = {
  from: number;
  to: number;
  start: number;
  duration: number;
};

type GoOptions = { tab?: string };

type CloneState = {
  phase: "preloader" | "world";
  activeStop: number;
  targetStop: number;
  progress: number;
  travel: Travel | null;
  stripeKey: number;
  hasScrolled: boolean;
  reducedMotion: boolean;
  quality: Quality;
  soundOn: boolean;
  menuOpen: boolean;
  creditsOpen: boolean;
  activeProject: Project | null;
  craftTab: CraftTab;
  recordTab: RecordTab;
  workTab: WorkTab;

  setReducedMotion: (value: boolean) => void;
  setQuality: (value: Quality) => void;
  startWorld: () => void;
  goToStop: (index: number, options?: GoOptions) => void;
  tickTravel: (now: number) => void;
  setSoundOn: (value: boolean) => void;
  setMenuOpen: (value: boolean) => void;
  setCreditsOpen: (value: boolean) => void;
  setCraftTab: (tab: CraftTab) => void;
  setRecordTab: (tab: RecordTab) => void;
  setWorkTab: (tab: WorkTab) => void;
  openProject: (project: Project | null) => void;
};

const LAST_STOP = 5;

function clampStop(index: number) {
  return Math.max(0, Math.min(LAST_STOP, index));
}

function tabForStop(index: number, tab: string | undefined, state: CloneState) {
  if (index === 2) {
    if (tab === "skills" || tab === "aiml" || tab === "agents") return { craftTab: tab as CraftTab };
    return {};
  }
  if (index === 3) {
    if (tab === "experience" || tab === "education") return { recordTab: tab as RecordTab };
    return {};
  }
  if (index === 4) {
    if (tab === "featured" || tab === "github") return { workTab: tab as WorkTab };
    return {};
  }
  return {};
}

export const useCloneStore = create<CloneState>((set, get) => ({
  phase: "preloader",
  activeStop: 0,
  targetStop: 0,
  progress: 0,
  travel: null,
  stripeKey: 0,
  hasScrolled: false,
  reducedMotion: false,
  quality: "high",
  soundOn: true,
  menuOpen: false,
  creditsOpen: false,
  activeProject: null,
  craftTab: "skills",
  recordTab: "experience",
  workTab: "featured",

  setReducedMotion: (value) => set({ reducedMotion: value }),
  setQuality: (value) => set({ quality: value }),

  startWorld: () =>
    set({
      phase: "world",
      activeStop: 0,
      targetStop: 0,
      progress: 0,
      travel: null,
      stripeKey: 0,
      hasScrolled: false
    }),

  goToStop: (rawIndex, options) => {
    const state = get();
    if (state.phase !== "world") return;
    const index = clampStop(rawIndex);
    const tabs = tabForStop(index, options?.tab, state);

    if (index === state.targetStop && !state.travel) {
      set({ ...tabs });
      return;
    }

    const from = state.travel ? state.progress : state.progress;
    if (state.reducedMotion || Math.abs(index - from) < 0.001) {
      set({
        ...tabs,
        activeStop: index,
        targetStop: index,
        progress: index,
        travel: null,
        hasScrolled: true,
        stripeKey: state.stripeKey + 1
      });
      return;
    }

    const distance = Math.abs(index - from);
    const duration = Math.min(3300, Math.max(1500, 1100 + distance * 480));
    set({
      ...tabs,
      targetStop: index,
      travel: { from, to: index, start: performance.now(), duration },
      hasScrolled: true
    });
  },

  tickTravel: (now) => {
    const state = get();
    const { travel } = state;
    if (!travel) return;
    const raw = Math.min(1, Math.max(0, (now - travel.start) / travel.duration));
    const eased = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
    const progress = travel.from + (travel.to - travel.from) * eased;
    if (raw >= 1) {
      set({
        progress: travel.to,
        activeStop: travel.to,
        targetStop: travel.to,
        travel: null,
        stripeKey: state.stripeKey + 1
      });
    } else {
      set({ progress });
    }
  },

  setSoundOn: (value) => set({ soundOn: value }),
  setMenuOpen: (value) => set({ menuOpen: value, creditsOpen: value ? false : get().creditsOpen }),
  setCreditsOpen: (value) => set({ creditsOpen: value, menuOpen: value ? false : get().menuOpen }),
  setCraftTab: (tab) => set({ craftTab: tab }),
  setRecordTab: (tab) => set({ recordTab: tab }),
  setWorkTab: (tab) => set({ workTab: tab }),
  openProject: (project) => set({ activeProject: project })
}));

export type SectionTarget = { stop: number; tab?: string };

/** Menu section id → world stop + inner tab. Covers all ten résumé sections. */
export const SECTION_TARGETS: Record<string, SectionTarget> = {
  top: { stop: 0 },
  home: { stop: 0 },
  about: { stop: 1 },
  skills: { stop: 2, tab: "skills" },
  "ai-ml": { stop: 2, tab: "aiml" },
  "ai-agents": { stop: 2, tab: "agents" },
  experience: { stop: 3, tab: "experience" },
  work: { stop: 4, tab: "featured" },
  github: { stop: 4, tab: "github" },
  education: { stop: 3, tab: "education" },
  contact: { stop: 5 }
};

export function goToSection(id: string) {
  const target = SECTION_TARGETS[id] ?? { stop: 0 };
  useCloneStore.getState().goToStop(target.stop, { tab: target.tab });
}
