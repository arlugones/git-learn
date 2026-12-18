import type {
  ChallengeStep,
  SimulatedRepoState,
  TerminalChallenge,
} from '../data/courseData';

export type EvalResultKind =
  | 'clear'
  | 'step_ok'
  | 'challenge_complete'
  | 'info'
  | 'hint'
  | 'error';

export type EvalResult = {
  kind: EvalResultKind;
  output: string;
  nextStepIndex: number;
  nextRepoState: SimulatedRepoState;
};

/**
 * Normalizes whitespace outside single/double quotes and trims surrounding spaces.
 */
export function normalizeCommand(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  let result = '';
  let quote: '"' | "'" | null = null;
  let pendingSpace = false;

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (quote) {
      result += ch;
      if (ch === quote && trimmed[i - 1] !== '\\') {
        quote = null;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      if (pendingSpace && result.length > 0) {
        result += ' ';
        pendingSpace = false;
      }
      quote = ch;
      result += ch;
      continue;
    }

    if (/\s/.test(ch)) {
      pendingSpace = true;
      continue;
    }

    if (pendingSpace && result.length > 0) {
      result += ' ';
      pendingSpace = false;
    }
    result += ch;
  }

  return result;
}

function applyStateUpdate(
  state: SimulatedRepoState,
  update?: Partial<SimulatedRepoState>
): SimulatedRepoState {
  if (!update) return state;
  return {
    ...state,
    ...update,
  };
}

function formatGitStatus(state: SimulatedRepoState): string {
  if (!state.initialized) {
    return 'fatal: not a git repository (or any of the parent directories): .git';
  }

  const lines: string[] = [];
  if (state.branch.startsWith('HEAD detached')) {
    lines.push(state.branch);
  } else {
    lines.push(`On branch ${state.branch || 'main'}`);
  }

  const hasChanges =
    state.stagedFiles.length > 0 ||
    state.modifiedFiles.length > 0 ||
    state.untrackedFiles.length > 0;

  if (!hasChanges) {
    lines.push('nothing to commit, working tree clean');
    return lines.join('\n');
  }

  if (state.stagedFiles.length > 0) {
    lines.push('Changes to be committed:');
    for (const file of state.stagedFiles) {
      lines.push(`  new file:   ${file}`);
    }
  }

  if (state.modifiedFiles.length > 0) {
    lines.push('Changes not staged for commit:');
    for (const file of state.modifiedFiles) {
      lines.push(`  modified:   ${file}`);
    }
  }

  if (state.untrackedFiles.length > 0) {
    lines.push('Untracked files:');
    for (const file of state.untrackedFiles) {
      lines.push(`  ${file}`);
    }
  }

  return lines.join('\n');
}

function formatGitLog(state: SimulatedRepoState, oneline: boolean): string {
  if (!state.initialized) {
    return 'fatal: not a git repository (or any of the parent directories): .git';
  }
  if (state.commits.length === 0) {
    return `fatal: your current branch '${state.branch || 'main'}' does not have any commits yet`;
  }

  if (oneline) {
    return state.commits
      .map((c) => `${c.hash}${c.ref ? ` (${c.ref})` : ''} ${c.message}`)
      .join('\n');
  }

  return state.commits
    .map(
      (c) =>
        `commit ${c.hash}${c.ref ? ` (${c.ref})` : ''}\nAuthor: Dev <dev@gitlearn.local>\n\n    ${c.message}`
    )
    .join('\n\n');
}

function formatGitBranch(state: SimulatedRepoState): string {
  if (!state.initialized) {
    return 'fatal: not a git repository (or any of the parent directories): .git';
  }
  if (state.branches.length === 0) {
    return '(sin commits ni ramas todavía)';
  }
  return state.branches
    .map((b) => (b === state.branch ? `* ${b}` : `  ${b}`))
    .join('\n');
}

function formatGitTag(state: SimulatedRepoState): string {
  if (!state.initialized) {
    return 'fatal: not a git repository (or any of the parent directories): .git';
  }
  if (state.tags.length === 0) {
    return '(no hay tags creados todavía)';
  }
  return state.tags.map((t) => t.name).join('\n');
}

function formatGitRemote(state: SimulatedRepoState): string {
  if (!state.initialized) {
    return 'fatal: not a git repository (or any of the parent directories): .git';
  }
  if (state.remotes.length === 0) {
    return '(no hay repositorios remotos configurados)';
  }
  return state.remotes
    .flatMap((r) => [`${r.name}\t${r.url} (fetch)`, `${r.name}\t${r.url} (push)`])
    .join('\n');
}

