import React, { useState } from 'react';
import { courseData } from '../data/courseData';
import { useProgress } from '../context/ProgressContext';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Play,
  TerminalSquare,
} from 'lucide-react';

interface Props {
  onSelectLesson: (moduleId: string, lessonId: string) => void;
  onSelectChallenge: (moduleId: string) => void;
}

export const ModuleList: React.FC<Props> = ({
  onSelectLesson,
  onSelectChallenge,
}) => {
  const { progress } = useProgress();
  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const mod of courseData) {
      if (progress.completedModules.includes(mod.id)) {
        initial[mod.id] = true;
      }
    }
    return initial;
  });

  const firstPendingModuleId =
    courseData.find((m) => !progress.completedModules.includes(m.id))?.id ??
    null;

  const toggleModule = (moduleId: string) => {
    setCollapsedMap((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  return (
    <div className="git-rail">
      {courseData.map((mod) => {
        const isModuleComplete = progress.completedModules.includes(mod.id);
        const isActiveModule = mod.id === firstPendingModuleId;
        const completedCount = mod.lessons.filter((l) =>
          progress.completedLessons.includes(l.id)
        ).length;
        const totalLessons = mod.lessons.length;
        const isCollapsed = Boolean(collapsedMap[mod.id]);

        return (
          <section key={mod.id} className="rail-module">
            <span
              className={`rail-node ${isModuleComplete ? 'complete' : isActiveModule ? 'active' : ''}`}
              aria-hidden="true"
            >
              {isModuleComplete && <Check size={14} strokeWidth={2.75} />}
            </span>

            <div className="rail-card">
              <div className="rail-header">
                <button
                  type="button"
                  className="rail-header-trigger"
                  onClick={() => toggleModule(mod.id)}
                  aria-expanded={!isCollapsed}
                >
                  <div className="rail-header-copy">
                    <h2>{mod.title}</h2>
                    <p className="rail-description">{mod.description}</p>
                    <p className="rail-meta tabular-nums">
                      {completedCount} de {totalLessons} lecciones
                      {isModuleComplete ? ' · Completado' : ''}
                    </p>
                  </div>
                  <span className="rail-chevron" aria-hidden="true">
                    {isCollapsed ? (
                      <ChevronDown size={20} />
                    ) : (
                      <ChevronUp size={20} />
                    )}
                  </span>
                </button>
              </div>

              {!isCollapsed && (
                <div className="rail-lessons">
                  {mod.lessons.map((lesson, idx) => {
                    const isLessonComplete = progress.completedLessons.includes(
                      lesson.id
                    );
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        className={`rail-lesson-row ${isLessonComplete ? 'completed' : ''}`}
                        onClick={() => onSelectLesson(mod.id, lesson.id)}
                      >
                        <span
                          className={`rail-lesson-index tabular-nums ${isLessonComplete ? 'done' : ''}`}
                        >
                          {isLessonComplete ? (
                            <Check size={16} strokeWidth={2.5} />
                          ) : (
                            idx + 1
                          )}
                        </span>
                        <span className="rail-lesson-title">{lesson.title}</span>
                        <Play size={15} className="rail-row-icon" />
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    className={`rail-lesson-row rail-challenge-row ${isModuleComplete ? 'completed' : ''}`}
                    onClick={() => onSelectChallenge(mod.id)}
                  >
                    <span
                      className={`rail-lesson-index ${isModuleComplete ? 'done' : 'challenge'}`}
                    >
                      {isModuleComplete ? (
                        <Check size={16} strokeWidth={2.5} />
                      ) : (
                        <TerminalSquare size={17} />
                      )}
                    </span>
                    <span className="rail-lesson-title rail-challenge-title">
                      Saltar al reto práctico de terminal
                    </span>
                    <Play size={15} className="rail-row-icon" />
                  </button>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
};
