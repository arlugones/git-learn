import React, { useState, useRef, useEffect } from 'react';
import type { SimulatedRepoState, TerminalChallenge } from '../data/courseData';
import {
  evaluateCommand,
  getAutocompleteSuggestions,
} from '../engine/terminalEngine';
import { CommitGraphView } from './CommitGraphView';
import {
  Check,
  Lightbulb,
  RotateCcw,
  Trash2,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';

interface Props {
  moduleTitle: string;
  challenge: TerminalChallenge;
  hasNextModule: boolean;
  onComplete: () => void;
  onNextModule?: () => void;
  onBack: () => void;
}

type TerminalLine = {
  id: number;
  type: 'input' | 'output' | 'success' | 'error' | 'hint' | 'info' | 'system';
  prompt?: string;
  content: string;
};

function formatPrompt(repoState: SimulatedRepoState): string {
  if (!repoState.initialized || !repoState.branch) {
    return `${repoState.cwd} $`;
  }
  return `${repoState.cwd} (${repoState.branch}) $`;
}

function cloneInitialState(initial: SimulatedRepoState): SimulatedRepoState {
  return {
    ...initial,
    branches: [...initial.branches],
    remotes: initial.remotes.map((r) => ({ ...r })),
    stagedFiles: [...initial.stagedFiles],
    modifiedFiles: [...initial.modifiedFiles],
    untrackedFiles: [...initial.untrackedFiles],
    commits: initial.commits.map((c) => ({ ...c })),
    remoteCommits: initial.remoteCommits?.map((c) => ({ ...c })),
    tags: initial.tags.map((t) => ({ ...t })),
    stashes: [...initial.stashes],
    reflogEntries: initial.reflogEntries
      ? [...initial.reflogEntries]
      : undefined,
    graph: {
      nodes: initial.graph.nodes.map((n) => ({
        ...n,
        parents: [...n.parents],
      })),
      refs: initial.graph.refs.map((r) => ({ ...r })),
      head: initial.graph.head ? { ...initial.graph.head } : null,
    },
  };
}

export const TerminalChallengeView: React.FC<Props> = ({
  moduleTitle,
  challenge,
  hasNextModule,
  onComplete,
  onNextModule,
  onBack,
}) => {
  const nextLineId = useRef(1);
  const createLine = (
    type: TerminalLine['type'],
    content: string,
    prompt?: string
  ): TerminalLine => ({
    id: nextLineId.current++,
    type,
    content,
    prompt,
  });

  const [history, setHistory] = useState<TerminalLine[]>(() => [
    {
      id: 0,
      type: 'system',
      content:
        'Terminal Git lista. Escribe "help" para ver comandos disponibles o "hint" para recibir una pista.',
    },
  ]);
  const [input, setInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [stepIndex, setStepIndex] = useState(0);
  const [repoState, setRepoState] = useState<SimulatedRepoState>(() =>
    cloneInitialState(challenge.initialState)
  );
  const [isSuccess, setIsSuccess] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [history, isSuccess]);

  const appendLines = (lines: TerminalLine[]) => {
    setHistory((prev) => [...prev, ...lines]);
  };

  const handleResetChallenge = () => {
    setRepoState(cloneInitialState(challenge.initialState));
    setStepIndex(0);
    setIsSuccess(false);
    setInput('');
    setHistoryIndex(-1);
    setHistory([
      createLine(
        'system',
        'Reto reiniciado. Escribe tus comandos Git o "hint" para ver la pista del paso 1.'
      ),
    ]);
    inputRef.current?.focus();
  };

  const handleClearTerminal = () => {
    setHistory([]);
    inputRef.current?.focus();
  };

  const handleShowHint = () => {
    const currentStep = challenge.steps[stepIndex];
    const message = currentStep
      ? `Pista (paso ${stepIndex + 1}/${challenge.steps.length}): ${currentStep.hint}`
      : 'Ya completaste todos los pasos del reto.';
    appendLines([createLine('hint', message)]);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIdx =
        historyIndex === -1
          ? commandHistory.length - 1
          : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInput(commandHistory[nextIdx]);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      if (historyIndex >= commandHistory.length - 1) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setInput(commandHistory[nextIdx]);
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      if (!input.trim()) return;
      const suggestions = getAutocompleteSuggestions(input, repoState);
      if (suggestions.length === 1) {
        setInput(suggestions[0]);
      } else if (suggestions.length > 1) {
        appendLines([
          createLine('info', `Sugerencias: ${suggestions.slice(0, 6).join('   ')}`),
        ]);
      }
      return;
    }

    if (e.key === 'Enter') {
      const command = input.trim();
      if (!command) return;

      setCommandHistory((prev) => [...prev, command]);
      setHistoryIndex(-1);
      setInput('');

      const promptLabel = formatPrompt(repoState);
      const result = evaluateCommand(command, challenge, stepIndex, repoState);

      if (result.kind === 'clear') {
        setHistory([]);
        return;
      }

      const inputLine = createLine('input', command, promptLabel);
      let outputType: TerminalLine['type'] = 'output';
      if (result.kind === 'challenge_complete') outputType = 'success';
      else if (result.kind === 'error') outputType = 'error';
      else if (result.kind === 'hint') outputType = 'hint';
      else if (result.kind === 'info') outputType = 'info';

      const outputLine = createLine(outputType, result.output);
      appendLines([inputLine, outputLine]);

      setStepIndex(result.nextStepIndex);
      setRepoState(result.nextRepoState);

      if (result.kind === 'challenge_complete' && !isSuccess) {
        setIsSuccess(true);
        onComplete();
      }
    }
  };

  const currentPrompt = formatPrompt(repoState);

  return (
    <div className="challenge-page">
      <div className="challenge-top-header">
        <nav className="breadcrumbs" aria-label="Ruta de navegación">
          <button type="button" className="breadcrumb-link" onClick={onBack}>
            Ruta
          </button>
          <ChevronRight size={14} className="breadcrumb-sep" />
          <span className="breadcrumb-current">{moduleTitle}</span>
          <ChevronRight size={14} className="breadcrumb-sep" />
          <span className="breadcrumb-current">Reto práctico</span>
        </nav>

        <div className="challenge-title-bar">
          <div>
            <h1 className="challenge-heading">Reto práctico de terminal</h1>
            <p className="challenge-description">{challenge.description}</p>
          </div>
          <div className="challenge-header-actions">
            <span className="challenge-progress-text tabular-nums">
              Paso {Math.min(stepIndex, challenge.steps.length)} de{' '}
              {challenge.steps.length}
            </span>
            <button type="button" className="btn" onClick={onBack}>
              <ArrowLeft size={16} />
              <span>Volver</span>
            </button>
          </div>
        </div>
      </div>

      <div className="challenge-workbench">
        <div className="workbench-left">
          <section className="workbench-panel" aria-label="Pasos del reto">
            <h2 className="workbench-panel-title">Objetivos de la misión</h2>
            <ol className="mission-list">
              {challenge.steps.map((step, idx) => {
                const done = isSuccess || idx < stepIndex;
                const active = !isSuccess && idx === stepIndex;
                return (
                  <li
                    key={step.id}
                    className={`mission-row ${done ? 'done' : ''} ${active ? 'active' : ''}`}
                  >
                    <span className="mission-marker tabular-nums">
                      {done ? <Check size={14} strokeWidth={2.75} /> : idx + 1}
                    </span>
                    <span className="mission-text">{step.instruction}</span>
                  </li>
                );
              })}
            </ol>
          </section>

          <CommitGraphView graph={repoState.graph} />
        </div>

        <div className="workbench-right">
          <div
            className="terminal-container"
            onClick={() => inputRef.current?.focus()}
          >
            <div className="terminal-header">
              <div className="terminal-dots">
                <div className="terminal-dot dot-red"></div>
                <div className="terminal-dot dot-yellow"></div>
                <div className="terminal-dot dot-green"></div>
                <span className="terminal-title">
                  git-bash: {repoState.cwd}
                </span>
              </div>
              <div
                className="terminal-toolbar"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  className="terminal-tool-btn"
                  onClick={handleShowHint}
                  title="Ver pista del paso actual"
                  disabled={isSuccess}
                >
                  <Lightbulb size={14} /> Pista
                </button>
                <button
                  type="button"
                  className="terminal-tool-btn"
                  onClick={handleClearTerminal}
                  title="Limpiar terminal"
                >
                  <Trash2 size={14} /> Limpiar
                </button>
                <button
                  type="button"
                  className="terminal-tool-btn"
                  onClick={handleResetChallenge}
                  title="Reiniciar reto"
                >
                  <RotateCcw size={14} /> Reiniciar
                </button>
              </div>
            </div>

            <div className="terminal-body" ref={bodyRef}>
              {history.map((line) => (
                <div key={line.id} className="terminal-line">
                  {line.type === 'input' ? (
                    <>
                      <span className="terminal-prompt">
                        {line.prompt ?? currentPrompt}
                      </span>
                      <span className="terminal-text">{line.content}</span>
                    </>
                  ) : (
                    <span className={`terminal-output terminal-${line.type}`}>
                      {line.content}
                    </span>
                  )}
                </div>
              ))}

              {!isSuccess && (
                <div className="terminal-line terminal-input-row">
                  <span className="terminal-prompt">{currentPrompt}</span>
                  <div className="terminal-input-wrapper">
                    <input
                      ref={inputRef}
                      type="text"
                      className="terminal-input"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Escribe un comando git..."
                      aria-label="Comando de terminal Git"
                      autoComplete="off"
                      spellCheck="false"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {isSuccess && (
            <div className="terminal-success-box" role="status">
              <div className="terminal-success-header">
                <Check size={20} strokeWidth={2.75} className="success-check-icon" />
                <div>
                  <strong>Reto completado</strong>
                  <p>{challenge.successMessage}</p>
                  <span className="terminal-success-note">
                    Todas las lecciones de este tema quedaron marcadas como
                    realizadas.
                  </span>
                </div>
              </div>

              <div className="challenge-success-actions">
                <button
                  type="button"
                  className="btn"
                  onClick={handleResetChallenge}
                >
                  <RotateCcw size={15} />
                  <span>Repetir reto</span>
                </button>
                <button type="button" className="btn" onClick={onBack}>
                  <span>Volver a la ruta</span>
                </button>
                {hasNextModule && onNextModule && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={onNextModule}
                  >
                    <span>Siguiente módulo</span>
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