function formatGitReflog(state: SimulatedRepoState): string {
  if (!state.initialized) {
    return 'fatal: not a git repository (or any of the parent directories): .git';
  }
  if (state.reflogEntries && state.reflogEntries.length > 0) {
    return state.reflogEntries.join('\n');
  }
  if (state.commits.length === 0) {
    return '(reflog vacío: aún no hay movimientos de HEAD)';
  }
  return state.commits
    .map((c, idx) => `${c.hash} HEAD@{${idx}}: commit: ${c.message}`)
    .join('\n');
}

function formatGitStashList(state: SimulatedRepoState): string {
  if (!state.initialized) {
    return 'fatal: not a git repository (or any of the parent directories): .git';
  }
  if (state.stashes.length === 0) {
    return '(stash vacío)';
  }
  return state.stashes.join('\n');
}

function formatGitDescribe(
  state: SimulatedRepoState,
  includeLightweight: boolean
): string {
  if (!state.initialized) {
    return 'fatal: not a git repository (or any of the parent directories): .git';
  }
  const eligibleTags = includeLightweight
    ? state.tags
    : state.tags.filter((t) => t.annotated);

  if (eligibleTags.length === 0) {
    return 'fatal: No names found, cannot describe anything.';
  }
  const latestTag = eligibleTags[eligibleTags.length - 1];
  const latestCommit = state.commits[0];
  if (!latestCommit) {
    return latestTag.name;
  }
  const tagRef = state.graph.refs.find(
    (r) => r.kind === 'tag' && r.name === latestTag.name
  );
  if (tagRef && tagRef.commitId === latestCommit.hash) {
    return latestTag.name;
  }
  const offset = Math.max(1, state.commits.length - 1);
  return `${latestTag.name}-${offset}-g${latestCommit.hash}`;
}

function handleReadOnlyCommand(
  cmd: string,
  state: SimulatedRepoState
): string | null {
  if (cmd === 'pwd') {
    return state.cwd.replace('~', '/home/dev');
  }
  if (cmd === 'ls' || cmd === 'ls -la' || cmd === 'ls -a') {
    const files = new Set([
      ...state.stagedFiles,
      ...state.modifiedFiles,
      ...state.untrackedFiles,
    ]);
    const list = files.size > 0 ? Array.from(files) : ['README.md', 'src/'];
    if (state.initialized && (cmd === 'ls -la' || cmd === 'ls -a')) {
      return ['.git/', ...list].join('  ');
    }
    return list.join('  ');
  }
  if (cmd === 'git status' || cmd === 'git status -s') {
    return formatGitStatus(state);
  }
  if (cmd === 'git log' || cmd === 'git log --oneline') {
    return formatGitLog(state, cmd.includes('--oneline'));
  }
  if (cmd === 'git branch' || cmd === 'git branch -a' || cmd === 'git branch -v') {
    return formatGitBranch(state);
  }
  if (cmd === 'git tag' || cmd === 'git tag -l') {
    return formatGitTag(state);
  }
  if (cmd === 'git remote -v' || cmd === 'git remote') {
    return formatGitRemote(state);
  }
  if (cmd === 'git reflog' || cmd === 'git reflog show') {
    return formatGitReflog(state);
  }
  if (cmd === 'git stash list') {
    return formatGitStashList(state);
  }
  if (cmd === 'git describe' || cmd === 'git describe --tags') {
    return formatGitDescribe(state, cmd.includes('--tags'));
  }
  return null;
}

const HELP_TEXT = [
  'Comandos de inspección y utilidad disponibles en todo momento:',
  '  git status          Ver estado del directorio de trabajo y staging',
  '  git log [--oneline] Ver historial de commits locales',
  '  git branch          Listar ramas locales',
  '  git reflog          Ver historial local de movimientos de HEAD',
  '  git stash list      Listar cambios guardados en el stash',
  '  git tag             Listar etiquetas existentes',
  '  git describe        Identificar versión desde el tag anotado más cercano',
  '  git remote -v       Ver remotos configurados',
  '  ls / pwd            Explorar carpeta actual',
  '  hint                Mostrar pista para el paso actual',
  '  clear               Limpiar la pantalla de la terminal',
].join('\n');

