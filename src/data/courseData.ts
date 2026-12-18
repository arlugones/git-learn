import { part1Modules } from './modules/part1';
import { part2Modules } from './modules/part2';
import type { Module } from './types';

export type {
  Lesson,
  CheatsheetCommand,
  SimulatedCommit,
  SimulatedTag,
  GraphCommitNode,
  GraphRefBadge,
  GraphSnapshot,
  SimulatedRepoState,
  CommonMistake,
  ChallengeStep,
  ChallengeShortcut,
  TerminalChallenge,
  Module,
} from './types';

export const courseData: Module[] = [...part1Modules, ...part2Modules];
