# Tasks

## 1. Mise en place

- [x] 1.1 Ajouter `templateCompilerOptions` de `@tresjs/core` au plugin Vue de `vite.config.ts`, le projet Vitest `scene` (node, `src/scene/**/*.test.ts` et `src/loop/**/*.test.ts`) et la règle ESLint qui interdit `vue`, `three` et `@tresjs/*` dans `src/loop/**` ; vérifier que `pnpm lint`, `pnpm type-check` et `pnpm test` passent.
- [x] 1.2 Ajouter à `docs/jeu.md` une section « Apparence » : palette, hauteurs des pièces (rails et guides 30 mm, caisse 90 mm, pare-feu 50 mm, lance-pierres, ports et patchs 30 mm, batteurs 25 mm), inscriptions du thème et leur place, inserts lumineux ; vérifier que les valeurs sont celles du design.

## 2. Boucle de jeu (`frame-loop`)

- [x] 2.1 Écrire les tests de l'horloge : démarrage sans tick, images régulières (3 ticks à 1 050 ms, coefficient 0,6 à 1 060 ms), longue interruption (6 ticks puis 1), coefficient toujours dans [0, 1[.
- [x] 2.2 Implémenter `src/loop/fixedStep.ts` ; vérifier que les tests 2.1 passent.
- [x] 2.3 Écrire les tests du pilote d'images avec une horloge simulée : 3 ticks joués et états précédent/courant, boutons lus une fois par tick, événements transmis dans l'ordre avec leur tick, pause sans tick, reprise sans rattrapage.
- [x] 2.4 Implémenter `src/loop/frameDriver.ts` ; vérifier que les tests 2.3 passent.

## 3. Repère et caméra (`table-rendering`, `camera-view`)

- [x] 3.1 Écrire les tests du repère : centre du plateau à l'origine, bille posée à 13,5 mm au-dessus du plateau, bord arrière plus haut de 0,120 m que le bord avant dans la scène.
- [x] 3.2 Implémenter `src/scene/coordinates.ts` et `dimensions.ts` ; vérifier que les tests 3.1 passent.
- [x] 3.3 Écrire les tests de la caméra : axe à 50° du plateau en `X = 0` vers le fond, bord arrière plus étroit que le bord avant à l'écran, huit coins de la caisse dans l'image avec 2 % de marge et un coin à moins de 6 % d'un bord pour les formats 0,46, 0,75, 1 et 1,78, caméra plus proche en paysage qu'en portrait avec la même inclinaison.
- [x] 3.4 Implémenter `src/scene/camera.ts` (pose, `fitDistance`, recentrage) ; vérifier que les tests 3.3 passent.

## 4. Pièces fixes (`table-rendering`)

- [x] 4.1 Écrire les tests de construction : trois pare-feu centrés et dimensionnés comme dans le moteur, chaque capsule de mur couverte par la géométrie des murs, lance-pierres construits sur les sommets du moteur, FW-2 déplacé dans une table modifiée déplacé dans la scène, hauteurs des pièces conformes à `dimensions.ts`.
- [x] 4.2 Implémenter `src/scene/parts/` (murs fusionnés, arche, caisse, pare-feu, lance-pierres, batteur effilé, ports, patchs, inserts, backdoor, spinner, portes, couloir du lanceur) et `src/scene/palette.ts` ; vérifier que les tests 4.1 passent.
- [x] 4.3 Écrire les tests de la mise en page de l'habillage : chaque inscription du thème présente une fois, à moins de 60 mm de son élément et dans le plateau, un insert sous chaque capteur et devant chaque cible.
- [x] 4.4 Implémenter `src/scene/art/layout.ts`, puis `src/scene/art/paint.ts` (circuit imprimé, pistes, logo, inscriptions, inserts) ; vérifier que les tests 4.3 passent.

## 5. Pièces mobiles et lampes (`moving-parts`, `lamp-effects`)

- [x] 5.1 Écrire les tests d'interpolation : bille entre deux ticks, sauts (nouvelle bille, capture, changement de phase, plus de 120 mm), bille cachée hors de `playing`, angle des batteurs, recul du lanceur et de la bille posée (20 mm à mi-course).
- [x] 5.2 Implémenter `src/scene/interpolation.ts` ; vérifier que les tests 5.1 passent.
- [x] 5.3 Écrire les tests des lampes : toutes éteintes au départ, flash et décroissance de chaque type d'événement, lampes voisines inchangées, clignotement du banc prioritaire sur les flashs des ports, backdoor qui pulse entre 0,4 et 1 tant qu'elle tient la bille puis s'éteint.
- [x] 5.4 Écrire les tests des animations : port qui s'enfonce en 4 ticks et remonte en 4 ticks, spinner qui fait ses tours en 30 ticks puis s'arrête, porte qui bascule à 70° et se referme en 20 ticks.
- [x] 5.5 Implémenter `src/scene/lamps.ts` ; vérifier que les tests 5.3 et 5.4 passent.

## 6. Composants de la scène

- [x] 6.1 Implémenter `src/scene/materials.ts` et `TableScene.vue` (TresCanvas avec antialias, ombres, `dpr` borné à [1, 2], tone mapping ACES, environnement `RoomEnvironment`, lumière directionnelle à ombres et lumière hémisphérique, caméra cadrée et recadrée au redimensionnement) ; vérifier avec `pnpm type-check` et `pnpm build`.
- [x] 6.2 Implémenter `StaticTable.vue` (pièces fixes et plateau peint, libérés au démontage) et `MovingParts.vue` (bille, batteurs, lanceur, ports, spinner, portes mis à jour dans `onBeforeRender` depuis le pilote, l'interpolation et les lampes) ; vérifier avec `pnpm type-check`.
- [x] 6.3 Implémenter `LampLayer.vue` (intensité émissive des chapeaux, lance-pierres, inserts, ports, patchs, backdoor, flèche de l'orbite, spinner, couloir du lanceur) ; vérifier avec `pnpm type-check`.

## 7. Écran provisoire

- [x] 7.1 Écrire les tests de `src/preview/keyboard.ts` : chaque touche du design donne le bon bouton, touches gauche et droite indépendantes, touche relâchée, touche inconnue ignorée, `KeyP` et `KeyN` reconnues comme commandes.
- [x] 7.2 Implémenter `keyboard.ts` et `PreviewScreen.vue` (scène plein écran, pilote d'images branché sur la boucle de TresJS, clavier, pause, nouvelle partie, score et bille en surimpression), puis le brancher dans `App.vue` ; vérifier que `pnpm lint`, `pnpm type-check`, `pnpm test` et `pnpm build` passent.

## 8. Vérification visuelle

- [x] 8.1 Lancer `pnpm dev` et vérifier dans le navigateur intégré, sur ordinateur puis au format téléphone (375 × 812) : toute la table visible en plongée, habillage lisible, bille chromée avec ombre, lancer à mi-course et à pleine compression, batteurs qui frappent la bille, pare-feu et lance-pierres qui s'allument, ports qui s'enfoncent puis remontent, spinner, portes, backdoor qui pulse, perte de bille et bille suivante, pause et nouvelle partie, absence d'erreur dans la console, fluidité. Corriger ce qui ne va pas, puis noter les réglages de physique à reprendre dans `add-game-ui`.
