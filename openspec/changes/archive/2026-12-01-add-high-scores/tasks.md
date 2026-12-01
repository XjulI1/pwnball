# Tasks

## 1. Classement (`high-scores`)

- [x] 1.1 Écrire les tests de `src/storage/highScores.ts` : classement incomplet, score nul, classement complet (50 000 et 50 100), égalité (sous l'ancien 80 000), coupure à 10 entrées, pseudo normalisé, entrées mal formées écartées, valeur illisible, tri et limite à 10, date au format court, record égal au plus grand du meilleur et du score en cours.
- [x] 1.2 Implémenter `highScores.ts` ; vérifier que les tests 1.1 passent.

## 2. État partagé et persistance (`high-scores`)

- [x] 2.1 Écrire les tests de `useHighScores` : chargement depuis `pwnball:high-scores` et `pwnball:last-name`, enregistrement et place renvoyée, pseudo mémorisé, effacement qui garde le pseudo, rechargement, stockage bloqué (avertissement, classement gardé en mémoire), stockage plein.
- [x] 2.2 Implémenter `useHighScores.ts` et appeler `neutralizeBlockedStorage()` dans `main.ts` ; vérifier que les tests 2.1 passent.

## 3. Touches des écrans (`keyboard-controls`)

- [x] 3.1 Écrire les tests : Entrée, Espace et Échap ignorés quand la cible est un champ de saisie, toujours actifs ailleurs ; puis protéger `useScreenKeys.ts` ; vérifier que les tests passent.

## 4. Composants (`high-scores`)

- [x] 4.1 Écrire les tests de `HighScoreTable` (lignes dans l'ordre avec place, pseudo, score, rang et date, ligne mise en évidence, tableau vide), de `NameEntry` (préremplissage, 10 caractères, bouton désactivé sur un pseudo vide ou d'espaces, envoi par Entrée) et de `ConfirmDialog` (confirmer, annuler, Échap).
- [x] 4.2 Implémenter `src/ui/scores/HighScoreTable.vue`, `NameEntry.vue` et `src/ui/ConfirmDialog.vue` ; vérifier que les tests 4.1 passent.

## 5. Écrans (`game-screens`, `side-panel`)

- [x] 5.1 Écrire les tests des écrans : accueil avec tableau ou « Aucun score pour l'instant », effacement confirmé ou annulé, avertissement de stockage bloqué ; écran de fin avec score et rang, saisie préremplie, « Nouveau record ! », tableau mis en évidence après Entrée, tableau direct hors classement, Espace dans le pseudo sans rejouer, Échap vers l'accueil hors du champ ; record dans le panneau, battu en direct.
- [x] 5.2 Brancher le classement dans `App.vue`, `HomeScreen.vue`, `GameOverScreen.vue` et `GameScreen.vue` (record, rang atteint transmis à la fin) ; vérifier que les tests 5.1 et toute la suite passent.

## 6. Vérification

- [x] 6.1 Vérifier que `pnpm lint`, `pnpm type-check`, `pnpm test` et `pnpm build` passent, puis contrôler dans le navigateur intégré : fin de partie avec saisie du pseudo, tableau sur l'accueil, record dans le panneau, effacement avec confirmation, conservation après rechargement, aucune erreur dans la console. Noter dans `TODO.md` la séparation des scores entre Safari et l'application installée sur iPhone.
