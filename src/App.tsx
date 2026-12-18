import { useState, useEffect, useCallback } from 'react';
import { courseData } from './data/courseData';
import { ModuleList } from './components/ModuleList';
import { LessonView } from './components/LessonView';
import { TerminalChallengeView } from './components/TerminalChallengeView';
import { CheatsheetView } from './components/CheatsheetView';
import { useProgress } from './context/ProgressContext';
import { computeGamification } from './utils/gamification';
import { GitBranch, ArrowRight, RotateCcw } from 'lucide-react';

type RouteState =
  | { view: 'HOME'; moduleId: null; lessonId: null }
  | { view: 'CHEATSHEET'; moduleId: null; lessonId: null }
  | { view: 'LESSON'; moduleId: string; lessonId: string }
  | { view: 'CHALLENGE'; moduleId: string; lessonId: null };

function parseHashRoute(hash: string): RouteState {
  const cleaned = hash.replace(/^#\/?/, '');
  if (!cleaned) {
    return { view: 'HOME', moduleId: null, lessonId: null };
  }

  const parts = cleaned.split('/').filter(Boolean);
  if (parts[0] === 'cheatsheet') {
    return { view: 'CHEATSHEET', moduleId: null, lessonId: null };
  }

  if (parts[0] === 'module' && parts[1]) {
    const mod = courseData.find((m) => m.id === parts[1]);
    if (!mod) return { view: 'HOME', moduleId: null, lessonId: null };

    if (parts[2] === 'challenge') {
      return { view: 'CHALLENGE', moduleId: mod.id, lessonId: null };
    }
    if (parts[2] === 'lesson' && parts[3]) {
      const lesson = mod.lessons.find((l) => l.id === parts[3]);
      if (lesson) {
        return { view: 'LESSON', moduleId: mod.id, lessonId: lesson.id };
      }
    }
  }

  return { view: 'HOME', moduleId: null, lessonId: null };
}

function buildHash(route: RouteState): string {
  if (route.view === 'CHEATSHEET') {
    return '#/cheatsheet';
  }
  if (route.view === 'LESSON') {
    return `#/module/${route.moduleId}/lesson/${route.lessonId}`;
  }
  if (route.view === 'CHALLENGE') {
    return `#/module/${route.moduleId}/challenge`;
  }
  return '#/';
}

function AppContent() {
  const [route, setRoute] = useState<RouteState>(() =>
    parseHashRoute(window.location.hash)
  );
  const [confirmReset, setConfirmReset] = useState(false);

  const {
    progress,
    completeModule,
    setLastVisited,
    resetProgress,
  } = useProgress();

  const navigate = useCallback((nextRoute: RouteState) => {
    const targetHash = buildHash(nextRoute);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(nextRoute);
    setConfirmReset(false);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [route.view, route.moduleId, route.lessonId]);

  useEffect(() => {
    if (route.view === 'LESSON') {
      setLastVisited({
        moduleId: route.moduleId,
        lessonId: route.lessonId,
        view: 'LESSON',
      });
    } else if (route.view === 'CHALLENGE') {
      setLastVisited({
        moduleId: route.moduleId,
        view: 'CHALLENGE',
      });
    }
  }, [route, setLastVisited]);

  const handleSelectLesson = (moduleId: string, lessonId: string) => {
    navigate({ view: 'LESSON', moduleId, lessonId });
  };

  const handleSelectChallenge = (moduleId: string) => {
    navigate({ view: 'CHALLENGE', moduleId, lessonId: null });
  };

  const handleChallengeComplete = (moduleId: string) => {
    const mod = courseData.find((m) => m.id === moduleId);
    if (mod) {
      completeModule(
        moduleId,
        mod.lessons.map((l) => l.id)
      );
    }
  };

  const handleContinue = () => {
    const lv = progress.lastVisited;
    if (lv) {
      const mod = courseData.find((m) => m.id === lv.moduleId);
      if (mod) {
        if (lv.view === 'CHALLENGE') {
          handleSelectChallenge(mod.id);
          return;
        }
        if (lv.lessonId && mod.lessons.some((l) => l.id === lv.lessonId)) {
          handleSelectLesson(mod.id, lv.lessonId);
          return;
        }
      }
    }

    for (const mod of courseData) {
      const nextLesson = mod.lessons.find(
        (l) => !progress.completedLessons.includes(l.id)
      );
      if (nextLesson) {
        handleSelectLesson(mod.id, nextLesson.id);
        return;
      }
      if (!progress.completedModules.includes(mod.id)) {
        handleSelectChallenge(mod.id);
        return;
      }
    }

    const first = courseData[0];
    if (first && first.lessons[0]) {
      handleSelectLesson(first.id, first.lessons[0].id);
    }
  };

  const totalLessons = courseData.reduce(
    (sum, mod) => sum + mod.lessons.length,
    0
  );
  const completedLessonsCount = courseData.reduce(
    (sum, mod) =>
      sum +
      mod.lessons.filter((l) => progress.completedLessons.includes(l.id))
        .length,
    0
  );
  const completedModulesCount = courseData.filter((mod) =>
    progress.completedModules.includes(mod.id)
  ).length;
  const totalCheatsheetCommands = courseData.reduce(
    (sum, mod) => sum + mod.cheatsheet.length,
    0
  );
  const unlockedCheatsheetCommands = courseData.reduce(
    (sum, mod) =>
      progress.completedModules.includes(mod.id)
        ? sum + mod.cheatsheet.length
        : sum,
    0
  );

  const lessonsPct =
    totalLessons > 0
      ? Math.round((completedLessonsCount / totalLessons) * 100)
      : 0;
  const hasAnyProgress =
    completedLessonsCount > 0 || completedModulesCount > 0;
  const gamification = computeGamification(
    completedLessonsCount,
    totalLessons,
    completedModulesCount,
    courseData.length
  );

  const renderContent = () => {
    if (route.view === 'HOME') {
      return (
        <div className="workspace-home">
          <main className="home-main">
            <div className="home-heading">
              <h1>Aprende Git desde la terminal</h1>
              <p className="home-subtitle">
                Ocho módulos técnicos con retos interactivos y grafo de commits
                en tiempo real.
              </p>
            </div>

            <ModuleList
              onSelectLesson={handleSelectLesson}
              onSelectChallenge={handleSelectChallenge}
            />
          </main>

          <aside className="home-sidebar" aria-label="Resumen de progreso">
            <div className="sidebar-panel">
              <h2>Tu progreso</h2>

              <div className="sidebar-rank-row">
                <span className="sidebar-rank-title">
                  Nivel {gamification.rank.level}: {gamification.rank.title}
                </span>
                <span className="sidebar-xp tabular-nums">
                  {gamification.xp} / {gamification.maxXp} XP
                </span>
              </div>

              <div className="progress-bar-track progress-bar-lg">
                <div
                  className={`progress-bar-fill ${lessonsPct === 100 ? 'complete' : ''}`}
                  style={{ width: `${lessonsPct}%` }}
                />
              </div>

              <div className="sidebar-metrics tabular-nums">
                <div className="sidebar-metric-item">
                  <span className="sidebar-metric-label">Módulos</span>
                  <span className="sidebar-metric-value">
                    {completedModulesCount} / {courseData.length}
                  </span>
                </div>
                <div className="sidebar-metric-item">
                  <span className="sidebar-metric-label">Lecciones</span>
                  <span className="sidebar-metric-value">
                    {completedLessonsCount} / {totalLessons} ({lessonsPct}%)
                  </span>
                </div>
              </div>

              <p className="sidebar-tagline">
                {gamification.rank.tagline}
                {gamification.rank.modulesToNext !== null &&
                  ` Te ${gamification.rank.modulesToNext === 1 ? 'falta 1 módulo' : `faltan ${gamification.rank.modulesToNext} módulos`} para subir de rango.`}
              </p>

              <button
                type="button"
                className="btn btn-primary btn-full"
                onClick={handleContinue}
              >
                <span>
                  {hasAnyProgress ? 'Continuar aprendiendo' : 'Empezar curso'}
                </span>
                <ArrowRight size={17} />
              </button>

              <div className="sidebar-secondary-links">
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() =>
                    navigate({
                      view: 'CHEATSHEET',
                      moduleId: null,
                      lessonId: null,
                    })
                  }
                >
                  <span>
                    Arsenal Git ({unlockedCheatsheetCommands}/
                    {totalCheatsheetCommands} comandos)
                  </span>
                </button>

                {hasAnyProgress && !confirmReset && (
                  <button
                    type="button"
                    className="text-link-btn text-link-muted"
                    onClick={() => setConfirmReset(true)}
                  >
                    <RotateCcw size={14} />
                    <span>Reiniciar progreso</span>
                  </button>
                )}

                {hasAnyProgress && confirmReset && (
                  <div className="reset-confirm-inline">
                    <span>¿Borrar todo tu progreso?</span>
                    <div className="reset-confirm-actions">
                      <button
                        type="button"
                        className="btn btn-danger-sm"
                        onClick={() => {
                          resetProgress();
                          setConfirmReset(false);
                        }}
                      >
                        Sí, reiniciar
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => setConfirmReset(false)}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      );
    }

    if (route.view === 'CHEATSHEET') {
      return (
        <main className="workspace-wide">
          <CheatsheetView
            onBack={() =>
              navigate({ view: 'HOME', moduleId: null, lessonId: null })
            }
            onGoToModule={handleSelectChallenge}
          />
        </main>
      );
    }

    if (route.view === 'LESSON') {
      const mod = courseData.find((m) => m.id === route.moduleId);
      const lessonIdx =
        mod?.lessons.findIndex((l) => l.id === route.lessonId) ?? -1;
      const lesson = lessonIdx >= 0 && mod ? mod.lessons[lessonIdx] : undefined;

      if (mod && lesson) {
        return (
          <main className="workspace-wide">
            <LessonView
              moduleTitle={mod.title}
              moduleLessons={mod.lessons}
              lesson={lesson}
              lessonIndex={lessonIdx}
              isLastLesson={lessonIdx === mod.lessons.length - 1}
              onPrev={() => {
                if (lessonIdx > 0) {
                  handleSelectLesson(mod.id, mod.lessons[lessonIdx - 1].id);
                }
              }}
              onNext={() => {
                if (lessonIdx < mod.lessons.length - 1) {
                  handleSelectLesson(mod.id, mod.lessons[lessonIdx + 1].id);
                } else {
                  handleSelectChallenge(mod.id);
                }
              }}
              onSelectLesson={(lessonId) =>
                handleSelectLesson(mod.id, lessonId)
              }
              onSkipToChallenge={() => handleSelectChallenge(mod.id)}
              onBack={() =>
                navigate({ view: 'HOME', moduleId: null, lessonId: null })
              }
            />
          </main>
        );
      }
    }

    if (route.view === 'CHALLENGE') {
      const modIdx = courseData.findIndex((m) => m.id === route.moduleId);
      const mod = modIdx >= 0 ? courseData[modIdx] : undefined;
      const nextMod =
        modIdx >= 0 && modIdx < courseData.length - 1
          ? courseData[modIdx + 1]
          : undefined;

      if (mod) {
        return (
          <main className="workspace-wide">
            <TerminalChallengeView
              key={mod.challenge.id}
              moduleTitle={mod.title}
              challenge={mod.challenge}
              isModuleCompleted={progress.completedModules.includes(mod.id)}
              hasNextModule={Boolean(nextMod)}
              onComplete={() => handleChallengeComplete(mod.id)}
              onNextModule={
                nextMod
                  ? () => {
                      const firstLesson = nextMod.lessons[0];
                      if (firstLesson) {
                        handleSelectLesson(nextMod.id, firstLesson.id);
                      } else {
                        handleSelectChallenge(nextMod.id);
                      }
                    }
                  : undefined
              }
              onBack={() =>
                navigate({ view: 'HOME', moduleId: null, lessonId: null })
              }
            />
          </main>
        );
      }
    }

    return (
      <main className="workspace-wide">
        <p>Vista no encontrada.</p>
      </main>
    );
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand-wordmark"
            onClick={() =>
              navigate({ view: 'HOME', moduleId: null, lessonId: null })
            }
          >
            <GitBranch size={22} className="brand-icon" />
            <span>Git Learn</span>
          </button>

          <nav className="topbar-nav" aria-label="Navegación principal">
            <button
              type="button"
              className={`topbar-link ${route.view === 'HOME' || route.view === 'LESSON' || route.view === 'CHALLENGE' ? 'active' : ''}`}
              onClick={() =>
                navigate({ view: 'HOME', moduleId: null, lessonId: null })
              }
            >
              Ruta de aprendizaje
            </button>
            <button
              type="button"
              className={`topbar-link ${route.view === 'CHEATSHEET' ? 'active' : ''}`}
              onClick={() =>
                navigate({
                  view: 'CHEATSHEET',
                  moduleId: null,
                  lessonId: null,
                })
              }
            >
              Arsenal Git
            </button>
          </nav>

          <div className="topbar-meta tabular-nums">
            <span>
              {completedModulesCount}/{courseData.length} módulos
            </span>
            <span className="topbar-meta-sep" aria-hidden="true">
              ·
            </span>
            <span>{gamification.xp} XP</span>
          </div>
        </div>
      </header>

      {renderContent()}
    </div>
  );
}

export default AppContent;
