import React, { useState } from 'react';
import type { Lesson } from '../data/courseData';
import { useProgress } from '../context/ProgressContext';
import {
  Terminal,
  Check,
  Copy,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Props {
  moduleTitle: string;
  moduleLessons: Lesson[];
  lesson: Lesson;
  lessonIndex: number;
  isLastLesson: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSelectLesson: (lessonId: string) => void;
  onSkipToChallenge: () => void;
  onBack: () => void;
}

function extractText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join('');
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return '';
}

const CodeBlock: React.FC<React.HTMLAttributes<HTMLPreElement>> = ({
  children,
}) => {
  const [copied, setCopied] = useState(false);

  let lang = 'bash';
  if (React.isValidElement<{ className?: string }>(children)) {
    const className = children.props.className ?? '';
    const match = /language-([\w-]+)/.exec(className);
    if (match?.[1]) {
      lang = match[1];
    }
  }

  const rawCode = extractText(children).replace(/\n$/, '');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="code-block-wrapper">
      <div className="code-block-header">
        <span className="code-block-lang">{lang}</span>
        <button
          type="button"
          className="code-copy-btn"
          onClick={handleCopy}
          title="Copiar bloque de código"
        >
          {copied ? (
            <>
              <Check size={13} /> Copiado
            </>
          ) : (
            <>
              <Copy size={13} /> Copiar
            </>
          )}
        </button>
      </div>
      <pre>{children}</pre>
    </div>
  );
};

export const LessonView: React.FC<Props> = ({
  moduleTitle,
  moduleLessons,
  lesson,
  lessonIndex,
  isLastLesson,
  onPrev,
  onNext,
  onSelectLesson,
  onSkipToChallenge,
  onBack,
}) => {
  const { progress, markLessonComplete } = useProgress();
  const isCompleted = progress.completedLessons.includes(lesson.id);

  const completedInModule = moduleLessons.filter((l) =>
    progress.completedLessons.includes(l.id)
  ).length;
  const modulePct =
    moduleLessons.length > 0
      ? Math.round((completedInModule / moduleLessons.length) * 100)
      : 0;

  const handleNext = () => {
    markLessonComplete(lesson.id);
    onNext();
  };

  return (
    <div className="lesson-layout">
      <aside className="lesson-sidebar" aria-label="Navegación del módulo">
        <button type="button" className="text-link-btn" onClick={onBack}>
          <ArrowLeft size={15} />
          <span>Ruta de aprendizaje</span>
        </button>

        <div className="lesson-sidebar-module">
          <h2 className="lesson-sidebar-title">{moduleTitle}</h2>
          <div className="progress-bar-track">
            <div
              className={`progress-bar-fill ${modulePct === 100 ? 'complete' : ''}`}
              style={{ width: `${modulePct}%` }}
            />
          </div>
          <p className="lesson-sidebar-meta tabular-nums">
            {completedInModule} de {moduleLessons.length} lecciones completadas
          </p>
        </div>

        <nav className="lesson-sidebar-list" aria-label="Lecciones del módulo">
          {moduleLessons.map((item, idx) => {
            const itemDone = progress.completedLessons.includes(item.id);
            const isCurrent = item.id === lesson.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`lesson-nav-item ${isCurrent ? 'active' : ''} ${itemDone ? 'done' : ''}`}
                onClick={() => onSelectLesson(item.id)}
              >
                <span className="lesson-nav-num tabular-nums">
                  {itemDone ? <Check size={14} strokeWidth={2.5} /> : idx + 1}
                </span>
                <span className="lesson-nav-label">{item.title}</span>
              </button>
            );
          })}

          <button
            type="button"
            className="lesson-nav-item lesson-nav-challenge"
            onClick={onSkipToChallenge}
          >
            <span className="lesson-nav-num">
              <Terminal size={14} />
            </span>
            <span className="lesson-nav-label">Reto práctico</span>
          </button>
        </nav>
      </aside>

      <div className="lesson-mobile-nav">
        <button type="button" className="text-link-btn" onClick={onBack}>
          <ArrowLeft size={15} />
          <span>Ruta</span>
        </button>
        <select
          className="lesson-mobile-select"
          value={lesson.id}
          onChange={(e) => {
            if (e.target.value === '__challenge__') {
              onSkipToChallenge();
            } else {
              onSelectLesson(e.target.value);
            }
          }}
          aria-label="Seleccionar lección del módulo"
        >
          {moduleLessons.map((item, idx) => (
            <option key={item.id} value={item.id}>
              {idx + 1}. {item.title}
            </option>
          ))}
          <option value="__challenge__">Ir al reto práctico</option>
        </select>
      </div>

      <article className="lesson-sheet">
        <nav className="breadcrumbs" aria-label="Ruta de navegación">
          <button type="button" className="breadcrumb-link" onClick={onBack}>
            Ruta
          </button>
          <ChevronRight size={14} className="breadcrumb-sep" />
          <span className="breadcrumb-current">{moduleTitle}</span>
          <ChevronRight size={14} className="breadcrumb-sep" />
          <span className="breadcrumb-current tabular-nums">
            Lección {lessonIndex + 1} de {moduleLessons.length}
          </span>
        </nav>

        <header className="lesson-header-row">
          <h1 className="lesson-title">{lesson.title}</h1>
          {isCompleted && (
            <span className="lesson-completed-note">
              <Check size={16} strokeWidth={2.5} />
              <span>Completada</span>
            </span>
          )}
        </header>

        <div className="lesson-content">
          <ReactMarkdown components={{ pre: CodeBlock }}>
            {lesson.content}
          </ReactMarkdown>
        </div>

        <footer className="lesson-footer">
          <div className="lesson-footer-left">
            {lessonIndex > 0 && (
              <button type="button" className="btn" onClick={onPrev}>
                <ArrowLeft size={16} />
                <span>Lección anterior</span>
              </button>
            )}
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onSkipToChallenge}
            >
              <Terminal size={16} />
              <span>Saltar al reto</span>
            </button>
          </div>

          <div className="lesson-footer-right">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleNext}
            >
              <span>
                {isLastLesson ? 'Ir al reto final' : 'Siguiente lección'}
              </span>
              <ArrowRight size={17} />
            </button>
          </div>
        </footer>
      </article>
    </div>
  );
};
