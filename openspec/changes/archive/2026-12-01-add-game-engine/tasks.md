# Tasks

## 1. Socle du projet

- [x] 1.1 Initialiser le dépôt git local (`git init -b main`, sans commit), écrire le `.gitignore` (node_modules, dist, coverage, .DS_Store, tmp, `.claude/settings.local.json`) et le `LICENSE.md` (MIT, repris de PacMac) ; vérifier avec `git status` que `node_modules` n'apparaîtra pas.
- [x] 1.2 Écrire `package.json` (nom `pwnball`, scripts `dev`, `build`, `preview`, `test`, `test:watch`, `lint`, `type-check`, `generate-pwa-assets`, champ `packageManager` et versions repris de Rootkit 3D : vue, three, @tresjs/core, tailwindcss, @tailwindcss/vite, vite, @vitejs/plugin-vue, vite-plugin-pwa, workbox-window, @vite-pwa/assets-generator, typescript, vue-tsc, vitest, happy-dom, @vue/test-utils, eslint, @eslint/js, typescript-eslint, eslint-plugin-vue, vue-eslint-parser, globals, @types/node, @types/three) et `pnpm-workspace.yaml` repris de Rootkit 3D. **Demander à l'utilisateur de lancer `pnpm install`** et attendre sa confirmation.
- [x] 1.3 Ajouter `vite.config.ts` (plugin Vue seul), `tsconfig.json` (strict, `noUncheckedIndexedAccess`, sur le modèle de PacMac), `vitest.config.ts` (projet `engine` en environnement node sur `src/engine/**/*.test.ts`), `index.html` (`lang="fr"`, titre « Pwnball », `theme-color` sombre), `src/main.ts` et `src/App.vue` (écran d'accueil provisoire « Pwnball ») ; vérifier que `pnpm build` et `pnpm type-check` passent.
- [x] 1.4 Configurer ESLint (flat config, typescript-eslint, eslint-plugin-vue) avec, sur `src/engine/**`, `no-restricted-imports` (vue, three, @tresjs), `no-restricted-globals` (window, document, localStorage, requestAnimationFrame, performance) et `no-restricted-properties` (Math.random, Date.now), en autorisant `performance` dans le test de performance ; vérifier que `pnpm lint` passe et qu'un `Math.random()` ajouté temporairement dans `src/engine/` est signalé.

## 2. Types, unités, vecteurs et générateur aléatoire

- [x] 2.1 Définir dans `src/engine/types.ts` les types `Vec`, `Phase`, `GameInput`, `GameState`, `Ball`, `FlipperState`, `FlipperSide`, les identifiants (pare-feu, ports, patchs, couloirs, capteurs, matériaux) et l'union `GameEvent` du design ; vérifier avec `pnpm type-check`.
- [x] 2.2 Écrire les tests des unités : `TICKS_PER_SECOND` vaut 60, `SUBSTEPS` vaut 10, un sous-pas dure 1/600 s, `secondsToTicks` (1,5 s → 90, 2 s → 120, 1 s → 60), `degToRad` (180° → π).
- [x] 2.3 Implémenter `src/engine/units.ts` ; vérifier que les tests 2.2 passent.
- [x] 2.4 Écrire les tests des vecteurs (somme, différence, produit scalaire, norme, normalisation d'un vecteur nul, projection sur un segment avec paramètre borné entre 0 et 1) et du générateur (même graine → même suite, réels dans [0, 1[, réel dans un intervalle demandé).
- [x] 2.5 Implémenter `src/engine/vector.ts` et `src/engine/rng.ts` (mulberry32 à état explicite) ; vérifier que les tests 2.4 passent.

## 3. Table (`table-layout`)

- [x] 3.1 Écrire les tests de la table : dimensions, rayon de la bille, ligne de perte, 32 segments de l'arche à 260 mm de (260, 260) de (0, 260) à (520, 260), arc du guide de l'orbite (8 segments à 214 mm), présence et position des éléments nommés, réglages des batteurs, matériaux des capsules.
- [x] 3.2 Écrire les tests d'invariants : passages dégagés (positions du scénario « Bille dans chaque passage »), espace derrière le banc des ports fermé à la bille, côtés bloquants des deux portes.
- [x] 3.3 Saisir `src/engine/table/layout.ts` depuis `docs/jeu.md`, implémenter `arcs.ts` et `table.ts` (construction de `TABLE`) ; vérifier que les tests 3.1 et 3.2 passent.

## 4. Contacts et intégration (`ball-physics`)

- [x] 4.1 Écrire les tests de `capsule.ts` sur des capsules de test : point le plus proche (milieu, extrémités), contact ou non selon la distance, normale et profondeur, capsule réduite à un point.
- [x] 4.2 Écrire les tests de `contact.ts` : dégagement au rayon de contact, restitution selon le matériau, restitution nulle sous 30 mm/s, frottement borné par 0,1 fois l'impulsion normale, bille qui s'éloigne déjà (pas de rebond), surface mobile (la vitesse de la surface s'ajoute au rebond).
- [x] 4.3 Écrire les tests de `ball.ts` : gravité sur un sous-pas, ralentissement de 2 % par seconde, bornage à 6 000 mm/s sans changement de direction.
- [x] 4.4 Implémenter `src/engine/physics/constants.ts`, `capsule.ts`, `contact.ts` et `ball.ts` ; vérifier que les tests 4.1 à 4.3 passent.

## 5. Création d'une partie et boucle de jeu (`game-setup`, `game-loop`)

- [x] 5.1 Écrire les tests de création : état initial complet avec la graine 42, même graine → états égaux, graines différentes → `rngState` différents.
- [x] 5.2 Implémenter `createGame` dans `src/engine/setup.ts` ; vérifier que les tests 5.1 passent.
- [x] 5.3 Écrire `src/engine/testing/builders.ts` (`gameWith`), `run.ts` (`runTicks` avec trace) et `invariants.ts`, avec un test de chacun.
- [x] 5.4 Écrire les tests de l'API de tick : état d'entrée intact, `tickCount`, partie en `gameOver` figée.
- [x] 5.5 Écrire les tests de physique sur la vraie table, à travers `tick` : chute libre d'une seconde, vitesse excessive, rebond sur un rail, rebond sur un côté passif de lance-pierres, frottement, tir à pleine vitesse contre le guide de l'orbite et contre FW-1.
- [x] 5.6 Implémenter `src/engine/substep.ts` (intégration, deux passes de contacts sur les capsules statiques) et `src/engine/tick.ts` (copie, phases, 10 sous-pas, mémorisation des boutons) ; vérifier que les tests 5.4 et 5.5 passent.

## 6. Batteurs (`flippers`)

- [x] 6.1 Écrire les tests de rotation : montée du batteur gauche (1,35°, −27,30°, −28°), retour en 4 ticks, batteur droit à 208° après 3 ticks, indépendance des deux batteurs.
- [x] 6.2 Écrire les tests d'événements : un événement de montée au premier tick d'appui et un de descente au relâchement, rien tant que le bouton ne change pas.
- [x] 6.3 Écrire les tests de contact : frappe d'une bille posée à 50 mm du pivot (plus de 1 500 mm/s vers le fond dans les 6 ticks, bille restée au-dessus de la surface), berceau sur le batteur gauche levé en 4 s, tir depuis le berceau après 20, 25 ou 30 ticks de relâchement jusqu'à `y < 400` en 2 s.
- [x] 6.4 Implémenter `src/engine/physics/flippers.ts` (rotation, capsule effilée, vitesse de surface) et le brancher dans `substep.ts` et `tick.ts` ; vérifier que les tests 6.1 à 6.3 passent.

## 7. Lanceur et porte du lanceur (`plunger`)

- [x] 7.1 Écrire les tests de compression (30 ticks → 0,5 exactement, 90 ticks → 1) et de lancer (2 100 mm/s après 30 ticks, relâchement sans bille sans effet, compression remise à 0).
- [x] 7.2 Écrire les tirs de référence du lanceur : pleine compression (un seul événement de sortie du couloir, passage au-dessus de `y = 60`, arrivée sur la table à `x < 486` sans retour dans le couloir), lancer trop faible (retour au repos sur le lanceur en 3 s), retour de l'arche depuis (500, 245) dévié sur la table.
- [x] 7.3 Implémenter `src/engine/physics/plunger.ts`, les portes à sens unique (contact côté bloquant, franchissement) et l'événement de sortie du couloir ; vérifier que les tests 7.1 et 7.2 passent.

## 8. Pare-feu, lance-pierres, ports et patchs (`playfield-elements`)

- [x] 8.1 Écrire les tests des pare-feu : bille lente sur FW-3 renvoyée à au moins 1 200 mm/s avec un événement, un seul événement par contact.
- [x] 8.2 Écrire les tests des lance-pierres : face active à 500 mm/s (événement, au moins 1 300 mm/s), contact trop doux à 100 mm/s (pas d'événement, moins de 100 mm/s), côté passif sans poussée.
- [x] 8.3 Écrire les tests des ports et des patchs : port touché franchement (tombe, événement, pas de rebond), port effleuré (reste debout, rebond), banc complet (événement, relève au 60e tick avec événement de remise en place), patch B touché à 600 mm/s.
- [x] 8.4 Implémenter `src/engine/elements/bumpers.ts`, `slingshots.ts` et `ports.ts` et les brancher dans `substep.ts` et `tick.ts` ; vérifier que les tests 8.1 à 8.3 passent.

## 9. Couloirs, spinner, orbite et backdoor (`playfield-elements`)

- [x] 9.1 Écrire les tests des capteurs : un seul événement en descendant le couloir W, nouvel événement après en être sorti puis revenu, chaque couloir nommé (P, W, N, retours, sorties, rollback).
- [x] 9.2 Écrire les tests du spinner (6 tours à 2 500 mm/s, aucun événement à 300 mm/s, dans les deux sens) et de l'orbite (tir depuis (22, 540) à 3 000 mm/s : événement d'orbite et retour sur la table à `x < 486` en 3 s ; orbite prise à l'envers : rebond sans événement).
- [x] 9.3 Écrire les tests de la backdoor : capture à 500 mm/s, bille immobile au centre pendant 89 ticks, éjection au 90e tick à 1 400 mm/s entre 56° et 64°, bille trop rapide non capturée, pas de recapture immédiate, éjection identique pour deux parties de même graine.
- [x] 9.4 Implémenter `src/engine/elements/sensors.ts` et `saucer.ts` et les brancher dans `substep.ts` ; vérifier que les tests 9.1 à 9.3 passent.

## 10. Points (`scoring`)

- [x] 10.1 Écrire les tests des points de base de chaque événement, du dernier port du banc (+30 000 sur le tick) et de l'événement de points de FW-2.
- [x] 10.2 Implémenter `src/engine/scoring.ts` et le brancher dans `tick.ts` ; vérifier que les tests 10.1 passent.

## 11. Vie des billes (`ball-lifecycle`)

- [x] 11.1 Écrire les tests de perte (bille lâchée en (243, 900) perdue en 2 s avec événement, bille dans le couloir de sortie droit perdue en 2 s, bille plus simulée pendant `ballLost`), de bille suivante (phase `ballLost` au 119e tick, bille 2 sur le lanceur au 120e avec événement, score et ports conservés), de fin de partie après la bille 3, et de batteurs ignorés pendant la fin de bille.
- [x] 11.2 Implémenter `src/engine/lifecycle.ts` et le brancher dans `substep.ts` et `tick.ts` ; vérifier que les tests 11.1 passent.

## 12. Déterminisme, sérialisation, performance et partie automatique

- [x] 12.1 Écrire `src/engine/testing/autopilot.ts` (lancer à compression tirée au sort, batteurs levés quand la bille approche de leur côté) avec un test qui vérifie qu'il marque des points sur une bille.
- [x] 12.2 Écrire les tests de déterminisme (deux parties de même graine, 3 600 ticks d'entrées pseudo-aléatoires : états et événements identiques) et d'aller-retour JSON au 600e tick.
- [x] 12.3 Écrire le test de performance (3 600 ticks en moins d'une seconde) et la partie automatique de 10 minutes de jeu : invariants vérifiés à chaque tick, bille jamais immobile plus de 5 s hors du lanceur, de la backdoor et d'un berceau. Corriger la géométrie ou les constantes si un test échoue, en mettant `docs/jeu.md` à jour.

## 13. Requêtes et API publique

- [x] 13.1 Écrire les tests de `queries.ts` : bille dans le couloir du lanceur, bille sur la tête du lanceur, compression courante, ports debout, bille tenue par la backdoor, angle de chaque batteur.
- [x] 13.2 Implémenter `src/engine/queries.ts` et exporter depuis `src/engine/index.ts` `createGame`, `tick`, `TABLE`, les requêtes, les constantes utiles au rendu et les types publics, avec une JSDoc courte sur chaque export ; vérifier que les tests 13.1 passent.
- [x] 13.3 Vérifier l'ensemble : `pnpm lint`, `pnpm type-check`, `pnpm test` et `pnpm build` passent sans erreur.
