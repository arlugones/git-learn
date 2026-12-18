import type { Module } from '../types';

export const part2Modules: Module[] = [
  {
    id: 'module-5',
    title: '5. Navegación Avanzada, Cherry-Pick y Debugging',
    description:
      'Domina referencias relativas (HEAD~, HEAD^), entiende Detached HEAD, trasplanta commits con cherry-pick y caza bugs con bisect.',
    lessons: [
      {
        id: 'm5-l1',
        title: 'Referencias Relativas (HEAD~, HEAD^) y Detached HEAD',
        content: `No hace falta copiar hashes todo el tiempo para moverte por el historial. Git permite navegar relativo a **\`HEAD\`** (tu posición actual):

- **\`HEAD~1\` (o \`HEAD~\`):** 1 generación atrás (el primer padre).
- **\`HEAD~3\`:** 3 commits hacia atrás siguiendo siempre al primer padre.
- **\`HEAD^2\`:** En un **merge commit** (que tiene 2 padres), \`^\` elige el **segundo padre** (la rama que fue fusionada), mientras \`~\` solo retrocede en línea recta.

Si haces \`git checkout HEAD~2\` o \`git switch --detach HEAD~2\`, entras en **Detached HEAD** (\`HEAD\` apunta directo a un commit en lugar de a una rama):

\`\`\`bash
$ git checkout HEAD~2
You are in 'detached HEAD' state. You can look around, make experimental changes...
\`\`\`

> **Regla de Oro:** Si quieres conservar commits nuevos que hagas en Detached HEAD, crea una rama ahí mismo con \`git switch -c <nombre-rama>\`. Si vuelves a otra rama sin hacerlo, esos commits quedarán huérfanos.`,
      },
      {
        id: 'm5-l2',
        title: 'Cirugía de Commits con git cherry-pick',
        content: `Imagina que un compañero arregló un bug crítico de pagos en el commit \`a1b2c3d\` dentro de una rama experimental llena de código sin terminar. No puedes hacer \`merge\` de toda la rama, solo necesitas **ese commit exacto**.

**\`git cherry-pick\`** toma los cambios de un commit específico y los aplica en tu rama actual creando un **commit nuevo** (con nuevo hash):

\`\`\`bash
$ git switch hotfix
$ git cherry-pick a1b2c3d
[hotfix e4f5a6b] fix: corregir cálculo de IVA
 1 file changed, 4 insertions(+), 1 deletion(-)
\`\`\`

Si durante el trasplante aparece un conflicto, lo resuelves igual que en un merge (\`git add .\` + \`git cherry-pick --continue\`), o cancelas con \`git cherry-pick --abort\`.`,
      },
      {
        id: 'm5-l3',
        title: 'Cazando Bugs: git blame y git bisect',
        content: `Cuando aparece un bug misterioso en producción, Git tiene dos herramientas forenses brutales:

1. **\`git blame <archivo>\`:** muestra qué commit y qué autor tocó por última vez cada línea del archivo (ideal para entender el contexto de por qué se escribió algo).
2. **\`git bisect\`:** realiza una **búsqueda binaria automática** entre un commit donde todo funcionaba (\`good\`) y uno roto (\`bad\`). Si tienes 1.000 commits entre medias, \`bisect\` encuentra el commit culpable en solo ~10 pasos:

\`\`\`bash
$ git bisect start
$ git bisect bad                  # el commit actual falla
$ git bisect good v1.0.0          # en v1.0.0 funcionaba
Bisecting: 12 revisions left to test after this (roughly 4 steps)
# ...pruebas cada punto con git bisect good / bad hasta hallar al culpable...
$ git bisect reset                # sales del modo bisect y vuelves a tu rama
\`\`\`

> **Tip Pro:** Puedes automatizar \`bisect\` ejecutando un test en cada paso con \`git bisect run npm test\`.`,
      },
    ],
    challenge: {
      id: 'm5-challenge',
      description:
        "Retrocede 2 commits usando referencias relativas (HEAD~2), crea una rama 'hotfix' para salir de Detached HEAD y aplica el commit 'a1b2c3d' con cherry-pick.",
      initialState: {
        initialized: true,
        cwd: '~/mi-proyecto',
        branch: 'main',
        branches: ['main', 'exp/pagos'],
        remotes: [],
        stagedFiles: [],
        modifiedFiles: [],
        untrackedFiles: [],
        commits: [
          { hash: '9f8e7d6', message: 'docs: actualizar README', ref: 'HEAD -> main' },
          { hash: '5c4b3a2', message: 'feat: dashboard v2' },
          { hash: '1a2b3c4', message: 'init: base estable' },
        ],
        tags: [],
        stashes: [],
        graph: {
          nodes: [
            { id: '1a2b3c4', message: 'init: base estable', lane: 0, col: 0, parents: [] },
            {
              id: '5c4b3a2',
              message: 'feat: dashboard v2',
              lane: 0,
              col: 1,
              parents: ['1a2b3c4'],
            },
            {
              id: '9f8e7d6',
              message: 'docs: actualizar README',
              lane: 0,
              col: 2,
              parents: ['5c4b3a2'],
            },
          ],
          refs: [{ name: 'main', commitId: '9f8e7d6', kind: 'branch' }],
          head: { type: 'branch', target: 'main' },
        },
      },
      steps: [
        {
          id: 'm5-s1',
          instruction: 'Retrocede 2 commits desde HEAD entrando en Detached HEAD',
          hint: 'Usa git checkout HEAD~2 (o HEAD~~ / HEAD^^ / git switch --detach HEAD~2).',
          example: 'git checkout HEAD~2',
          accept: [
            /^git (?:checkout (?:HEAD~2|HEAD~~|HEAD\^\^)|switch --detach HEAD~2)$/,
          ],
          commonMistakes: [
            {
              pattern: /^git switch HEAD~2$/,
              message:
                'git switch requiere --detach para apuntar a un commit directo: git switch --detach HEAD~2 (o git checkout HEAD~2).',
            },
          ],
          output:
            "Note: switching to 'HEAD~2'.\nYou are in 'detached HEAD' state.\nHEAD is now at 1a2b3c4 init: base estable",
          stateUpdate: {
            branch: 'HEAD detached at 1a2b3c4',
            graph: {
              nodes: [
                {
                  id: '1a2b3c4',
                  message: 'init: base estable',
                  lane: 0,
                  col: 0,
                  parents: [],
                  highlight: true,
                },
                {
                  id: '5c4b3a2',
                  message: 'feat: dashboard v2',
                  lane: 0,
                  col: 1,
                  parents: ['1a2b3c4'],
                },
                {
                  id: '9f8e7d6',
                  message: 'docs: actualizar README',
                  lane: 0,
                  col: 2,
                  parents: ['5c4b3a2'],
                },
              ],
              refs: [{ name: 'main', commitId: '9f8e7d6', kind: 'branch' }],
              head: { type: 'detached', target: '1a2b3c4' },
            },
          },
        },
        {
          id: 'm5-s2',
          instruction: "Crea y cámbiate a la rama 'hotfix' desde esa posición segura",
          hint: 'Ejecuta git switch -c hotfix (o git checkout -b hotfix).',
          example: 'git switch -c hotfix',
          accept: [/^git (?:switch -c|checkout -b) hotfix$/],
          output: "Switched to a new branch 'hotfix' (saliendo de Detached HEAD)",
          stateUpdate: {
            branch: 'hotfix',
            branches: ['main', 'exp/pagos', 'hotfix'],
            graph: {
              nodes: [
                { id: '1a2b3c4', message: 'init: base estable', lane: 0, col: 0, parents: [] },
                {
                  id: '5c4b3a2',
                  message: 'feat: dashboard v2',
                  lane: 0,
                  col: 1,
                  parents: ['1a2b3c4'],
                },
                {
                  id: '9f8e7d6',
                  message: 'docs: actualizar README',
                  lane: 0,
                  col: 2,
                  parents: ['5c4b3a2'],
                },
              ],
              refs: [
                { name: 'main', commitId: '9f8e7d6', kind: 'branch' },
                { name: 'hotfix', commitId: '1a2b3c4', kind: 'branch' },
              ],
              head: { type: 'branch', target: 'hotfix' },
            },
          },
        },
        {
          id: 'm5-s3',
          instruction: "Copia el commit 'a1b2c3d' sobre 'hotfix' usando cherry-pick",
          hint: 'Ejecuta git cherry-pick a1b2c3d.',
          example: 'git cherry-pick a1b2c3d',
          accept: [/^git cherry-pick a1b2c3d$/],
          output:
            '[hotfix e4f5a6b] fix: parche crítico (cherry-picked from a1b2c3d)\n 1 file changed, 4 insertions(+), 1 deletion(-)',
          stateUpdate: {
            commits: [
              { hash: 'e4f5a6b', message: 'fix: parche crítico (a1b2c3d)', ref: 'HEAD -> hotfix' },
              { hash: '1a2b3c4', message: 'init: base estable' },
            ],
            graph: {
              nodes: [
                { id: '1a2b3c4', message: 'init: base estable', lane: 0, col: 0, parents: [] },
                {
                  id: '5c4b3a2',
                  message: 'feat: dashboard v2',
                  lane: 0,
                  col: 1,
                  parents: ['1a2b3c4'],
                },
                {
                  id: '9f8e7d6',
                  message: 'docs: actualizar README',
                  lane: 0,
                  col: 2,
                  parents: ['5c4b3a2'],
                },
                {
                  id: 'e4f5a6b',
                  message: 'fix: parche crítico (a1b2c3d)',
                  lane: 1,
                  col: 1,
                  parents: ['1a2b3c4'],
                  highlight: true,
                },
              ],
              refs: [
                { name: 'main', commitId: '9f8e7d6', kind: 'branch' },
                { name: 'hotfix', commitId: 'e4f5a6b', kind: 'branch' },
              ],
              head: { type: 'branch', target: 'hotfix' },
            },
          },
        },
      ],
      successMessage:
        '¡Cirugía limpia! Navegaste con HEAD~2, creaste rama para proteger tu trabajo y trasplantaste el fix con cherry-pick.',
    },
    cheatsheet: [
      {
        category: 'Navegación',
        command: 'git checkout HEAD~2',
        description: 'Mueve HEAD 2 commits atrás en modo Detached HEAD para inspeccionar.',
        example: 'git switch --detach HEAD~2',
      },
      {
        category: 'Cirugía',
        command: 'git cherry-pick <hash>',
        description: 'Copia los cambios de un commit puntual y los aplica en tu rama actual.',
        example: 'git cherry-pick a1b2c3d',
      },
      {
        category: 'Debugging',
        command: 'git blame <archivo>',
        description: 'Muestra autor y commit de cada línea en un archivo.',
        example: 'git blame src/auth.ts',
      },
      {
        category: 'Debugging',
        command: 'git bisect start',
        description: 'Inicia una búsqueda binaria para encontrar el commit que introdujo un bug.',
        example: 'git bisect start && git bisect bad && git bisect good v1.0.0',
      },
    ],
  },
  {
    id: 'module-6',
    title: '6. Rebase y Rebase Interactivo',
    description:
      'Mantén historiales lineales y profesionales reordenando, combinando o editando commits locales antes de compartirlos.',
    lessons: [
      {
        id: 'm6-l1',
        title: '¿Cómo funciona git rebase?',
        content: `Mientras \`git merge\` une dos ramas creando un commit de cruce, **\`git rebase\`** toma los commits de tu rama y los **reaplica uno por uno** sobre la punta actual de otra rama (por ejemplo \`main\`).

\`\`\`bash
Antes (ramas divergentes):          Después de git rebase main:
        C ── D (feature)                              C' ── D' (feature)
       /                                             /
A ── B ── E ── F (main)              A ── B ── E ── F (main)
\`\`\`

Fíjate en las comillas (\`C'\`, \`D'\`): aunque contienen los mismos cambios, **son commits completamente nuevos con hashes distintos** porque su padre cambió de \`B\` a \`F\`.

> **Tip Pro:** Si surge un conflicto durante un rebase, resuélvelo, haz \`git add <archivo>\` y continúa con \`git rebase --continue\` (o cancela todo con \`git rebase --abort\`).`,
      },
      {
        id: 'm6-l2',
        title: 'La Regla de Oro y --force-with-lease',
        content: `> **Regla de Oro de Git:** Nunca hagas rebase sobre commits que ya están en ramas públicas compartidas (\`main\`, \`develop\`) de las que otros compañeros dependen.

Como \`rebase\` reescribe hashes, si ya habías subido tu **rama personal de trabajo** (\`feature/login\`) a tu PR y haces rebase, un \`git push\` normal será rechazado. Para actualizarla necesitas un push forzado, pero **evita \`--force\` a secas**.

Usa siempre **\`git push --force-with-lease\`**:

\`\`\`bash
$ git push --force-with-lease origin feature/login
\`\`\`

La diferencia clave es que \`--force-with-lease\` comprueba que nadie más haya empujado commits nuevos a esa rama remota desde tu último \`fetch\`; si alguien subió algo, aborta en lugar de borrar su trabajo.`,
      },
      {
        id: 'm6-l3',
        title: 'Rebase Interactivo (git rebase -i)',
        content: `Antes de abrir un Pull Request puedes limpiar una cadena de commits desordenados con \`git rebase -i HEAD~3\` (evalúa los últimos 3 commits):

\`\`\`bash
pick b2c3d4e feat: validar email
squash c3d4e5f fix: typo en label
fixup d4e5f6a wip formato
\`\`\`

Acciones principales en el editor:
- **\`pick\` (p):** conserva el commit tal cual.
- **\`reword\` (r):** conserva cambios, pero te deja editar el mensaje.
- **\`squash\` (s):** fusiona el commit con el anterior y combina ambos mensajes.
- **\`fixup\` (f):** igual que \`squash\`, pero descarta el mensaje del commit secundario (ideal para commits de "typo").
- **\`edit\` (e):** pausa el rebase para corregir archivos o partir el commit.
- **\`drop\` (d):** elimina el commit del historial.`,
      },
    ],
    challenge: {
      id: 'm6-challenge',
      description:
        "Inicia un rebase interactivo sobre los últimos 3 commits de 'feature/login' para limpiar tu historial y luego actualiza la rama remota de forma segura con --force-with-lease.",
      initialState: {
        initialized: true,
        cwd: '~/mi-proyecto',
        branch: 'feature/login',
        branches: ['main', 'feature/login'],
        remotes: [
          { name: 'origin', url: 'https://github.com/equipo/mi-proyecto.git' },
        ],
        stagedFiles: [],
        modifiedFiles: [],
        untrackedFiles: [],
        commits: [
          { hash: 'd4e5f6a', message: 'wip: formato', ref: 'HEAD -> feature/login' },
          { hash: 'c3d4e5f', message: 'fix: typo en label' },
          { hash: 'b2c3d4e', message: 'feat: validar email' },
          { hash: 'a1b2c3d', message: 'chore: base', ref: 'main' },
        ],
        tags: [],
        stashes: [],
        graph: {
          nodes: [
            { id: 'a1b2c3d', message: 'chore: base', lane: 0, col: 0, parents: [] },
            {
              id: 'b2c3d4e',
              message: 'feat: validar email',
              lane: 1,
              col: 1,
              parents: ['a1b2c3d'],
            },
            {
              id: 'c3d4e5f',
              message: 'fix: typo en label',
              lane: 1,
              col: 2,
              parents: ['b2c3d4e'],
            },
            {
              id: 'd4e5f6a',
              message: 'wip: formato',
              lane: 1,
              col: 3,
              parents: ['c3d4e5f'],
            },
          ],
          refs: [
            { name: 'main', commitId: 'a1b2c3d', kind: 'branch' },
            { name: 'feature/login', commitId: 'd4e5f6a', kind: 'branch' },
            { name: 'origin/feature/login', commitId: 'd4e5f6a', kind: 'remote' },
          ],
          head: { type: 'branch', target: 'feature/login' },
        },
      },
      steps: [
        {
          id: 'm6-s1',
          instruction: 'Inicia un rebase interactivo evaluando los últimos 3 commits (HEAD~3)',
          hint: 'Usa el flag -i (o --interactive) con HEAD~3: git rebase -i HEAD~3',
          example: 'git rebase -i HEAD~3',
          accept: [/^git rebase (?:-i|--interactive) HEAD~3$/],
          commonMistakes: [
            {
              pattern: /^git rebase HEAD~3$/,
              message:
                'Falta el modo interactivo (-i o --interactive): git rebase -i HEAD~3',
            },
            {
              pattern: /^git rebase (?:-i|--interactive)(?:\s+HEAD(?:~\d*)?)?$/,
              message: 'Evalúa exactamente los últimos 3 commits usando HEAD~3.',
            },
          ],
          output:
            'pick b2c3d4e feat: validar email\nsquash c3d4e5f fix: typo en label\nfixup d4e5f6a wip: formato\n\nSuccessfully rebased and updated refs/heads/feature/login -> e9f0a1b.',
          stateUpdate: {
            commits: [
              {
                hash: 'e9f0a1b',
                message: 'feat: validar email y formulario completo',
                ref: 'HEAD -> feature/login',
              },
              { hash: 'a1b2c3d', message: 'chore: base', ref: 'main' },
            ],
            graph: {
              nodes: [
                { id: 'a1b2c3d', message: 'chore: base', lane: 0, col: 0, parents: [] },
                {
                  id: 'e9f0a1b',
                  message: 'feat: validar email y formulario completo (squashed)',
                  lane: 1,
                  col: 1,
                  parents: ['a1b2c3d'],
                  highlight: true,
                },
              ],
              refs: [
                { name: 'main', commitId: 'a1b2c3d', kind: 'branch' },
                { name: 'feature/login', commitId: 'e9f0a1b', kind: 'branch' },
              ],
              head: { type: 'branch', target: 'feature/login' },
            },
          },
        },
        {
          id: 'm6-s2',
          instruction:
            'Actualiza la rama remota con el historial reescrito de forma segura (--force-with-lease)',
          hint: 'Ejecuta git push --force-with-lease origin feature/login (o git push --force-with-lease).',
          example: 'git push --force-with-lease origin feature/login',
          accept: [
            /^git push --force-with-lease(?:\s+origin(?:\s+feature\/login)?)?$/,
            /^git push origin feature\/login --force-with-lease$/,
          ],
          commonMistakes: [
            {
              pattern: /^git push (?:-f|--force)\b/,
              message:
                'Evita --force (-f) a ciegas porque podría pisar commits ajenos. Usa --force-with-lease.',
            },
            {
              pattern: /^git push(?:\s+origin(?:\s+feature\/login)?)?$/,
              message:
                'Como reescribiste el historial con rebase, Git rechazará un push normal. Usa --force-with-lease.',
            },
          ],
          output:
            'To https://github.com/equipo/mi-proyecto.git\n + d4e5f6a...e9f0a1b feature/login -> feature/login (forced update)',
          stateUpdate: {
            graph: {
              nodes: [
                { id: 'a1b2c3d', message: 'chore: base', lane: 0, col: 0, parents: [] },
                {
                  id: 'e9f0a1b',
                  message: 'feat: validar email y formulario completo (squashed)',
                  lane: 1,
                  col: 1,
                  parents: ['a1b2c3d'],
                  highlight: true,
                },
              ],
              refs: [
                { name: 'main', commitId: 'a1b2c3d', kind: 'branch' },
                { name: 'feature/login', commitId: 'e9f0a1b', kind: 'branch' },
                { name: 'origin/feature/login', commitId: 'e9f0a1b', kind: 'remote' },
              ],
              head: { type: 'branch', target: 'feature/login' },
            },
          },
        },
      ],
      successMessage:
        '¡Historial impecable! Limpiaste 3 commits ruidosos en uno solo y lo subiste sin riesgos usando --force-with-lease.',
    },
    cheatsheet: [
      {
        category: 'Rebase',
        command: 'git rebase <rama>',
        description: 'Reaplica tus commits locales encima de la punta actual de <rama>.',
        example: 'git rebase main',
      },
      {
        category: 'Rebase',
        command: 'git rebase -i HEAD~3',
        description: 'Abre el editor interactivo para reordenar, fusionar (squash/fixup) o editar commits.',
        example: 'git rebase -i HEAD~3',
      },
      {
        category: 'Rebase',
        command: 'git rebase --continue',
        description: 'Continúa un rebase pausado después de resolver conflictos con git add.',
        example: 'git rebase --continue',
      },
      {
        category: 'Rebase',
        command: 'git rebase --abort',
        description: 'Cancela el rebase en curso y restaura la rama tal como estaba antes.',
        example: 'git rebase --abort',
      },
      {
        category: 'Remotos',
        command: 'git push --force-with-lease',
        description: 'Actualiza una rama remota reescrita verificando que nadie más subió cambios.',
        example: 'git push --force-with-lease origin feat/login',
      },
    ],
  },
  {
    id: 'module-7',
    title: '7. Flujo Profesional: Pull Requests y Code Review',
    description:
      'Aplica flujos de equipo reales (GitHub Flow, Trunk-Based), Conventional Commits y buenas prácticas de Pull Requests.',
    lessons: [
      {
        id: 'm7-l1',
        title: 'Estrategias de Ramas: GitHub Flow, Git Flow y Trunk-Based',
        content: `En producción casi nadie trabaja directo sobre \`main\`. Las tres estrategias de ramas más usadas en equipos modernos son:

- **GitHub Flow:** simple y ágil. \`main\` siempre está lista para desplegar; cada tarea nace en una rama corta, se revisa en un **Pull Request** y se fusiona a \`main\`.
- **Trunk-Based Development:** ramas ultra cortas (horas o 1 día) integradas continuamente al tronco (\`main\`), apoyadas en tests automatizados y *feature flags*.
- **Git Flow:** modelo más pesado con ramas permanentes (\`main\`, \`develop\`, \`release/*\`, \`hotfix/*\`), útil cuando mantienes múltiples versiones instalables en paralelo.

> **Nota técnica:** Este flujo colaborativo basado en ramas y Pull Requests se conoce como **GitHub Flow** (o flujo de PRs). No lo confundas con **GitOps**, que es un patrón de infraestructura/CD declarativa (como ArgoCD o Flux) donde Git actúa como fuente de verdad del estado de tus servidores.`,
      },
      {
        id: 'm7-l2',
        title: 'Conventional Commits y Commits Atómicos',
        content: `Un **commit atómico** agrupa un único cambio lógico completo (ni gigante con 40 archivos sin relación, ni roto a medias). Para que humanos y herramientas de CI entiendan cada cambio al instante, se usa **Conventional Commits**:

\`\`\`bash
<tipo>[alcance opcional]: <descripción corta en imperativo>

# Ejemplos reales:
feat(auth): agregar inicio de sesión con Google
fix(carrito): evitar subtotal negativo con cupones
docs: documentar variables de entorno en README
refactor(api): extraer cliente HTTP reutilizable
chore: actualizar dependencias de Vite
feat!: migrar respuestas de API a v2   # '!' indica Breaking Change
\`\`\`

Esto permite generar automáticamente el número de versión (SemVer) y las notas de lanzamiento (Changelog).`,
      },
      {
        id: 'm7-l3',
        title: 'Pull Requests, Code Review y Tipos de Merge',
        content: `Un **Pull Request (PR)** (o *Merge Request* en GitLab) es una solicitud formal para integrar tu rama en \`main\` después de pasar pruebas automatizadas y **Code Review** de tus compañeros.

Al aprobar un PR, las plataformas te dan tres opciones de integración:
1. **Create a merge commit:** conserva todo el historial de la rama tal cual y añade un nodo de unión.
2. **Squash and merge:** colapsa todos los commits del PR en **1 solo commit limpio** en \`main\`. Muy popular en equipos grandes.
3. **Rebase and merge:** reaplica los commits linealmente sobre \`main\` sin commit de fusión.

> **Tip Pro:** Si tu PR recibe correcciones en el Code Review, basta con hacer nuevos commits y \`git push\` en la misma rama: el PR se actualiza automáticamente.`,
      },
    ],
    challenge: {
      id: 'm7-challenge',
      description:
        "Tienes los archivos de perfil preparados en staging desde main. Crea la rama 'feat/perfil', haz commit siguiendo Conventional Commits ('feat: agregar perfil') y publícala al remoto para abrir un PR.",
      initialState: {
        initialized: true,
        cwd: '~/equipo-app',
        branch: 'main',
        branches: ['main'],
        remotes: [
          { name: 'origin', url: 'https://github.com/equipo/equipo-app.git' },
        ],
        stagedFiles: ['src/pages/Perfil.tsx', 'src/styles/perfil.css'],
        modifiedFiles: [],
        untrackedFiles: [],
        commits: [{ hash: '1122334', message: 'chore: base del proyecto', ref: 'HEAD -> main' }],
        tags: [],
        stashes: [],
        graph: {
          nodes: [
            {
              id: '1122334',
              message: 'chore: base del proyecto',
              lane: 0,
              col: 0,
              parents: [],
            },
          ],
          refs: [
            { name: 'main', commitId: '1122334', kind: 'branch' },
            { name: 'origin/main', commitId: '1122334', kind: 'remote' },
          ],
          head: { type: 'branch', target: 'main' },
        },
      },
      steps: [
        {
          id: 'm7-s1',
          instruction: "Crea y cámbiate a la rama 'feat/perfil'",
          hint: 'Usa git switch -c feat/perfil (o git checkout -b feat/perfil).',
          example: 'git switch -c feat/perfil',
          accept: [/^git (?:switch -c|checkout -b) feat\/perfil$/],
          output: "Switched to a new branch 'feat/perfil'",
          stateUpdate: {
            branch: 'feat/perfil',
            branches: ['main', 'feat/perfil'],
            graph: {
              nodes: [
                {
                  id: '1122334',
                  message: 'chore: base del proyecto',
                  lane: 0,
                  col: 0,
                  parents: [],
                },
              ],
              refs: [
                { name: 'main', commitId: '1122334', kind: 'branch' },
                { name: 'origin/main', commitId: '1122334', kind: 'remote' },
                { name: 'feat/perfil', commitId: '1122334', kind: 'branch' },
              ],
              head: { type: 'branch', target: 'feat/perfil' },
            },
          },
        },
        {
          id: 'm7-s2',
          instruction: 'Crea un commit con el mensaje "feat: agregar perfil"',
          hint: 'Ejecuta git commit -m "feat: agregar perfil".',
          example: 'git commit -m "feat: agregar perfil"',
          accept: [
            /^git commit (?:-m|--message)(?:\s+|=)(?:"feat: agregar perfil"|'feat: agregar perfil')$/i,
          ],
          commonMistakes: [
            {
              pattern: /^git commit (?:-m|--message)/,
              message:
                'Usa el formato Conventional Commits exacto pedido: git commit -m "feat: agregar perfil"',
            },
          ],
          output:
            '[feat/perfil 8a9b0c1] feat: agregar perfil\n 2 files changed, 85 insertions(+)',
          stateUpdate: {
            stagedFiles: [],
            commits: [
              { hash: '8a9b0c1', message: 'feat: agregar perfil', ref: 'HEAD -> feat/perfil' },
              { hash: '1122334', message: 'chore: base del proyecto', ref: 'main' },
            ],
            graph: {
              nodes: [
                {
                  id: '1122334',
                  message: 'chore: base del proyecto',
                  lane: 0,
                  col: 0,
                  parents: [],
                },
                {
                  id: '8a9b0c1',
                  message: 'feat: agregar perfil',
                  lane: 1,
                  col: 1,
                  parents: ['1122334'],
                  highlight: true,
                },
              ],
              refs: [
                { name: 'main', commitId: '1122334', kind: 'branch' },
                { name: 'origin/main', commitId: '1122334', kind: 'remote' },
                { name: 'feat/perfil', commitId: '8a9b0c1', kind: 'branch' },
              ],
              head: { type: 'branch', target: 'feat/perfil' },
            },
          },
        },
        {
          id: 'm7-s3',
          instruction: "Sube la rama 'feat/perfil' a 'origin' para abrir tu PR",
          hint: 'Ejecuta git push -u origin feat/perfil (o git push origin feat/perfil).',
          example: 'git push -u origin feat/perfil',
          accept: [
            /^git push (?:-u\s+|--set-upstream\s+)?origin feat\/perfil$/,
          ],
          commonMistakes: [
            {
              pattern: /^git push$/,
              message:
                "La rama 'feat/perfil' todavía no tiene tracking en origin. Ejecuta: git push -u origin feat/perfil",
            },
          ],
          output:
            "Enumerating objects: 5, done.\nTo https://github.com/equipo/equipo-app.git\n * [new branch]      feat/perfil -> feat/perfil\nremote: Create a pull request for 'feat/perfil' on GitHub by visiting:\nremote:   https://github.com/equipo/equipo-app/pull/new/feat/perfil",
          stateUpdate: {
            graph: {
              nodes: [
                {
                  id: '1122334',
                  message: 'chore: base del proyecto',
                  lane: 0,
                  col: 0,
                  parents: [],
                },
                {
                  id: '8a9b0c1',
                  message: 'feat: agregar perfil',
                  lane: 1,
                  col: 1,
                  parents: ['1122334'],
                  highlight: true,
                },
              ],
              refs: [
                { name: 'main', commitId: '1122334', kind: 'branch' },
                { name: 'origin/main', commitId: '1122334', kind: 'remote' },
                { name: 'feat/perfil', commitId: '8a9b0c1', kind: 'branch' },
                { name: 'origin/feat/perfil', commitId: '8a9b0c1', kind: 'remote' },
              ],
              head: { type: 'branch', target: 'feat/perfil' },
            },
          },
        },
      ],
      successMessage:
        '¡Listo para Code Review! Tu rama feat/perfil está publicada con un commit limpio y lista para abrir el PR.',
    },
    cheatsheet: [
      {
        category: 'Flujo PR',
        command: 'git switch -c feat/<nombre>',
        description: 'Abre una rama de funcionalidad siguiendo GitHub Flow.',
        example: 'git switch -c feat/perfil',
      },
      {
        category: 'Commits',
        command: 'git commit -m "feat: <descripción>"',
        description: 'Redacta commits claros bajo el estándar Conventional Commits.',
        example: 'git commit -m "feat: agregar perfil"',
      },
      {
        category: 'Flujo PR',
        command: 'git push -u origin <rama>',
        description: 'Publica la rama en origin para crear el Pull Request en la plataforma.',
        example: 'git push -u origin feat/perfil',
      },
    ],
  },
  {
    id: 'module-8',
    title: '8. Versionado, Tags, git describe y Releases',
    description:
      'Aprende Semantic Versioning (SemVer), etiquetas anotadas vs ligeras, git describe para CI/CD y cómo publicar Releases.',
    lessons: [
      {
        id: 'm8-l1',
        title: 'SemVer y Etiquetas (Tags ligeros vs anotados)',
        content: `Mientras las ramas avanzan con cada commit, un **Tag** es una etiqueta inmutable que congela un punto exacto de la historia como versión oficial. La mayoría de proyectos siguen **Semantic Versioning (SemVer)** con el formato \`MAJOR.MINOR.PATCH\`:

- **MAJOR** (\`2.0.0\`): cambios incompatibles con versiones anteriores (*breaking changes*).
- **MINOR** (\`1.3.0\`): nuevas funcionalidades compatibles hacia atrás.
- **PATCH** (\`1.2.4\`): corrección de bugs compatibles.

Existen dos tipos de tags en Git:
1. **Ligeros:** solo un apuntador rápido (sin autor ni fecha propia), útiles de forma temporal en local.
2. **Anotados (\`-a\`):** objetos completos con autor, fecha, mensaje e incluso firma GPG. **Son el estándar para lanzamientos.**

\`\`\`bash
$ git tag v1.0.0-temp                            # tag ligero
$ git tag -a v1.0.0 -m "Primera versión estable" # tag anotado
$ git push origin v1.0.0                         # un push normal NO sube tags
\`\`\``,
      },
      {
        id: 'm8-l2',
        title: 'git describe para Builds y CI/CD',
        content: `**\`git describe\`** busca el tag más reciente alcanzable desde tu commit actual y genera un identificador legible para nombrar compilaciones o imágenes Docker en CI/CD:

\`\`\`bash
$ git describe
v1.0.0-3-ga1b2c3d
\`\`\`

¿Qué significa cada parte de \`v1.0.0-3-ga1b2c3d\`?
- \`v1.0.0\`: último tag alcanzado hacia atrás.
- \`3\`: cantidad de commits hechos después de ese tag.
- \`ga1b2c3d\`: la \`g\` indica Git, seguida del hash corto actual (\`a1b2c3d\`).

> **Regla de Oro:** Por defecto, \`git describe\` **ignora tags ligeros** y solo reconoce tags anotados. Si necesitas incluir tags ligeros en la búsqueda, debes pasar \`git describe --tags\`.`,
      },
      {
        id: 'm8-l3',
        title: 'De Tags a Releases en GitHub/GitLab',
        content: `Cuando empujas un tag anotado con \`git push origin v2.0.0\` o \`git push --tags\`, las plataformas como GitHub o GitLab te permiten convertir ese tag en un **Release** oficial.

Un Release envuelve al tag con todo lo que necesitan usuarios y pipelines de despliegue:
- **Changelog / Notas de la versión:** resumen de \`feat\` y \`fix\` incluidos desde el tag anterior.
- **Artefactos binarios adjuntos:** instaladores (\`.exe\`, \`.dmg\`), paquetes (\`.apk\`, \`.whl\`) o bundles compilados.
- **Código fuente archivado:** snapshots automáticos en \`.zip\` y \`.tar.gz\`.

\`\`\`bash
$ git tag -a v2.0.0 -m "Lanzamiento v2.0.0"
$ git push origin v2.0.0
\`\`\``,
      },
    ],
    challenge: {
      id: 'm8-challenge',
      description:
        "Crea el tag anotado 'v2.0.0' con el mensaje 'Lanzamiento', comprueba cómo lo reporta git describe y sube el tag al servidor remoto.",
      initialState: {
        initialized: true,
        cwd: '~/release-app',
        branch: 'main',
        branches: ['main'],
        remotes: [
          { name: 'origin', url: 'https://github.com/equipo/release-app.git' },
        ],
        stagedFiles: [],
        modifiedFiles: [],
        untrackedFiles: [],
        commits: [
          { hash: '7c8d9e0', message: 'chore: preparar v2.0.0', ref: 'HEAD -> main' },
          { hash: '4b5c6d7', message: 'feat: soporte multiidioma' },
          { hash: '1a2b3c4', message: 'feat: release v1.0.0' },
        ],
        tags: [
          { name: 'v1.0.0', annotated: true, message: 'Primera versión estable' },
        ],
        stashes: [],
        graph: {
          nodes: [
            { id: '1a2b3c4', message: 'feat: release v1.0.0', lane: 0, col: 0, parents: [] },
            {
              id: '4b5c6d7',
              message: 'feat: soporte multiidioma',
              lane: 0,
              col: 1,
              parents: ['1a2b3c4'],
            },
            {
              id: '7c8d9e0',
              message: 'chore: preparar v2.0.0',
              lane: 0,
              col: 2,
              parents: ['4b5c6d7'],
            },
          ],
          refs: [
            { name: 'v1.0.0', commitId: '1a2b3c4', kind: 'tag' },
            { name: 'main', commitId: '7c8d9e0', kind: 'branch' },
          ],
          head: { type: 'branch', target: 'main' },
        },
      },
      steps: [
        {
          id: 'm8-s1',
          instruction: "Crea un tag anotado llamado 'v2.0.0' con el mensaje 'Lanzamiento'",
          hint: 'Usa -a para hacerlo anotado y -m para el mensaje: git tag -a v2.0.0 -m "Lanzamiento"',
          example: 'git tag -a v2.0.0 -m "Lanzamiento"',
          accept: [
            /^git tag -a v2\.0\.0 -m (?:"lanzamiento"|'lanzamiento'|lanzamiento)$/i,
            /^git tag -m (?:"lanzamiento"|'lanzamiento'|lanzamiento) -a v2\.0\.0$/i,
          ],
          commonMistakes: [
            {
              pattern: /^git tag v2\.0\.0$/,
              message:
                'Eso crea un tag ligero (que git describe ignora por defecto). Usa -a y -m: git tag -a v2.0.0 -m "Lanzamiento"',
            },
            {
              pattern: /^git tag -a v2\.0\.0$/,
              message: 'Falta indicar el mensaje del tag anotado con -m "Lanzamiento".',
            },
          ],
          output: '[OK] Tag anotado "v2.0.0" creado en 7c8d9e0 ("Lanzamiento").',
          stateUpdate: {
            tags: [
              { name: 'v1.0.0', annotated: true, message: 'Primera versión estable' },
              { name: 'v2.0.0', annotated: true, message: 'Lanzamiento' },
            ],
            graph: {
              nodes: [
                { id: '1a2b3c4', message: 'feat: release v1.0.0', lane: 0, col: 0, parents: [] },
                {
                  id: '4b5c6d7',
                  message: 'feat: soporte multiidioma',
                  lane: 0,
                  col: 1,
                  parents: ['1a2b3c4'],
                },
                {
                  id: '7c8d9e0',
                  message: 'chore: preparar v2.0.0',
                  lane: 0,
                  col: 2,
                  parents: ['4b5c6d7'],
                  highlight: true,
                },
              ],
              refs: [
                { name: 'v1.0.0', commitId: '1a2b3c4', kind: 'tag' },
                { name: 'v2.0.0', commitId: '7c8d9e0', kind: 'tag' },
                { name: 'main', commitId: '7c8d9e0', kind: 'branch' },
              ],
              head: { type: 'branch', target: 'main' },
            },
          },
        },
        {
          id: 'm8-s2',
          instruction: 'Inspecciona el identificador legible de versión con git describe',
          hint: 'Ejecuta git describe (como es un tag anotado lo detectará automáticamente).',
          example: 'git describe',
          accept: [/^git describe(?:\s+--tags)?$/],
          output: 'v2.0.0',
        },
        {
          id: 'm8-s3',
          instruction: 'Publica tus tags en el repositorio remoto',
          hint: 'Ejecuta git push origin v2.0.0 (o git push --tags / git push origin --tags).',
          example: 'git push --tags',
          accept: [/^git push (?:--tags|origin --tags|origin v2\.0\.0)$/],
          commonMistakes: [
            {
              pattern: /^git push(?:\s+origin(?:\s+main)?)?$/,
              message:
                'Un git push normal no envía tags al servidor. Usa: git push --tags (o git push origin v2.0.0).',
            },
          ],
          output:
            'Enumerating objects: 1, done.\nTo https://github.com/equipo/release-app.git\n * [new tag]         v2.0.0 -> v2.0.0',
        },
      ],
      successMessage:
        '¡Lanzamiento completado! Has dominado todo el ciclo de Git desde tu primer commit hasta publicar Releases.',
    },
    cheatsheet: [
      {
        category: 'Tags',
        command: 'git tag -a v1.0.0 -m "<mensaje>"',
        description: 'Crea un tag anotado con autor, fecha y mensaje para marcar un release.',
        example: 'git tag -a v2.0.0 -m "Lanzamiento"',
      },
      {
        category: 'Tags',
        command: 'git tag',
        description: 'Lista todas las etiquetas registradas en el repositorio.',
        example: 'git tag -l "v2.*"',
      },
      {
        category: 'Versionado',
        command: 'git describe',
        description: 'Describe el commit actual usando el último tag anotado alcanzable.',
        example: 'git describe',
      },
      {
        category: 'Versionado',
        command: 'git describe --tags',
        description: 'Describe el commit actual incluyendo también tags ligeros.',
        example: 'git describe --tags',
      },
      {
        category: 'Tags',
        command: 'git push origin <tag>',
        description: 'Sube una etiqueta específica al servidor remoto.',
        example: 'git push origin v2.0.0',
      },
      {
        category: 'Tags',
        command: 'git push --tags',
        description: 'Envía de golpe todas las etiquetas locales que faltan en el remoto.',
        example: 'git push --tags',
      },
    ],
  },
];
