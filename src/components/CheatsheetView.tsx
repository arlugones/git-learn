import React, { useMemo, useState } from 'react';
import { courseData } from '../data/courseData';
import { useProgress } from '../context/ProgressContext';
import {
  ArrowLeft,
  Check,
  Copy,
  Lock,
  Search,
  Unlock,
} from 'lucide-react';

interface Props {
  onBack: () => void;
  onGoToModule: (moduleId: string) => void;
}

type CheatsheetEntry = {
  id: string;
  moduleId: string;
  moduleTitle: string;
  category: string;
  command: string;
  description: string;
  example: string;
  unlocked: boolean;
};

export const CheatsheetView: React.FC<Props> = ({ onBack, onGoToModule }) => {
  const { progress } = useProgress();
  const [query, setQuery] = useState('');
  const [selectedModule, setSelectedModule] = useState<string>('all');
  const [filterMode, setFilterMode] = useState<'all' | 'unlocked'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const allEntries = useMemo<CheatsheetEntry[]>(() => {
    return courseData.flatMap((mod) => {
      const unlocked = progress.completedModules.includes(mod.id);
      return mod.cheatsheet.map((item, idx) => ({
        id: `${mod.id}-cs-${idx}`,
        moduleId: mod.id,
        moduleTitle: mod.title,
        category: item.category,
        command: item.command,
        description: item.description,
        example: item.example,
        unlocked,
      }));
    });
  }, [progress.completedModules]);

  const unlockedCount = allEntries.filter((e) => e.unlocked).length;
  const pct =
    allEntries.length > 0
      ? Math.round((unlockedCount / allEntries.length) * 100)
      : 0;

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEntries.filter((entry) => {
      if (filterMode === 'unlocked' && !entry.unlocked) return false;
      if (selectedModule !== 'all' && entry.moduleId !== selectedModule) {
        return false;
      }
      if (!q) return true;
      return (
        entry.command.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.example.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [allEntries, query, selectedModule, filterMode]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1500);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <div className="cheatsheet-page">
      <div className="cheatsheet-top">
        <button type="button" className="text-link-btn" onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Volver a la ruta de aprendizaje</span>
        </button>

        <div className="cheatsheet-header-row">
          <div>
            <h1>Arsenal Git</h1>
            <p className="cheatsheet-subtitle">
              Supera los retos de cada módulo para desbloquear su referencia
              rápida de comandos y copiarlos cuando los necesites.
            </p>
          </div>
          <p className="cheatsheet-progress-text tabular-nums">
            {unlockedCount} de {allEntries.length} comandos desbloqueados ({pct}%)
          </p>
        </div>

        <div className="progress-bar-track progress-bar-lg">
          <div
            className={`progress-bar-fill ${pct === 100 ? 'complete' : ''}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="cheatsheet-controls">
        <div className="cheatsheet-search-box">
          <Search size={16} className="cheatsheet-search-icon" />
          <input
            type="search"
            className="cheatsheet-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar comando, categoría o descripción (ej. rebase, stash, tag)"
            aria-label="Buscar comandos en Arsenal Git"
          />
        </div>

        <select
          className="cheatsheet-select"
          value={selectedModule}
          onChange={(e) => setSelectedModule(e.target.value)}
          aria-label="Filtrar por módulo"
        >
          <option value="all">Todos los módulos</option>
          {courseData.map((mod) => (
            <option key={mod.id} value={mod.id}>
              {mod.title}
            </option>
          ))}
        </select>

        <div
          className="segmented-control"
          role="tablist"
          aria-label="Filtrar por estado de desbloqueo"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'all'}
            className={`segmented-tab ${filterMode === 'all' ? 'active' : ''}`}
            onClick={() => setFilterMode('all')}
          >
            Todos
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'unlocked'}
            className={`segmented-tab ${filterMode === 'unlocked' ? 'active' : ''}`}
            onClick={() => setFilterMode('unlocked')}
          >
            Desbloqueados
          </button>
        </div>
      </div>

      {filteredEntries.length === 0 ? (
        <div className="cheatsheet-empty">
          No hay comandos que coincidan con tu búsqueda o filtro actual.
        </div>
      ) : (
        <div className="cheatsheet-grid">
          {filteredEntries.map((entry) => (
            <article
              key={entry.id}
              className={`cheatsheet-card ${entry.unlocked ? '' : 'locked'}`}
            >
              <div className="cheatsheet-card-top">
                <span className="cheatsheet-category">{entry.category}</span>
                <span
                  className={`cheatsheet-status ${entry.unlocked ? 'unlocked' : 'locked'}`}
                >
                  {entry.unlocked ? (
                    <>
                      <Unlock size={14} /> Desbloqueado
                    </>
                  ) : (
                    <>
                      <Lock size={14} /> Bloqueado
                    </>
                  )}
                </span>
              </div>

              {entry.unlocked ? (
                <>
                  <div className="cheatsheet-command-row">
                    <code className="cheatsheet-command">{entry.command}</code>
                    <button
                      type="button"
                      className="code-copy-btn"
                      onClick={() => handleCopy(entry.id, entry.example)}
                      title="Copiar ejemplo"
                    >
                      {copiedId === entry.id ? (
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
                  <p className="cheatsheet-desc">{entry.description}</p>
                  <div className="cheatsheet-example">
                    <span>Ejemplo:</span> <code>{entry.example}</code>
                  </div>
                </>
              ) : (
                <div className="cheatsheet-locked-body">
                  <p className="cheatsheet-desc">
                    Completa el reto de <strong>{entry.moduleTitle}</strong> para
                    desbloquear este comando de {entry.category}.
                  </p>
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={() => onGoToModule(entry.moduleId)}
                  >
                    <span>Ir al reto del módulo</span>
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
