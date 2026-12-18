import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

export type LastVisited = {
  moduleId: string;
  lessonId?: string;
  view: 'LESSON' | 'CHALLENGE';
};

export type ProgressState = {
  completedLessons: string[];
  completedModules: string[];
  lastVisited?: LastVisited;
};

type ProgressContextType = {
  progress: ProgressState;
  markLessonComplete: (lessonId: string) => void;
  markModuleComplete: (moduleId: string) => void;
  completeModule: (moduleId: string, lessonIds: string[]) => void;
  setLastVisited: (visited: LastVisited) => void;
  resetProgress: () => void;
};

const STORAGE_KEY = 'gitLearnProgress_v2';

const EMPTY_PROGRESS: ProgressState = {
  completedLessons: [],
  completedModules: [],
};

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

    return { completedLessons, completedModules, lastVisited };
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

  const markLessonComplete = (lessonId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedLessons: prev.completedLessons.includes(lessonId)
        ? prev.completedLessons
        : [...prev.completedLessons, lessonId],
    }));
  };

  const markModuleComplete = (moduleId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedModules: prev.completedModules.includes(moduleId)
        ? prev.completedModules
        : [...prev.completedModules, moduleId],
    }));
  };

  const completeModule = (moduleId: string, lessonIds: string[]) => {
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
  };

  const setLastVisited = (visited: LastVisited) => {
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
  };

  const resetProgress = () => {
    setProgress(EMPTY_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <ProgressContext.Provider
      value={{
        progress,
        markLessonComplete,
        markModuleComplete,
        completeModule,
        setLastVisited,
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
