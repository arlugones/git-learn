import type { Module } from '../types';

export const part1Modules: Module[] = [
  {
    id: 'module-1',
    title: '1. Fundamentos y las 3 Áreas de Git',
    description:
      'Domina las bases reales: Working Directory, Staging Area, .gitignore, commits limpios e inspección con diff y log.',
    lessons: [
      {
        id: 'm1-l1',
        title: '¿Qué es Git? Instantáneas y las 3 Áreas',
        content: `Olvídate de carpetas llamadas \`proyecto_final_v3_este_si\`. **Git** es un sistema de control de versiones distribuido que guarda **instantáneas (snapshots)** completas de tu proyecto cada vez que haces un commit, en lugar de guardar copias duplicadas a ciegas.

Para entender Git de verdad, tienes que imaginar **tres zonas** por las que viaja tu código:

\`\`\`bash
[ Working Directory ]  ──(git add)──▶  [ Staging Area / Index ]  ──(git commit)──▶  [ .git Repository ]
  (tus archivos hoy)                   (la foto que vas a tomar)                  (historial seguro)
\`\`\`

Antes de crear tu primer commit en una máquina nueva, configura tu identidad una sola vez:

\`\`\`bash
$ git config --global user.name "Tu Nombre"
$ git config --global user.email "tu@correo.dev"
$ git config --global init.defaultBranch main
\`\`\`

> **Tip Pro:** Usar \`init.defaultBranch main\` hace que cada repo nuevo nazca con la rama \`main\` en lugar de \`master\`, alineado con el estándar moderno.`,
      },
      {
        id: 'm1-l2',
        title: 'Tu Primer Repositorio y .gitignore',
        content: `Para convertir una carpeta normal en un repositorio Git ejecutas \`git init\`. Esto crea una carpeta oculta \`.git/\` donde vive toda la base de datos de versiones.

El ciclo diario de trabajo sigue tres pasos:
1. Revisas qué cambió con \`git status\`.
2. Pasas cambios al **Staging Area** con \`git add <archivo>\` o \`git add .\`.
3. Guardas el snapshot con \`git commit -m "Mensaje claro"\`.

\`\`\`bash
$ git status
On branch main
Untracked files:
  index.html
  app.js

$ git add .
$ git commit -m "Inicial"
[main (root-commit) f3a1b2c] Inicial
 2 files changed, 38 insertions(+)
\`\`\`

No todo debe subirse a Git. Dependencias pesadas o secretos se excluyen creando un archivo \`.gitignore\` en la raíz:

\`\`\`bash
# .gitignore
node_modules/
dist/
.env
*.log
\`\`\`

> **Regla de Oro:** Nunca hagas commit de archivos \`.env\`, claves API o \`node_modules/\`. Si una contraseña entra al historial, queda grabada en cada clon del proyecto.`,
      },
      {
        id: 'm1-l3',
        title: 'Inspeccionando Cambios: diff y log',
        content: `Antes de confirmar un commit conviene revisar línea por línea qué vas a guardar. Ahí brillan \`git diff\` y \`git log\`:

- \`git diff\`: muestra diferencias en el **Working Directory** que aún no están en staging.
- \`git diff --staged\`: muestra exactamente qué está listo en el **Staging Area** para el próximo commit.
- \`git log --oneline --graph\`: resume el historial con el hash corto SHA-1 (ej. \`f3a1b2c\`) y la topología de ramas.

\`\`\`bash
$ git diff
- const port = 3000;
+ const port = process.env.PORT || 3000;

$ git log --oneline --graph
* f3a1b2c (HEAD -> main) Inicial
\`\`\`

> **Tip Pro:** Ejecuta \`git diff --staged\` justo antes de \`git commit\` para cazar \`console.log\` olvidados o cambios accidentales.`,
      },
    ],
    challenge: {
      id: 'm1-challenge',
      description:
        'Inicializa un repositorio Git en la carpeta actual, prepara todos los archivos en el staging area y crea tu primer commit con el mensaje "Inicial".',
      initialState: {
        initialized: false,
        cwd: '~/mi-proyecto',
        branch: '',
        branches: [],
        remotes: [],
        stagedFiles: [],
        modifiedFiles: [],
        untrackedFiles: ['README.md', 'index.html', 'app.js', '.gitignore'],
        commits: [],
        tags: [],
        stashes: [],
        graph: {
          nodes: [],
          refs: [],
          head: null,
        },
      },
      steps: [
        {
          id: 'm1-s1',
          instruction: 'Inicializa un nuevo repositorio Git en el directorio actual',
          hint: 'Usa git init (también puedes usar git init -b main).',
          example: 'git init',
          accept: [
            /^git init(?:\s+(?:\.|-b\s+\S+|--initial-branch(?:=|\s+)\S+))?$/,
          ],
          output:
            'Initialized empty Git repository in /home/dev/mi-proyecto/.git/',
          stateUpdate: {
            initialized: true,
            branch: 'main',
            branches: ['main'],
            graph: {
              nodes: [],
              refs: [],
              head: { type: 'branch', target: 'main' },
            },
          },
        },
        {
          id: 'm1-s2',
          instruction: 'Añade todos los archivos al área de preparación (staging)',
          hint: 'Usa git add . (o git add -A / git add --all).',
          example: 'git add .',
          accept: [/^git add (?:\.|-A|--all|\*)$/],
          commonMistakes: [
            {
              pattern: /^git add$/,
              message:
                'Debes indicar qué archivos preparar. Para añadir todo usa: git add .',
            },
          ],
          output:
            '[OK] Archivos preparados en staging: README.md, index.html, app.js, .gitignore',
          stateUpdate: {
            stagedFiles: ['README.md', 'index.html', 'app.js', '.gitignore'],
            untrackedFiles: [],
          },
        },
        {
          id: 'm1-s3',
          instruction: 'Crea el primer commit con el mensaje "Inicial"',
          hint: 'Ejecuta git commit -m "Inicial" (con comillas dobles o simples).',
          example: 'git commit -m "Inicial"',
          accept: [
            /^git commit (?:-m|--message)(?:\s+|=)(?:"inicial"|'inicial'|inicial)$/i,
          ],
          commonMistakes: [
            {
              pattern: /^git commit$/,
              message:
                'Te falta el flag -m con el mensaje del commit. Prueba: git commit -m "Inicial"',
            },
            {
              pattern: /^git commit (?:-m|--message)/,
              message:
                'Este reto espera exactamente el mensaje "Inicial": git commit -m "Inicial"',
            },
          ],
          output:
            '[main (root-commit) f3a1b2c] Inicial\n 4 files changed, 54 insertions(+)\n create mode 100644 .gitignore\n create mode 100644 README.md\n create mode 100644 app.js\n create mode 100644 index.html',
          stateUpdate: {
            stagedFiles: [],
            commits: [
              { hash: 'f3a1b2c', message: 'Inicial', ref: 'HEAD -> main' },
            ],
            graph: {
              nodes: [
                {
                  id: 'f3a1b2c',
                  message: 'Inicial',
                  lane: 0,
                  col: 0,
                  parents: [],
                  highlight: true,
                },
              ],
              refs: [{ name: 'main', commitId: 'f3a1b2c', kind: 'branch' }],
              head: { type: 'branch', target: 'main' },
            },
          },
        },
      ],
      successMessage:
        '¡Primer repo en marcha! Ya sabes mover cambios por las 3 áreas de Git.',
    },
    cheatsheet: [
      {
        category: 'Configuración',
        command: 'git config --global user.name "<nombre>"',
        description: 'Configura tu nombre de autor para todos tus repositorios.',
        example: 'git config --global user.name "Ada Lovelace"',
      },
      {
        category: 'Fundamentos',
        command: 'git init',
        description: 'Inicializa un nuevo repositorio Git en la carpeta actual.',
        example: 'git init -b main',
      },
      {
        category: 'Inspección',
        command: 'git status',
        description: 'Muestra rama actual, archivos preparados, modificados y sin seguimiento.',
        example: 'git status -s',
      },
      {
        category: 'Staging',
        command: 'git add .',
        description: 'Mueve todos los cambios del directorio actual al Staging Area.',
        example: 'git add src/app.ts',
      },
      {
        category: 'Commits',
        command: 'git commit -m "<mensaje>"',
        description: 'Guarda una nueva instantánea permanente con lo que hay en staging.',
        example: 'git commit -m "Inicial"',
      },
      {
        category: 'Inspección',
        command: 'git diff [--staged]',
        description: 'Muestra cambios línea por línea sin preparar (o ya en staging).',
        example: 'git diff --staged',
      },
      {
        category: 'Inspección',
        command: 'git log --oneline --graph',
        description: 'Lista el historial compacto de commits con gráfico ASCII de ramas.',
        example: 'git log --oneline --graph -n 10',
      },
    ],
  },
  {
    id: 'module-2',
    title: '2. Ramas y Fusiones (Branching & Merge)',
    description:
      'Aísla funcionalidades en ramas ligeras, entiende Fast-Forward vs 3-Way Merge y resuelve conflictos sin miedo.',
    lessons: [
      {
        id: 'm2-l1',
        title: 'Ramas bajo el capó y git switch',
        content: `En Git, una **rama (branch)** no duplica carpetas: es simplemente un **puntero ligero de 41 bytes** que apunta a un commit específico y avanza automáticamente cuando haces un commit nuevo en ella.

Desde Git 2.23 existe \`git switch\`, pensado exclusivamente para moverte entre ramas sin la ambigüedad del antiguo \`git checkout\`:

\`\`\`bash
$ git branch                  # lista tus ramas locales
* main

$ git switch -c feature/ui    # crea 'feature/ui' y salta a ella en 1 paso
Switched to a new branch 'feature/ui'

$ git switch main             # regresa a main
$ git branch -d feature/ui    # borra la rama una vez fusionada (-D fuerza borrado)
\`\`\`

> **Tip Pro:** Usa nombres descriptivos con prefijo como \`feat/login\`, \`fix/carrito\` o \`docs/readme\` para que cualquiera entienda qué hace la rama de un vistazo.`,
      },
      {
        id: 'm2-l2',
        title: 'Fast-Forward vs 3-Way Merge',
        content: `Cuando ejecutas \`git merge <rama>\` desde \`main\`, Git decide automáticamente entre dos estrategias:

**1. Fast-Forward (avance rápido):** Si \`main\` no recibió commits nuevos mientras trabajabas en \`feature\`, Git solo mueve el puntero de \`main\` hacia adelante. Historial 100% lineal.

\`\`\`bash
Antes:   A ── B (main) ── C ── D (feature)
Después: A ── B ── C ── D (main, feature)
\`\`\`

**2. 3-Way Merge (fusión a tres vías):** Si \`main\` y \`feature\` divergieron, Git crea un **merge commit** especial con **dos padres** que une ambos caminos. También puedes forzar este commit con \`git merge --no-ff feature\` para conservar registro de que existió esa rama.

\`\`\`bash
         C ── D (feature)
        /      \\
A ── B ── E ──── M (main)   <-- M tiene 2 padres: E y D
\`\`\``,
      },
      {
        id: 'm2-l3',
        title: 'Resolución de Conflictos paso a paso',
        content: `Un **conflicto de fusión** ocurre cuando dos ramas modificaron exactamente las mismas líneas del mismo archivo (o una borró un archivo que la otra editó). Git pausa el merge y escribe marcadores explícitos dentro del archivo:

\`\`\`bash
<<<<<<< HEAD
const apiTimeout = 5000;
=======
const apiTimeout = 8000;
>>>>>>> feature
\`\`\`

- Entre \`<<<<<<< HEAD\` y \`=======\` está lo que tenías en tu rama actual.
- Entre \`=======\` y \`>>>>>>> feature\` está lo que viene de la rama entrante.

Para resolverlo:
1. Edita el archivo dejando el código correcto y **borra las 3 líneas de marcadores** (\`<<<<<<<\`, \`=======\`, \`>>>>>>>\`).
2. Marca el archivo como resuelto con \`git add <archivo>\`.
3. Completa la fusión con \`git commit\`.

> **Tip Pro:** Si abriste un merge lleno de conflictos y prefieres abortar todo para revisar con calma, ejecuta \`git merge --abort\` y volverás al estado exacto previo.`,
      },
    ],
    challenge: {
      id: 'm2-challenge',
      description:
        "Crea la rama 'feature', cámbiate a ella (puedes hacerlo en 1 paso con switch -c), vuelve a 'main' y fusiona 'feature' dentro de 'main'.",
      initialState: {
        initialized: true,
        cwd: '~/mi-proyecto',
        branch: 'main',
        branches: ['main'],
        remotes: [],
        stagedFiles: [],
        modifiedFiles: [],
        untrackedFiles: [],
        commits: [
          { hash: 'c4d5e6f', message: 'feat: configuración base', ref: 'HEAD -> main' },
        ],
        tags: [],
        stashes: [],
        graph: {
          nodes: [
            {
              id: 'c4d5e6f',
              message: 'feat: configuración base',
              lane: 0,
              col: 0,
              parents: [],
            },
          ],
          refs: [{ name: 'main', commitId: 'c4d5e6f', kind: 'branch' }],
          head: { type: 'branch', target: 'main' },
        },
      },
      steps: [
        {
          id: 'm2-s1',
          instruction: "Crea la rama 'feature'",
          hint: 'Usa git branch feature (o crea y cambia en un paso con git switch -c feature).',
          example: 'git branch feature',
          accept: [/^git branch feature$/],
          output: "[OK] Rama 'feature' creada apuntando a c4d5e6f.",
          stateUpdate: {
            branches: ['main', 'feature'],
            graph: {
              nodes: [
                {
                  id: 'c4d5e6f',
                  message: 'feat: configuración base',
                  lane: 0,
                  col: 0,
                  parents: [],
                },
              ],
              refs: [
                { name: 'main', commitId: 'c4d5e6f', kind: 'branch' },
                { name: 'feature', commitId: 'c4d5e6f', kind: 'branch' },
              ],
              head: { type: 'branch', target: 'main' },
            },
          },
        },
        {
          id: 'm2-s2',
          instruction: "Cámbiate a la rama 'feature'",
          hint: 'Usa git switch feature (o git checkout feature).',
          example: 'git switch feature',
          accept: [/^git (?:switch|checkout) feature$/],
          output: "Switched to branch 'feature' (trabajo simulado en feature: commit d7e8f9a listo)",
          stateUpdate: {
            branch: 'feature',
            commits: [
              { hash: 'd7e8f9a', message: 'feat: módulo feature', ref: 'HEAD -> feature' },
              { hash: 'c4d5e6f', message: 'feat: configuración base', ref: 'main' },
            ],
            graph: {
              nodes: [
                {
                  id: 'c4d5e6f',
                  message: 'feat: configuración base',
                  lane: 0,
                  col: 0,
                  parents: [],
                },
                {
                  id: 'd7e8f9a',
                  message: 'feat: módulo feature',
                  lane: 1,
                  col: 1,
                  parents: ['c4d5e6f'],
                  highlight: true,
                },
              ],
              refs: [
                { name: 'main', commitId: 'c4d5e6f', kind: 'branch' },
                { name: 'feature', commitId: 'd7e8f9a', kind: 'branch' },
              ],
              head: { type: 'branch', target: 'feature' },
            },
          },
        },
        {
          id: 'm2-s3',
          instruction: "Vuelve a la rama 'main' para recibir la fusión",
          hint: 'Ejecuta git switch main (o git checkout main).',
          example: 'git switch main',
          accept: [/^git (?:switch|checkout) main$/],
          output: "Switched to branch 'main'",
          stateUpdate: {
            branch: 'main',
            graph: {
              nodes: [
                {
                  id: 'c4d5e6f',
                  message: 'feat: configuración base',
                  lane: 0,
                  col: 0,
                  parents: [],
                },
                {
                  id: 'd7e8f9a',
                  message: 'feat: módulo feature',
                  lane: 1,
                  col: 1,
                  parents: ['c4d5e6f'],
                },
              ],
              refs: [
                { name: 'main', commitId: 'c4d5e6f', kind: 'branch' },
                { name: 'feature', commitId: 'd7e8f9a', kind: 'branch' },
              ],
              head: { type: 'branch', target: 'main' },
            },
          },
        },
        {
          id: 'm2-s4',
          instruction: "Fusiona 'feature' dentro de 'main'",
          hint: 'Estando en main, ejecuta git merge feature.',
          example: 'git merge feature',
          accept: [/^git merge (?:--no-ff\s+)?feature$/],
          commonMistakes: [
            {
              pattern: /^git merge main$/,
              message:
                "Ya estás en 'main'. Indica la rama que quieres traer hacia acá: git merge feature",
            },
          ],
          output:
            "Merge made by the 'ort' strategy.\n feature -> main integrados en el merge commit 9a7b8c1.",
          stateUpdate: {
            commits: [
              { hash: '9a7b8c1', message: "Merge branch 'feature' into main", ref: 'HEAD -> main' },
              { hash: 'd7e8f9a', message: 'feat: módulo feature', ref: 'feature' },
              { hash: 'c4d5e6f', message: 'feat: configuración base' },
            ],
            graph: {
              nodes: [
                {
                  id: 'c4d5e6f',
                  message: 'feat: configuración base',
                  lane: 0,
                  col: 0,
                  parents: [],
                },
                {
                  id: 'd7e8f9a',
                  message: 'feat: módulo feature',
                  lane: 1,
                  col: 1,
                  parents: ['c4d5e6f'],
                },
                {
                  id: '9a7b8c1',
                  message: "Merge branch 'feature' into main",
                  lane: 0,
                  col: 2,
                  parents: ['c4d5e6f', 'd7e8f9a'],
                  highlight: true,
                },
              ],
              refs: [
                { name: 'main', commitId: '9a7b8c1', kind: 'branch' },
                { name: 'feature', commitId: 'd7e8f9a', kind: 'branch' },
              ],
              head: { type: 'branch', target: 'main' },
            },
          },
        },
      ],
      shortcuts: [
        {
          fromStep: 0,
          coversSteps: 2,
          accept: [/^git (?:switch -c|checkout -b) feature$/],
          output:
            "Switched to a new branch 'feature' (creada y activada en un solo paso; commit d7e8f9a simulado)",
          stateUpdate: {
            branch: 'feature',
            branches: ['main', 'feature'],
            commits: [
              { hash: 'd7e8f9a', message: 'feat: módulo feature', ref: 'HEAD -> feature' },
              { hash: 'c4d5e6f', message: 'feat: configuración base', ref: 'main' },
            ],
            graph: {
              nodes: [
                {
                  id: 'c4d5e6f',
                  message: 'feat: configuración base',
                  lane: 0,
                  col: 0,
                  parents: [],
                },
                {
                  id: 'd7e8f9a',
                  message: 'feat: módulo feature',
                  lane: 1,
                  col: 1,
                  parents: ['c4d5e6f'],
                  highlight: true,
                },
              ],
              refs: [
                { name: 'main', commitId: 'c4d5e6f', kind: 'branch' },
                { name: 'feature', commitId: 'd7e8f9a', kind: 'branch' },
              ],
              head: { type: 'branch', target: 'feature' },
            },
          },
        },
      ],
      successMessage:
        '¡Dominado! Creaste ramas paralelas, navegaste entre ellas y cerraste el flujo con un merge limpio.',
    },
    cheatsheet: [
      {
        category: 'Ramas',
        command: 'git branch',
        description: 'Lista todas las ramas locales y resalta la rama activa con *.',
        example: 'git branch -a',
      },
      {
        category: 'Ramas',
        command: 'git switch -c <rama>',
        description: 'Crea una nueva rama y cambia a ella en un único comando.',
        example: 'git switch -c feat/login',
      },
      {
        category: 'Ramas',
        command: 'git switch <rama>',
        description: 'Cambia de forma segura a una rama existente.',
        example: 'git switch main',
      },
      {
        category: 'Fusiones',
        command: 'git merge <rama>',
        description: 'Integra los cambios de <rama> dentro de la rama en la que estás parado.',
        example: 'git merge --no-ff feat/login',
      },
      {
        category: 'Fusiones',
        command: 'git merge --abort',
        description: 'Cancela una fusión con conflictos y restaura el estado anterior.',
        example: 'git merge --abort',
      },
      {
        category: 'Ramas',
        command: 'git branch -d <rama>',
        description: 'Elimina una rama local que ya fue fusionada.',
        example: 'git branch -d feat/login',
      },
    ],
  },
  {
    id: 'module-3',
    title: '3. Deshacer Cambios y Red de Seguridad',
    description:
      'Aprende a corregir errores paso a paso: desde descartar un archivo editado hasta rescatar commits perdidos.',
    lessons: [
      {
        id: 'm3-l1',
        title: 'Antes del commit: deshacer con git restore',
        content: `Si todavía **no has hecho commit**, deshacer cambios es directo y se conecta con las zonas del Módulo 1: tu **Working Directory** (lo que editas) y tu **Staging Area** (lo que preparaste con \`git add\`).

### Caso 1: Metí un archivo al Staging por error

Por ejemplo, ejecutaste \`git add .\` y sin querer incluiste \`.env\`. Quieres sacarlo de la foto, pero **sin borrar** tus cambios del archivo:

\`\`\`bash
$ git restore --staged .env
\`\`\`

El archivo vuelve a estar solo en tu Working Directory, intacto en disco.

### Caso 2: Arruiné un archivo y quiero empezar de cero

Editaste \`app.ts\`, probaste algo que no funcionó y quieres devolver ese archivo exactamente al estado del último commit:

\`\`\`bash
$ git restore app.ts
\`\`\`

\`\`\`bash
Staging Area  ──(git restore --staged .env)──▶  Working Directory (conserva tus edits)
Working Dir   ──(git restore app.ts)─────────▶  Último commit     (descarta tus edits)
\`\`\`

> **Regla de Oro:** \`git restore app.ts\` borra tus ediciones no guardadas en disco y **no se puede deshacer**. Úsalo solo cuando estés seguro de descartar esos cambios.`,
      },
      {
        id: 'm3-l2',
        title: 'Guardar sin hacer commit: git stash',
        content: `Imagina que estás programando un formulario a medias y un compañero te pide revisar otra rama con urgencia. Todavía no quieres hacer un commit incompleto solo para cambiar de rama.

Para eso existe **\`git stash\`**: funciona como un **cajón temporal** (una pila donde lo último que guardas es lo primero que sale).

### Flujo real en 3 pasos

1. Guardas tu trabajo pendiente y dejas tu directorio limpio:

\`\`\`bash
$ git stash push -m "avance formulario"
Saved working directory and index state On feat/ui: avance formulario
\`\`\`

2. Cambias a la otra rama, revisas o arreglas lo urgente y vuelves a tu rama.
3. Sacas tus cambios del cajón para seguir donde los dejaste:

\`\`\`bash
$ git stash pop
\`\`\`

### Comandos útiles del cajón

- \`git stash list\`: muestra todo lo que tienes guardado en el cajón (\`stash@{0}\`, \`stash@{1}\`...).
- \`git stash pop\`: aplica el último stash y **lo saca** de la lista.
- \`git stash apply\`: aplica los cambios pero **mantiene una copia** guardada en el stash.
- \`git stash drop\`: elimina el último stash sin aplicarlo.`,
      },
      {
        id: 'm3-l3',
        title: 'Corregir o deshacer commits locales (--amend y reset)',
        content: `Cuando el error **ya quedó guardado en un commit** (pero todavía está solo en tu computadora), tienes dos herramientas según qué quieras corregir.

Antes, un atajo que usarás mucho: **\`HEAD\`** es el commit donde estás parado ahora, así que **\`HEAD~1\`** significa simplemente **"un commit atrás"**.

### Opción rápida: corregir el último commit (--amend)

¿Hiciste commit con un error en el mensaje o olvidaste añadir un archivo pequeño? Enmiéndalo sin crear otro commit extra:

\`\`\`bash
$ git add archivo-olvidado.ts
$ git commit --amend -m "feat: agregar validación completa"
\`\`\`

### Retroceder commits con git reset

\`git reset\` mueve tu rama hacia atrás (por ejemplo a \`HEAD~1\`). Elige uno de sus tres modos según qué quieras conservar:

- **\`--soft\` (el más suave):** deshace el commit, pero deja tus archivos **listos en Staging** para volver a hacer commit al instante.
- **\`--mixed\` (el modo por defecto):** deshace el commit y saca los cambios al **Working Directory** (tu código sigue en disco para editarlo).
- **\`--hard\` (borrón total):** deshace el commit **y borra los cambios** del Staging y de tu disco.

\`\`\`bash
git reset --soft  HEAD~1  ──▶  Retrocede rama · Código queda en Staging
git reset --mixed HEAD~1  ──▶  Retrocede rama · Código queda en disco (Working Dir)
git reset --hard  HEAD~1  ──▶  Retrocede rama · Borra los cambios del disco
\`\`\`

> **Regla de Oro:** Tanto \`--amend\` como \`reset\` reescriben el pasado. Úsalos únicamente con commits que todavía viven solo en tu PC.`,
      },
      {
        id: 'm3-l4',
        title: 'Deshacer sin borrar historia: git revert',
        content: `¿Qué pasa si descubres un fallo en un commit que **ya compartiste con tu equipo** (por ejemplo en \`main\`, como veremos en el Módulo 4)?

Si borras ese commit con \`git reset\`, el historial de tu computadora dejará de coincidir con el del resto del equipo y provocará conflictos al sincronizar.

Para esos casos existe **\`git revert <hash>\`**: en lugar de borrar el pasado, crea un **commit nuevo** que aplica exactamente los cambios opuestos para anular el error.

\`\`\`bash
$ git revert a1b2c3d
[main e8d9f01] Revert "feat: cambiar tarifa"
\`\`\`

### Reset vs Revert de un vistazo

\`\`\`bash
Historial inicial:     A ── B ── C (main)

Con git reset --hard:  A ── B (main)          <-- C desaparece de la rama
Con git revert C:      A ── B ── C ── C' (main) <-- C' anula a C sin borrar nada
\`\`\`

> **Regla práctica:** ¿El commit está solo en tu PC? Puedes usar \`git reset\`. ¿Ya lo subiste o lo tiene otra persona? Usa siempre \`git revert\`.`,
      },
      {
        id: 'm3-l5',
        title: 'Tu caja negra de emergencia: git reflog',
        content: `Ejecutaste \`git reset --hard\` por error y ves que tu último commit desapareció de \`git log\`. Tranquilo: Git casi nunca destruye commits confirmados al instante.

Mientras \`git log\` muestra la historia oficial de tu rama, **\`git reflog\`** funciona como la **caja negra de un avión**: anota localmente cada movimiento de \`HEAD\` en tu computadora (commits, resets, cambios de rama) durante unos 30 a 90 días.

### Cómo rescatar un commit paso a paso

1. Abre la caja negra y busca el hash del commit que creías perdido:

\`\`\`bash
$ git reflog
2b3c4d5 (HEAD -> main) HEAD@{0}: reset: moving to HEAD~1
f9e8d7c HEAD@{1}: commit: WIP: experimento roto
2b3c4d5 HEAD@{2}: commit: feat: versión estable
\`\`\`

2. Rescata ese hash \`f9e8d7c\` creando una rama nueva justo ahí:

\`\`\`bash
$ git switch -c rescate f9e8d7c
\`\`\`

Tu código vuelve a aparecer entero en la rama \`rescate\`.

> **Importante:** \`reflog\` solo puede salvar **commits que ya confirmaste alguna vez** con \`git commit\`, y existe únicamente en tu máquina local (no en el servidor remoto).`,
      },
    ],
    challenge: {
      id: 'm3-challenge',
      description:
        'Tienes cambios sin confirmar en app.ts y un commit "WIP: experimento roto". Guarda tus cambios en el stash, haz un reset duro 1 commit atrás para volver a la versión estable, y verifica en el reflog que el commit borrado sigue rescatable.',
      initialState: {
        initialized: true,
        cwd: '~/mi-proyecto',
        branch: 'main',
        branches: ['main'],
        remotes: [],
        stagedFiles: [],
        modifiedFiles: ['app.ts'],
        untrackedFiles: [],
        commits: [
          { hash: 'f9e8d7c', message: 'WIP: experimento roto', ref: 'HEAD -> main' },
          { hash: '2b3c4d5', message: 'feat: versión estable' },
        ],
        tags: [],
        stashes: [],
        reflogEntries: [
          'f9e8d7c (HEAD -> main) HEAD@{0}: commit: WIP: experimento roto',
          '2b3c4d5 HEAD@{1}: commit: feat: versión estable',
        ],
        graph: {
          nodes: [
            {
              id: '2b3c4d5',
              message: 'feat: versión estable',
              lane: 0,
              col: 0,
              parents: [],
            },
            {
              id: 'f9e8d7c',
              message: 'WIP: experimento roto',
              lane: 0,
              col: 1,
              parents: ['2b3c4d5'],
            },
          ],
          refs: [{ name: 'main', commitId: 'f9e8d7c', kind: 'branch' }],
          head: { type: 'branch', target: 'main' },
        },
      },
      steps: [
        {
          id: 'm3-s1',
          instruction: 'Guarda tus modificaciones actuales de app.ts en el stash',
          hint: 'Ejecuta git stash (o git stash push -m "respaldo").',
          example: 'git stash',
          accept: [
            /^git stash(?:\s+(?:push(?:\s+-m\s+.+)?|save\s+.+))?$/,
          ],
          output:
            'Saved working directory and index state WIP on main: f9e8d7c WIP: experimento roto',
          stateUpdate: {
            modifiedFiles: [],
            stashes: ['stash@{0}: WIP on main: f9e8d7c WIP: experimento roto'],
          },
        },
        {
          id: 'm3-s2',
          instruction:
            'Retrocede 1 commit de forma permanente borrando cambios (reset --hard)',
          hint: 'Usa git reset --hard HEAD~1 (también vale HEAD~, HEAD^ o 2b3c4d5).',
          example: 'git reset --hard HEAD~1',
          accept: [/^git reset --hard (?:HEAD~1|HEAD~|HEAD\^|2b3c4d5)$/],
          commonMistakes: [
            {
              pattern: /^git reset (?:--soft|--mixed)\b/,
              message:
                'El paso pide resetear borrando también el árbol de trabajo; usa --hard.',
            },
            {
              pattern: /^git reset (?:HEAD~1|HEAD~|HEAD\^|2b3c4d5)$/,
              message:
                'Sin --hard, Git usa --mixed por defecto. Ejecuta: git reset --hard HEAD~1',
            },
            {
              pattern: /^git revert\b/,
              message:
                'git revert añade un commit nuevo; aquí queremos mover main atrás con git reset --hard HEAD~1.',
            },
          ],
          output: 'HEAD is now at 2b3c4d5 feat: versión estable',
          stateUpdate: {
            commits: [
              { hash: '2b3c4d5', message: 'feat: versión estable', ref: 'HEAD -> main' },
            ],
            reflogEntries: [
              '2b3c4d5 (HEAD -> main) HEAD@{0}: reset: moving to HEAD~1',
              'f9e8d7c HEAD@{1}: commit: WIP: experimento roto',
              '2b3c4d5 HEAD@{2}: commit: feat: versión estable',
            ],
            graph: {
              nodes: [
                {
                  id: '2b3c4d5',
                  message: 'feat: versión estable',
                  lane: 0,
                  col: 0,
                  parents: [],
                  highlight: true,
                },
                {
                  id: 'f9e8d7c',
                  message: 'WIP: experimento roto (rescatable vía reflog)',
                  lane: 0,
                  col: 1,
                  parents: ['2b3c4d5'],
                  faded: true,
                },
              ],
              refs: [{ name: 'main', commitId: '2b3c4d5', kind: 'branch' }],
              head: { type: 'branch', target: 'main' },
            },
          },
        },
        {
          id: 'm3-s3',
          instruction:
            'Consulta el historial de movimientos de HEAD con reflog para verificar el salvavidas',
          hint: 'Ejecuta git reflog.',
          example: 'git reflog',
          accept: [/^git reflog(?:\s+(?:show|-n\s+\d+))?$/],
          output:
            '2b3c4d5 (HEAD -> main) HEAD@{0}: reset: moving to HEAD~1\nf9e8d7c HEAD@{1}: commit: WIP: experimento roto\n2b3c4d5 HEAD@{2}: commit: feat: versión estable',
        },
      ],
      successMessage:
        '¡Impecable! Sabes guardar trabajo en stash, limpiar con reset y verificar tu red de seguridad en reflog.',
    },
    cheatsheet: [
      {
        category: 'Deshacer',
        command: 'git restore <archivo>',
        description: 'Descarta cambios no preparados en el Working Directory.',
        example: 'git restore src/app.ts',
      },
      {
        category: 'Deshacer',
        command: 'git restore --staged <archivo>',
        description: 'Saca un archivo del Staging Area conservando tus edits en disco.',
        example: 'git restore --staged .env',
      },
      {
        category: 'Deshacer',
        command: 'git commit --amend',
        description: 'Modifica el último commit local (mensaje o archivos añadidos).',
        example: 'git commit --amend -m "fix: mensaje corregido"',
      },
      {
        category: 'Stash',
        command: 'git stash',
        description: 'Guarda cambios pendientes en una pila temporal y limpia tu espacio.',
        example: 'git stash push -m "wip login"',
      },
      {
        category: 'Stash',
        command: 'git stash pop',
        description: 'Reaplica el último stash guardado y lo elimina de la pila.',
        example: 'git stash pop',
      },
      {
        category: 'Deshacer',
        command: 'git reset --hard <ref>',
        description: 'Mueve la rama actual a <ref> y descarta cambios posteriores en staging y disco.',
        example: 'git reset --hard HEAD~1',
      },
      {
        category: 'Deshacer',
        command: 'git revert <hash>',
        description: 'Crea un nuevo commit que revierte uno anterior sin reescribir historia.',
        example: 'git revert a1b2c3d',
      },
      {
        category: 'Recuperación',
        command: 'git reflog',
        description: 'Muestra el historial local de movimientos de HEAD para rescatar commits.',
        example: 'git reflog',
      },
    ],
  },
  {
    id: 'module-4',
    title: '4. Repositorios Remotos y Colaboración',
    description:
      'Sincroniza con GitHub/GitLab usando clone, remote, fetch, pull y entiende cómo resolver rechazos al hacer push.',
    lessons: [
      {
        id: 'm4-l1',
        title: 'Clonar y Conectar Remotos (clone y remote)',
        content: `Cuando te unes a un proyecto ya existente en GitHub o GitLab, no empiezas con \`git init\`: descargas el repositorio entero (con todo su historial) usando **\`git clone\`**.

\`\`\`bash
$ git clone https://github.com/equipo/app.git
Cloning into 'app'...
\`\`\`

\`git clone\` configura automáticamente un remoto llamado **\`origin\`** apuntando a esa URL. Si empezaste en local y luego quieres vincular un servidor, usas \`git remote add\`:

\`\`\`bash
$ git remote add origin https://github.com/equipo/app.git
$ git remote -v
origin  https://github.com/equipo/app.git (fetch)
origin  https://github.com/equipo/app.git (push)
\`\`\`

Las ramas que ves con prefijo \`origin/\` (como \`origin/main\`) son **ramas de seguimiento remoto**: copias locales de dónde estaba el servidor la última vez que hablaste con él.`,
      },
      {
        id: 'm4-l2',
        title: 'Git Fetch: Ver Antes de Tocar',
        content: `**\`git fetch\`** descarga commits, ramas y tags nuevos desde el servidor remoto, pero **nunca toca tus archivos ni tu rama local actual**. Solo actualiza tus referencias \`origin/*\`.

\`\`\`bash
$ git fetch origin
From https://github.com/equipo/app
   a2b3c4d..e72f4a1  main -> origin/main

$ git log main..origin/main --oneline
e72f4a1 feat: nuevo navbar
d91c3b0 fix: estilos responsive
\`\`\`

El rango \`main..origin/main\` te muestra exactamente qué commits tiene el servidor que tú todavía no has integrado.

> **Tip Pro:** Hacer \`git fetch\` seguido de \`git log main..origin/main\` o \`git diff main origin/main\` es la forma profesional de revisar cambios del equipo sin sorpresas.`,
      },
      {
        id: 'm4-l3',
        title: 'Push, Pull y Rechazos non-fast-forward',
        content: `- **\`git push -u origin <rama>\`:** Sube tus commits locales al servidor. El flag \`-u\` (\`--set-upstream\`) recuerda el vínculo para que luego baste con \`git push\`.
- **\`git pull\`:** Equivale a ejecutar \`git fetch\` seguido de \`git merge\` de la **rama upstream configurada** para tu rama actual. Con \`git pull --rebase\` reaplica tus commits locales encima en lugar de crear un merge commit innecesario.

Si alguien subió commits antes que tú, el servidor rechazará tu push para evitar sobrescribir trabajo ajeno:

\`\`\`bash
$ git push
! [rejected]        main -> main (non-fast-forward)
hint: Updates were rejected because the remote contains work that you do not have locally.
\`\`\`

La solución segura es integrar primero con \`git pull --rebase\` (resolviendo conflictos si los hubiera) y luego volver a ejecutar \`git push\`.`,
      },
    ],
    challenge: {
      id: 'm4-challenge',
      description:
        "Verifica qué remoto está configurado, descarga los últimos commits de 'origin' sin fusionarlos e inspecciona el historial de 'origin/main'.",
      initialState: {
        initialized: true,
        cwd: '~/equipo-app',
        branch: 'main',
        branches: ['main', 'origin/main'],
        remotes: [
          { name: 'origin', url: 'https://github.com/equipo/git-learn.git' },
        ],
        stagedFiles: [],
        modifiedFiles: [],
        untrackedFiles: [],
        commits: [
          { hash: 'a2b3c4d', message: 'chore: setup inicial', ref: 'HEAD -> main' },
        ],
        remoteCommits: [
          { hash: 'e72f4a1', message: 'feat: nuevo navbar', ref: 'origin/main' },
          { hash: 'd91c3b0', message: 'fix: estilos responsive' },
          { hash: 'a2b3c4d', message: 'chore: setup inicial' },
        ],
        tags: [],
        stashes: [],
        graph: {
          nodes: [
            {
              id: 'a2b3c4d',
              message: 'chore: setup inicial',
              lane: 0,
              col: 0,
              parents: [],
            },
          ],
          refs: [
            { name: 'main', commitId: 'a2b3c4d', kind: 'branch' },
            { name: 'origin/main', commitId: 'a2b3c4d', kind: 'remote' },
          ],
          head: { type: 'branch', target: 'main' },
        },
      },
      steps: [
        {
          id: 'm4-s1',
          instruction: 'Lista los repositorios remotos configurados y sus URLs',
          hint: 'Ejecuta git remote -v.',
          example: 'git remote -v',
          accept: [/^git remote (?:-v|--verbose)$/],
          commonMistakes: [
            {
              pattern: /^git remote$/,
              message: 'Usa el flag -v para ver las URLs de fetch y push: git remote -v',
            },
          ],
          output:
            'origin\thttps://github.com/equipo/git-learn.git (fetch)\norigin\thttps://github.com/equipo/git-learn.git (push)',
        },
        {
          id: 'm4-s2',
          instruction: "Descarga los cambios de 'origin' sin fusionarlos",
          hint: 'Usa git fetch origin (o git fetch).',
          example: 'git fetch origin',
          accept: [/^git fetch(?:\s+(?:origin|--all))?$/],
          commonMistakes: [
            {
              pattern: /^git pull\b/,
              message:
                'git pull también fusiona los cambios. El reto pide solo descargar sin tocar tu rama local: usa git fetch origin.',
            },
          ],
          output:
            'remote: Enumerating objects: 8, done.\nremote: Counting objects: 100% (8/8), done.\nFrom https://github.com/equipo/git-learn\n   a2b3c4d..e72f4a1  main       -> origin/main',
          stateUpdate: {
            graph: {
              nodes: [
                {
                  id: 'a2b3c4d',
                  message: 'chore: setup inicial',
                  lane: 0,
                  col: 0,
                  parents: [],
                },
                {
                  id: 'd91c3b0',
                  message: 'fix: estilos responsive',
                  lane: 1,
                  col: 1,
                  parents: ['a2b3c4d'],
                },
                {
                  id: 'e72f4a1',
                  message: 'feat: nuevo navbar',
                  lane: 1,
                  col: 2,
                  parents: ['d91c3b0'],
                  highlight: true,
                },
              ],
              refs: [
                { name: 'main', commitId: 'a2b3c4d', kind: 'branch' },
                { name: 'origin/main', commitId: 'e72f4a1', kind: 'remote' },
              ],
              head: { type: 'branch', target: 'main' },
            },
          },
        },
        {
          id: 'm4-s3',
          instruction: "Inspecciona los commits nuevos en 'origin/main'",
          hint: 'Usa git log origin/main (o git log main..origin/main --oneline).',
          example: 'git log origin/main',
          accept: [
            /^git log(?:\s+(?:--oneline|-n\s+\d+))*\s+(?:origin\/main|main\.\.origin\/main)(?:\s+(?:--oneline|-n\s+\d+))*$/,
          ],
          commonMistakes: [
            {
              pattern: /^git log(?:\s+--oneline)?$/,
              message:
                'Eso muestra tu rama local. Especifica el seguimiento remoto: git log origin/main',
            },
          ],
          output:
            'commit e72f4a1 (origin/main)\nAuthor: AnaDev <ana@equipo.dev>\n    feat: nuevo navbar\n\ncommit d91c3b0\nAuthor: Carlos <carlos@equipo.dev>\n    fix: estilos responsive',
        },
      ],
      successMessage:
        '¡Excelente práctica! Verificaste el remoto, trajiste cambios con fetch sin romper tu árbol y revisaste lo nuevo.',
    },
    cheatsheet: [
      {
        category: 'Remotos',
        command: 'git clone <url>',
        description: 'Descarga un repositorio remoto completo con su historial y configura origin.',
        example: 'git clone https://github.com/equipo/app.git',
      },
      {
        category: 'Remotos',
        command: 'git remote -v',
        description: 'Muestra los nombres y URLs de los repositorios remotos vinculados.',
        example: 'git remote -v',
      },
      {
        category: 'Remotos',
        command: 'git remote add origin <url>',
        description: 'Conecta un repositorio local existente con un servidor remoto.',
        example: 'git remote add origin https://github.com/equipo/app.git',
      },
      {
        category: 'Sincronización',
        command: 'git fetch origin',
        description: 'Descarga cambios y ramas remotas sin modificar tu rama ni archivos locales.',
        example: 'git fetch origin',
      },
      {
        category: 'Sincronización',
        command: 'git pull --rebase',
        description: 'Trae los cambios remotos y reaplica tus commits locales encima sin merge commits.',
        example: 'git pull --rebase origin main',
      },
      {
        category: 'Sincronización',
        command: 'git push -u origin <rama>',
        description: 'Publica tu rama al servidor y establece el seguimiento (upstream).',
        example: 'git push -u origin main',
      },
    ],
  },
];
