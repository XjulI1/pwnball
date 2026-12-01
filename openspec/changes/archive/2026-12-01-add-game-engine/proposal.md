## Why

Le projet part de zéro. La scène 3D, l'interface, les règles, le son et les meilleurs scores
consommeront tous l'état d'une partie et doivent obéir à la même physique. Il faut donc d'abord un
**socle applicatif** et un **moteur de flipper** pur, déterministe et sérialisable, testé en TDD,
sur lequel brancher l'affichage et le son sans jamais dupliquer de logique de jeu.

## What Changes

- **Socle du projet** : application Vite + Vue 3 + TypeScript strict, gérée avec pnpm, avec Vitest,
  ESLint et vérification de types. Toutes les dépendances du projet (y compris three, TresJS,
  Tailwind et le plugin PWA, qui ne serviront qu'aux changes suivants) sont déclarées dès le socle
  pour un seul `pnpm install`. L'application n'affiche qu'un écran d'accueil provisoire.
- **Table en données** : la géométrie de [`docs/jeu.md`](../../../docs/jeu.md) (contour et arche,
  couloir et porte du lanceur, orbite et sa porte, couloirs du haut, pare-feu, backdoor, ports,
  patchs, couloirs du bas, lance-pierres, batteurs), avec ses invariants vérifiés par les tests
  (dégagements où la bille doit passer, espaces où elle ne doit pas entrer, portes à sens unique).
- **Moteur physique** (`src/engine/`, sans dépendance à Vue, à Three.js ni au DOM) :
  - bille soumise à la gravité de la pente, ralentie au roulement, bornée en vitesse ;
  - collisions avec des capsules (murs, guides, poteaux, cibles), restitution par matériau et
    frottement ;
  - batteurs en rotation qui frappent la bille avec la vitesse de leur surface, et la gardent en
    berceau quand ils restent levés ;
  - lanceur à ressort dont la compression fixe la vitesse de lancer ;
  - portes à sens unique, capteurs de passage, spinner ;
  - pare-feu et lance-pierres qui poussent la bille, ports qui tombent et se relèvent, patchs,
    backdoor qui capture puis éjecte la bille.
- **Partie** : création à partir d'une graine, 3 billes, perte de bille, pause de fin de bille,
  bille suivante posée sur le lanceur, fin de partie. Points de base de chaque élément.
- **Boucle** : `tick(état, entrée) → { état, événements }` par ticks de 1/60 s découpés en
  10 sous-pas ; événements riches (contacts, éléments touchés, lancer, perte de bille…) pour piloter
  la future scène 3D et les sons.
- **Déterminisme** : générateur pseudo-aléatoire à graine stocké dans l'état, aucune lecture de
  l'horloge ; même graine et mêmes entrées donnent la même partie.

## Capabilities

### New Capabilities

- `table-layout` : la géométrie de la table, ses éléments, ses capteurs et leurs invariants.
- `ball-physics` : déplacement de la bille, gravité, collisions avec les capsules, restitution,
  frottement, vitesse maximale et absence de traversée.
- `flippers` : commande, rotation, frappe et berceau des batteurs.
- `plunger` : compression du ressort, lancer et porte du lanceur.
- `playfield-elements` : pare-feu, lance-pierres, ports, patchs, couloirs, spinner, orbite et
  backdoor.
- `game-loop` : API `tick`, pas de temps fixe et sous-pas, phases, événements, déterminisme,
  sérialisation.
- `game-setup` : création d'une partie et état initial.
- `ball-lifecycle` : perte de bille, bille suivante et fin de partie.
- `scoring` : points de base des éléments.

### Modified Capabilities

(aucune, projet vierge)

## Hors périmètre

Chaque point fera l'objet d'un change ultérieur, dans cet ordre, pour rendre la table jouable le
plus tôt possible et régler la physique à l'œil :

1. `add-3d-scene` : scène Three.js via TresJS (table inclinée, caméra fixe en plongée, éclairage,
   bille chromée, batteurs, éléments animés), interpolée entre deux ticks du moteur.
2. `add-game-ui` : écrans, panneau latéral (score, bille, rang, intrusion), boucle de jeu en temps
   réel, commandes au clavier et au doigt, pause. La table devient jouable.
3. `add-table-rules` : intrusions et rangs, multiplicateur de bonus et décalage des couloirs, bonus
   de fin de bille, tir d'adresse, bouclier, rollback, bille supplémentaire, secousses et tilt.
4. `add-sound` : effets sonores et jingles synthétisés.
5. `add-high-scores` : meilleurs scores et réglages conservés dans le navigateur.
6. `add-offline-pwa` : application installable et jouable hors ligne.

Rien de ce change n'est visible en jeu : il se vérifie par les tests du moteur, dont des tirs de
référence (lancer, berceau, frappe, orbite, backdoor) et une longue partie automatique où la bille
ne doit jamais sortir de la table ni entrer dans un obstacle.

## Impact

- Nouveau dépôt : `package.json`, `pnpm-workspace.yaml`, configuration Vite, TypeScript, Vitest et
  ESLint, `index.html`, `src/main.ts`, `src/App.vue`, `.gitignore`, `LICENSE.md`.
- Nouveau module `src/engine/` (types, unités, vecteurs, générateur aléatoire, table, physique,
  éléments, partie) avec tests colocalisés.
- Dépendances à installer par l'utilisateur (`pnpm install`) : vue, three, @tresjs/core,
  tailwindcss, @tailwindcss/vite, vite, @vitejs/plugin-vue, vite-plugin-pwa, workbox-window,
  @vite-pwa/assets-generator, typescript, vue-tsc, vitest, happy-dom, @vue/test-utils, eslint,
  @eslint/js, typescript-eslint, eslint-plugin-vue, vue-eslint-parser, globals, @types/node,
  @types/three. Mêmes versions que Rootkit 3D.
- Aucune dépendance runtime dans le moteur.