export function evaluateCommand(
  rawInput: string,
  challenge: TerminalChallenge,
  stepIndex: number,
  repoState: SimulatedRepoState
): EvalResult {
  const cmd = normalizeCommand(rawInput);

  if (cmd === 'clear') {
    return {
      kind: 'clear',
      output: '',
      nextStepIndex: stepIndex,
      nextRepoState: repoState,
    };
  }

  if (cmd === 'help') {
    return {
      kind: 'info',
      output: HELP_TEXT,
      nextStepIndex: stepIndex,
      nextRepoState: repoState,
    };
  }

  const currentStep: ChallengeStep | undefined = challenge.steps[stepIndex];

  if (cmd === 'hint') {
    return {
      kind: 'hint',
      output: currentStep
        ? `Pista (paso ${stepIndex + 1}/${challenge.steps.length}): ${currentStep.hint}`
        : 'Ya has completado todos los pasos de este reto.',
      nextStepIndex: stepIndex,
      nextRepoState: repoState,
    };
  }

  if (!currentStep) {
    const readOnly = handleReadOnlyCommand(cmd, repoState);
    if (readOnly !== null) {
      return {
        kind: 'info',
        output: readOnly,
        nextStepIndex: stepIndex,
        nextRepoState: repoState,
      };
    }
    return {
      kind: 'info',
      output: 'Este reto ya fue completado. Puedes repetirlo o avanzar al siguiente módulo.',
      nextStepIndex: stepIndex,
      nextRepoState: repoState,
    };
  }

  // 1. Check shortcuts starting from current stepIndex
  if (challenge.shortcuts) {
    for (const shortcut of challenge.shortcuts) {
      if (
        shortcut.fromStep === stepIndex &&
        shortcut.accept.some((re) => re.test(cmd))
      ) {
        const nextStepIndex = stepIndex + shortcut.coversSteps;
        const nextRepoState = applyStateUpdate(repoState, shortcut.stateUpdate);
        const isDone = nextStepIndex >= challenge.steps.length;
        return {
          kind: isDone ? 'challenge_complete' : 'step_ok',
          output: shortcut.output,
          nextStepIndex,
          nextRepoState,
        };
      }
    }
  }

  // 2. Check current step accepted patterns
  if (currentStep.accept.some((re) => re.test(cmd))) {
    const nextStepIndex = stepIndex + 1;
    const nextRepoState = applyStateUpdate(repoState, currentStep.stateUpdate);
    const isDone = nextStepIndex >= challenge.steps.length;
    return {
      kind: isDone ? 'challenge_complete' : 'step_ok',
      output: currentStep.output,
      nextStepIndex,
      nextRepoState,
    };
  }

  // 3. Check specific common mistakes for the current step
  if (currentStep.commonMistakes) {
    for (const mistake of currentStep.commonMistakes) {
      if (mistake.pattern.test(cmd)) {
        return {
          kind: 'hint',
          output: mistake.message,
          nextStepIndex: stepIndex,
          nextRepoState: repoState,
        };
      }
    }
  }

  // 4. Read-only inspection commands do not count as errors
  const readOnlyOutput = handleReadOnlyCommand(cmd, repoState);
  if (readOnlyOutput !== null) {
    return {
      kind: 'info',
      output: readOnlyOutput,
      nextStepIndex: stepIndex,
      nextRepoState: repoState,
    };
  }

  // 5. Friendly fallback error
  const looksLikeGit = cmd === 'git' || cmd.startsWith('git ');
  const prefix = looksLikeGit
    ? `Ese comando no resuelve el paso actual: "${currentStep.instruction}".`
    : `Comando no reconocido: "${cmd.split(' ')[0]}".`;

  return {
    kind: 'error',
    output: `${prefix} Escribe "hint" o pulsa "Pista" si necesitas ayuda.`,
    nextStepIndex: stepIndex,
    nextRepoState: repoState,
  };
}

const BASE_COMMANDS = [
  'git init',
  'git add .',
  'git commit -m ',
  'git status',
  'git log',
  'git log --oneline',
  'git branch',
  'git switch ',
  'git switch -c ',
  'git switch --detach ',
  'git checkout ',
  'git merge ',
  'git merge --abort',
  'git restore ',
  'git commit --amend',
  'git stash',
  'git stash pop',
  'git stash list',
  'git reflog',
  'git fetch origin',
  'git rebase -i HEAD~3',
  'git cherry-pick ',
  'git tag -a ',
  'git describe',
  'git describe --tags',
  'git push --tags',
  'git push --force-with-lease',
  'git push -u origin ',
  'git push origin ',
  'git reset --hard ',
  'git remote -v',
  'help',
  'hint',
  'clear',
];

export function getAutocompleteSuggestions(
  input: string,
  repoState: SimulatedRepoState
): string[] {
  const normalized = input.trimStart().toLowerCase();
  if (!normalized) return [];

  const dynamicTargets = [
    ...repoState.branches.map((b) => `git switch ${b}`),
    ...repoState.branches.map((b) => `git merge ${b}`),
    ...repoState.remotes.map((r) => `git fetch ${r.name}`),
    ...repoState.remotes.flatMap((r) =>
      repoState.branches
        .filter((b) => !b.includes('/'))
        .map((b) => `git push ${r.name} ${b}`)
    ),
  ];

  const pool = Array.from(new Set([...BASE_COMMANDS, ...dynamicTargets]));
  return pool.filter((candidate) => candidate.toLowerCase().startsWith(normalized));
}
