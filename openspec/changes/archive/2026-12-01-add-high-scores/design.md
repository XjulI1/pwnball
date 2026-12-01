# Design

## Context

Le stockage protégé (`src/storage/localStore.ts`, préfixe `pwnball:`) existe depuis `add-sound`. Le
panneau a un emplacement `record`, l'écran de fin reçoit le score final, et la session connaît le
rang du joueur. PacMac a déjà résolu ce problème : module pur du classement, composable réactif,
tableau, saisie du nom, boîte de confirmation dans la page. Ce change le reprend. La motivation est
dans `proposal.md`, les exigences dans `specs/`.

## Goals / Non-Goals

**Goals :**

- Un module pur du classement, testé sans navigateur.
- Un seul état réactif du classement, partagé par l'accueil, la partie et l'écran de fin.
- Aucune erreur quand le stockage est bloqué, plein ou corrompu.

**Non-Goals :**

- Pas de classement en ligne, de statistiques ni d'export.

## Decisions

### Données

```ts
type HighScore = { name: string; score: number; rank: string; date: string }  // date ISO 8601
```

Le rang est conservé sous son nom (« Hacker »), tel qu'affiché, pour qu'un renommage futur des rangs
ne fausse pas les anciens scores. Clés : `pwnball:high-scores` (tableau) et `pwnball:last-name`
(chaîne).

### Modules

- `src/storage/highScores.ts` (pur) : `qualifies`, `insertHighScore` (place sous les égaux, garde
  10 lignes, renvoie la place), `normalizeName` (espaces retirés, 10 caractères), `parseHighScores`
  (entrées valides seulement, triées, 10 au plus), `formatDate` (« 01/12/2026 »), `recordOf(scores,
  score)`.
- `src/storage/useHighScores.ts` : `scores`, `lastName`, `storageAvailable` (réactifs), `best`,
  `save(entry)` (insère, écrit, mémorise le pseudo, renvoie la place), `clear()`. Si l'écriture
  échoue, le classement reste en mémoire. Créé une fois dans `App.vue` et passé aux écrans.
- `main.ts` appelle `neutralizeBlockedStorage()` avant de monter l'application, comme dans PacMac,
  pour qu'un accès bloqué à `localStorage` ne lève plus jamais d'erreur ensuite.

### Écrans et composants

- `src/ui/scores/HighScoreTable.vue` : tableau (place, pseudo, score, rang, date), ligne mise en
  évidence par sa place, message du tableau vide.
- `src/ui/scores/NameEntry.vue` : formulaire « Ton pseudo », `maxlength` 10, bouton
  « Enregistrer » désactivé si le pseudo normalisé est vide, envoi par Entrée.
- `src/ui/ConfirmDialog.vue` : boîte de confirmation dans la page (le viewer et certains navigateurs
  ignorent `window.confirm`), focus sur « Annuler », Échap annule.
- `GameOverScreen.vue` : score, rang atteint, « Nouveau record ! » le cas échéant, saisie puis
  tableau mis en évidence, ou tableau directement.
- `HomeScreen.vue` : tableau, bouton « Effacer les scores » avec confirmation, avertissement de
  stockage bloqué.
- `GameScreen.vue` : reçoit le meilleur score enregistré et affiche `max(meilleur, score)` dans le
  panneau ; à la fin, émet le score et le rang atteint.

### Touches des écrans

`useScreenKeys` ignore les événements dont la cible est un champ de saisie (`input`, `textarea`,
`select` ou élément éditable) ; Entrée y déclenche l'envoi natif du formulaire.

## Risks / Trade-offs

- [Données de site effacées] Le classement disparaît avec elles → limite acceptée d'un jeu sans
  compte ; l'avertissement couvre le stockage bloqué.
- [Safari et application installée] Sur iPhone, les scores de Safari et de l'application installée
  sont séparés → rappelé dans `TODO.md`, comme pour PacMac.
