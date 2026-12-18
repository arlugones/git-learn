import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { SimulatedRepoState } from '../data/types';

export type LastVisited = {
  moduleId: string;
  lessonId?: string;
  view: 'LESSON' | 'CHALLENGE';
};

export type SavedTerminalLine = {
  id: number;
  type: 'input' | 'output' | 'success' | 'error' | 'hint' | 'info' | 'system';
  prompt?: string;
  content: string;
};

export type SavedChallengeProgress = {
  stepIndex: number;
  isSuccess: boolean;
  repoState: SimulatedRepoState;
  history: SavedTerminalLine[];
  commandHistory: string[];
};

export type ProgressState = {
  completedLessons: string[];
  completedModules: string[];
  lastVisited?: LastVisited;
  challengeProgress: Record<string, SavedChallengeProgress>;
};

type ProgressContextType = {
  progress: ProgressState;
  markLessonComplete: (lessonId: string) => void;
  markModuleComplete: (moduleId: string) => void;
  completeModule: (moduleId: string, lessonIds: string[]) => void;
  setLastVisited: (visited: LastVisited) => void;
  saveChallengeProgress: (
    challengeId: string,
    state: SavedChallengeProgress
  ) => void;
  resetProgress: () => void;
};

const STORAGE_KEY = 'gitLearnProgress_v2';

const EMPTY_PROGRESS: ProgressState = {
  completedLessons: [],
  completedModules: [],
  challengeProgress: {},
};

const VALID_LINE_TYPES = new Set<SavedTerminalLine['type']>([
  'input',
  'output',
  'success',
  'error',
  'hint',
  'info',
  'system',
]);

function isValidSavedChallenge(value: unknown): value is SavedChallengeProgress {
  if (!value || typeof value !== 'object') return false;
  const rec = value as Record<string, unknown>;
  if (typeof rec.stepIndex !== 'number' || typeof rec.isSuccess !== 'boolean') {
    return false;
  }
  if (!Array.isArray(rec.history) || !Array.isArray(rec.commandHistory)) {
    return false;
  }
  if (!rec.repoState || typeof rec.repoState !== 'object') {
    return false;
  }
  const repo = rec.repoState as Record<string, unknown>;
  if (!repo.graph || typeof repo.graph !== 'object') {
    return false;
  }
  const graph = repo.graph as Record<string, unknown>;
  if (!Array.isArray(graph.nodes) || !Array.isArray(graph.refs)) {
    return false;
  }
  return true;
}

function loadInitialProgress(): ProgressState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return EMPTY_PROGRESS;
    const parsed: unknown = JSON.parse(saved);
    if (!parsed || typeof parsed !== 'object') return EMPTY_PROGRESS;

    const record = parsed as Record<string, unknown>;
    const completedLessons = Array.isArray(record.completedLessons)
      ? record.completedLessons.filter((item): item is string => typeof item === 'string')
      : [];
    const completedModules = Array.isArray(record.completedModules)
      ? record.completedModules.filter((item): item is string => typeof item === 'string')
      : [];

    let lastVisited: LastVisited | undefined;
    if (record.lastVisited && typeof record.lastVisited === 'object') {
      const lv = record.lastVisited as Record<string, unknown>;
      if (
        typeof lv.moduleId === 'string' &&
        (lv.view === 'LESSON' || lv.view === 'CHALLENGE')
      ) {
        lastVisited = {
          moduleId: lv.moduleId,
          view: lv.view,
          lessonId: typeof lv.lessonId === 'string' ? lv.lessonId : undefined,
        };
      }
    }

    const challengeProgress: Record<string, SavedChallengeProgress> = {};
    if (record.challengeProgress && typeof record.challengeProgress === 'object') {
      for (const [key, val] of Object.entries(
        record.challengeProgress as Record<string, unknown>
      )) {
        if (isValidSavedChallenge(val)) {
          const validHistory = val.history.filter(
            (line): line is SavedTerminalLine =>
              Boolean(line) &&
              typeof line === 'object' &&
              typeof line.id === 'number' &&
              typeof line.content === 'string' &&
              VALID_LINE_TYPES.has(line.type)
          );
          const validCommands = val.commandHistory.filter(
            (c): c is string => typeof c === 'string'
          );
          challengeProgress[key] = {
            stepIndex: val.stepIndex,
            isSuccess: val.isSuccess,
            repoState: val.repoState,
            history: validHistory,
            commandHistory: validCommands,
          };
        }
      }
    }

    return {
      completedLessons,
      completedModules,
      lastVisited,
      challengeProgress,
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export const ProgressProvider = ({ children }: { children: ReactNode }) => {
  const [progress, setProgress] = useState<ProgressState>(loadInitialProgress);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [progress]);

  const markLessonComplete = useCallback((lessonId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedLessons: prev.completedLessons.includes(lessonId)
        ? prev.completedLessons
        : [...prev.completedLessons, lessonId],
    }));
  }, []);

  const markModuleComplete = useCallback((moduleId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedModules: prev.completedModules.includes(moduleId)
        ? prev.completedModules
        : [...prev.completedModules, moduleId],
    }));
  }, []);

  const completeModule = useCallback((moduleId: string, lessonIds: string[]) => {
    setProgress((prev) => {
      const nextModules = prev.completedModules.includes(moduleId)
        ? prev.completedModules
        : [...prev.completedModules, moduleId];
      const existing = new Set(prev.completedLessons);
      const nextLessons = [...prev.completedLessons];
      for (const id of lessonIds) {
        if (!existing.has(id)) {
          existing.add(id);
          nextLessons.push(id);
        }
      }
      return {
        ...prev,
        completedModules: nextModules,
        completedLessons: nextLessons,
      };
    });
  }, []);

  const setLastVisited = useCallback((visited: LastVisited) => {
    setProgress((prev) => {
      if (
        prev.lastVisited?.moduleId === visited.moduleId &&
        prev.lastVisited?.lessonId === visited.lessonId &&
        prev.lastVisited?.view === visited.view
      ) {
        return prev;
      }
      return {
        ...prev,
        lastVisited: visited,
      };
    });
  }, []);

  const saveChallengeProgress = useCallback(
    (challengeId: string, state: SavedChallengeProgress) => {
      setProgress((prev) => ({
        ...prev,
        challengeProgress: {
          ...prev.challengeProgress,
          [challengeId]: state,
        },
      }));
    },
    []
  );

  const resetProgress = useCallback(() => {
    setProgress(EMPTY_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        markLessonComplete,
        markModuleComplete,
        completeModule,
        setLastVisited,
        saveChallengeProgress,
        resetProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used within a ProgressProvider');
  return context;
};
