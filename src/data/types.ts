export type Lesson = {
  id: string;
  title: string;
  content: string;
};

export type CheatsheetCommand = {
  command: string;
  description: string;
  example: string;
  category: string;
};

export type SimulatedCommit = {
  hash: string;
  message: string;
  ref?: string;
};

export type SimulatedTag = {
  name: string;
  annotated: boolean;
  message?: string;
};

export type GraphCommitNode = {
  id: string;
  message: string;
  lane: number;
  col: number;
  parents: string[];
  faded?: boolean;
  highlight?: boolean;
};

export type GraphRefBadge = {
  name: string;
  commitId: string;
  kind: 'branch' | 'remote' | 'tag';
};

export type GraphSnapshot = {
  nodes: GraphCommitNode[];
  refs: GraphRefBadge[];
  head: { type: 'branch' | 'detached'; target: string } | null;
};

export type SimulatedRepoState = {
  initialized: boolean;
  cwd: string;
  branch: string;
  branches: string[];
  remotes: { name: string; url: string }[];
  stagedFiles: string[];
  modifiedFiles: string[];
  untrackedFiles: string[];
  commits: SimulatedCommit[];
  remoteCommits?: SimulatedCommit[];
  tags: SimulatedTag[];
  stashes: string[];
  reflogEntries?: string[];
  graph: GraphSnapshot;
};

export type CommonMistake = {
  pattern: RegExp;
  message: string;
};

export type ChallengeStep = {
  id: string;
  instruction: string;
  hint: string;
  example: string;
  accept: RegExp[];
  commonMistakes?: CommonMistake[];
  output: string;
  stateUpdate?: Partial<SimulatedRepoState>;
};

export type ChallengeShortcut = {
  fromStep: number;
  coversSteps: number;
  accept: RegExp[];
  output: string;
  stateUpdate?: Partial<SimulatedRepoState>;
};

export type TerminalChallenge = {
  id: string;
  description: string;
  initialState: SimulatedRepoState;
  steps: ChallengeStep[];
  shortcuts?: ChallengeShortcut[];
  successMessage: string;
};

export type Module = {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
  challenge: TerminalChallenge;
  cheatsheet: CheatsheetCommand[];
};
