# Tasks

## 1. Référence et état

- [x] 1.1 Préciser dans `docs/jeu.md` les points tranchés par le design (bille rejouée avec le même numéro, délais du tir d'adresse et du bouclier comptés depuis la sortie du couloir du lanceur, bille rendue sans nouveau tir d'adresse, ce qui survit à la perte de la bille, rien ne progresse pendant un tilt, touches de secousse) et ajouter les inserts ×2 à ×5, EXTRA et BOUCLIER à la section Apparence ; vérifier que les valeurs sont celles des specs.
- [x] 1.2 Ajouter `nudge` à `GameInput`, `RulesState` à `GameState`, les nouveaux événements et sources de points dans `src/engine/types.ts` ; écrire `src/engine/rules/catalog.ts` et `state.ts` ; mettre l'état des règles dans `createGame` (couloir d'adresse tiré au sort) et une option `rules` dans `gameWith` ; mettre à jour le test de l'état initial ; vérifier que `pnpm type-check` et `pnpm test` passent.

## 2. Secousses et tilt (`tilt`, `game-loop`, `flippers`, `scoring`)

- [x] 2.1 Écrire les tests : poussée vers le fond, la gauche et la droite, entrée sans secousse, deux avertissements puis tilt à la troisième secousse rapprochée, avertissements effacés après 4 s, secousses ignorées hors jeu et pendant un tilt, batteurs au repos et sans événement pendant un tilt, aucun point pendant un tilt, tilt et avertissements remis à zéro à la bille suivante.
- [x] 2.2 Implémenter `src/engine/rules/tilt.ts` et le brancher dans `tick.ts` (avant les boutons) et `scoring.ts` ; vérifier que les tests 2.1 passent.

## 3. Couloirs, multiplicateur et bonus (`bonus-multiplier`)

- [x] 3.1 Écrire les tests : couloir allumé, ×2 et couloirs éteints après P, W, N, plafond ×5, décalage à droite et à gauche, cumul du bonus par élément, décompte `bonus × multiplicateur` à la perte avec événement, bonus et multiplicateur remis à neuf à la bille suivante, bonus perdu pendant un tilt.
- [x] 3.2 Implémenter `src/engine/rules/lanes.ts`, la partie bonus et `apply.ts`, et brancher `applyRules` dans `tick.ts` avant `awardPoints` ; vérifier que les tests 3.1 passent.

## 4. Intrusions et rangs (`intrusions-and-ranks`)

- [x] 4.1 Écrire les tests : Reconnaissance au départ, réussite après W, P, W avec +25 000, +10 000 de bonus et rang Bidouilleur, objectif de chaque intrusion, événement d'un autre objectif sans effet, progression conservée d'une bille à l'autre, Root après Backdoor, deuxième réseau à récompenses doublées.
- [x] 4.2 Implémenter `src/engine/rules/intrusions.ts` ; vérifier que les tests 4.1 passent.

## 5. Tir d'adresse et bouclier (`skill-shot`, `ball-save`, `ball-lifecycle`)

- [x] 5.1 Écrire les tests du tir d'adresse : tirage reproductible, tir réussi à 2 s, mauvais couloir, trop tard à 6 s, pas de nouveau tirage pour une bille rendue, nouveau tirage pour la bille suivante.
- [x] 5.2 Écrire les tests du bouclier : bille rendue à 5 s avec événement et sans perte, bouclier expiré à 11 s, une seule fois par bille, inactif pendant un tilt, ancien scénario de perte toujours vrai sans bouclier.
- [x] 5.3 Implémenter `skillShot.ts` et `ballSave.ts`, et brancher le bouclier dans `checkBallLost` ; vérifier que les tests 5.1 et 5.2 passent.

## 6. Rollback et bille supplémentaire (`rollback`, `extra-ball`)

- [x] 6.1 Écrire les tests du rollback : renvoi depuis (22, 760) quand il est allumé, bille perdue quand il est éteint, rallumage par les patchs A puis B, marques et rollback conservés d'une bille à l'autre, inactif pendant un tilt.
- [x] 6.2 Écrire les tests de la bille supplémentaire : allumage par Force brute, gain à la capture suivante, une seule en réserve, bille 3 rejouée avec le même numéro, fin de partie seulement sans réserve.
- [x] 6.3 Implémenter `rollback.ts` et `extraBall.ts`, et brancher la bille rejouée dans `runEndOfBall` ; vérifier que les tests 6.1 et 6.2 passent.

## 7. Vérification du moteur

- [x] 7.1 Faire tourner toute la suite du moteur (partie automatique de 10 minutes, déterminisme, aller-retour JSON, performance) et corriger ce qui casse ; vérifier que `pnpm test --project engine` passe.

## 8. Lampes et habillage (`lamp-effects`)

- [x] 8.1 Écrire les tests : lampes d'une partie neuve (rollback et couloir désigné à 1, le reste à 0), couloir allumé à 1, clignotement du tir d'adresse, crans du multiplicateur, bille supplémentaire, bouclier, patch marqué, flash par-dessus un niveau de règle ; nouveaux inserts et inscriptions à moins de 60 mm.
- [x] 8.2 Ajouter les lampes à `lampIds.ts` et `materials.ts`, implémenter les niveaux des règles dans `lamps.ts` et les inserts dans `art/layout.ts` et `art/paint.ts` ; vérifier que les tests 8.1 et les tests de la scène passent.

## 9. Interface (`side-panel`, `keyboard-controls`, `touch-controls`)

- [x] 9.1 Écrire les tests : touches de secousse et secousse transmise une seule fois (`keyboard.ts`, `controls.ts`), textes des messages des règles et points rattachés, consignes « TILT » et « Bouclier actif », rang et intrusion dans `PanelData` (dont le réseau 2), panneau d'une partie neuve avec rang et intrusion, bouton « Secouer » sans effet sur le batteur gauche.
- [x] 9.2 Implémenter les secousses dans `keyboard.ts`, `controls.ts` et `GameScreen.vue`, les messages, les consignes, le rang et l'intrusion dans la session et le panneau, et le bouton « Secouer » dans `TouchLayer.vue` ; vérifier que les tests 9.1 passent.

## 10. Vérification

- [x] 10.1 Vérifier que `pnpm lint`, `pnpm type-check`, `pnpm test` et `pnpm build` passent, puis contrôler dans le navigateur intégré : rang et intrusion dans le panneau, couloir du tir d'adresse qui clignote, rollback allumé, crans du multiplicateur, secousses et tilt au clavier, bouton « Secouer » au format téléphone, aucune erreur dans la console. Mettre à jour `TODO.md`.
