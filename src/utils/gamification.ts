export type DeveloperRank = {
  level: number;
  title: string;
  tagline: string;
  modulesToNext: number | null;
};

export type GamificationStats = {
  xp: number;
  maxXp: number;
  rank: DeveloperRank;
};

const RANKS: Array<{ minModules: number; level: number; title: string; tagline: string }> = [
  {
    minModules: 8,
    level: 6,
    title: 'Git Master',
    tagline: 'Dominas ramas, historia, PRs y releases sin despeinarte.',
  },
  {
    minModules: 6,
    level: 5,
    title: 'Rebase Surgeon',
    tagline: 'Reescribes historiales locales y colaboras como en producción.',
  },
  {
    minModules: 4,
    level: 4,
    title: 'History Architect',
    tagline: 'Sincronizas remotos y navegas commits con precisión quirúrgica.',
  },
  {
    minModules: 2,
    level: 3,
    title: 'Branch Navigator',
    tagline: 'Te mueves entre ramas y deshaces errores con red de seguridad.',
  },
  {
    minModules: 1,
    level: 2,
    title: 'Commit Crafter',
    tagline: 'Ya dominas las 3 áreas y creas instantáneas limpias.',
  },
  {
    minModules: 0,
    level: 1,
    title: 'Init Rookie',
    tagline: 'Listo para inicializar tu camino en el control de versiones.',
  },
];

export function computeGamification(
  completedLessonsCount: number,
  totalLessons: number,
  completedModulesCount: number,
  totalModules: number
): GamificationStats {
  const xp = completedLessonsCount * 25 + completedModulesCount * 100;
  const maxXp = totalLessons * 25 + totalModules * 100;

  const matched =
    RANKS.find((r) => completedModulesCount >= r.minModules) ??
    RANKS[RANKS.length - 1];

  const higherRank = RANKS.slice()
    .reverse()
    .find((r) => r.minModules > completedModulesCount);

  return {
    xp,
    maxXp,
    rank: {
      level: matched.level,
      title: matched.title,
      tagline: matched.tagline,
      modulesToNext: higherRank
        ? higherRank.minModules - completedModulesCount
        : null,
    },
  };
}
