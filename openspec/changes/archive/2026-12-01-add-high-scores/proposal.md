## Why

Une partie de Pwnball se termine sur un score qui disparaît aussitôt. Un flipper se joue pour battre
un record : le sien, celui d'un proche sur le même téléphone. Il faut conserver les meilleurs
scores avec le rang atteint, les montrer sur l'accueil et en fin de partie, et afficher pendant le
jeu le record à battre, dans l'emplacement que le panneau lui réserve depuis `add-game-ui`.

## What Changes

- **Classement** des 10 meilleurs scores (nom, score, rang atteint, date), conservé dans le
  navigateur avec le stockage protégé de `add-sound`.
- **Fin de partie** : si le score entre dans le classement, champ « Ton pseudo » (10 caractères au
  plus) prérempli avec le dernier pseudo saisi, annonce « Nouveau record ! » quand le premier est
  battu, puis tableau avec la ligne du joueur mise en évidence ; sinon tableau directement.
- **Accueil** : tableau des meilleurs scores, ou « Aucun score pour l'instant », bouton « Effacer les
  scores » avec une confirmation dans la page.
- **Panneau** : record à battre, égal au plus grand du meilleur score enregistré et du score en
  cours.
- **Robustesse** : entrées mal formées écartées, valeur illisible ignorée, avertissement sur
  l'accueil quand le navigateur bloque le stockage (le classement dure alors le temps de la session).
- **Saisie protégée** : pendant que le joueur tape son pseudo, Entrée, Espace et Échap ne
  commandent pas l'écran.

## Capabilities

### New Capabilities

- `high-scores` : classement, saisie du pseudo, tableau, effacement, record, persistance et
  robustesse.

### Modified Capabilities

- `game-screens` : l'accueil montre le tableau ; l'écran de fin propose la saisie du pseudo et le
  tableau.
- `side-panel` : le record s'affiche dans son emplacement.
- `keyboard-controls` : les touches des écrans ne commandent rien pendant la saisie dans un champ.

## Hors périmètre

- `add-offline-pwa` : application installable et jouable hors ligne.
- Après la V1 : classement partagé en ligne, statistiques (meilleure intrusion, temps de jeu),
  export des scores.

## Impact

- Nouveaux modules `src/storage/highScores.ts` (classement, validation, insertion) et
  `src/storage/useHighScores.ts` (état réactif, chargement, enregistrement, effacement), avec tests.
- Nouveaux composants `src/ui/scores/` (tableau, saisie du pseudo, résultats de fin) et
  `src/ui/ConfirmDialog.vue`.
- `App.vue` (classement partagé entre les écrans, rang atteint transmis à l'écran de fin),
  `HomeScreen.vue`, `GameOverScreen.vue`, `GameScreen.vue` (record dans le panneau),
  `useScreenKeys.ts` (champs de saisie ignorés).
- La session transmet le rang atteint avec le score final.
- Aucune dépendance à installer.
