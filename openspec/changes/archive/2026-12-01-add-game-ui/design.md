# Design

## Context

Le moteur et la scène sont dans `openspec/specs/`. La scène expose `TableScene.vue` et
`createTableFeed`, qui avance la partie à chaque image de TresJS et tient les lampes à jour ;
l'écran provisoire `src/preview/` les branche sur un clavier minimal. Ce change le remplace par une
vraie application, sur le modèle de PacMac (écrans, session, pause automatique, tests de composants
sous happy-dom) et de Rootkit 3D (Tailwind, écran de partie qui remonte sa scène à chaque partie).
La motivation est dans `proposal.md`, les exigences dans `specs/`.

Contraintes :

- la boucle reste celle de TresJS : l'interface ne lance aucune boucle `requestAnimationFrame` ;
- la scène 3D ne se rend pas sous happy-dom : les tests de composants la remplacent par un
  composant factice ;
- la réactivité Vue ne doit pas suivre l'état du moteur à chaque tick, seulement ce que le panneau
  affiche, et seulement quand ça change.

## Goals / Non-Goals

**Goals :**

- Une session testable sans navigateur réel (horloge et minuteries simulées).
- Des fonctions pures pour tout ce qui décide (touches, zones tactiles, messages, consigne,
  placement), des composants minces.
- Un panneau qui évoque l'afficheur d'un flipper des années 90 sans copier un jeu existant.

**Non-Goals :**

- Pas de règles de jeu (rang, intrusions, tilt) : seulement leurs emplacements.
- Pas de son, de meilleurs scores ni de PWA.
- Pas de réglage de la physique.

## Decisions

### Arborescence

```
src/
  theme.ts                couleurs de la page et de la barre du navigateur
  style.css               Tailwind et thème (@theme)
  App.vue                 bascule d'écrans : accueil, partie, fin
  game/
    keyboard.ts           touches → boutons et commandes (repris de src/preview/)
    touch.ts              suivi des doigts → batteurs
    controls.ts           réunion clavier + doigt, mode de la dernière commande
    messages.ts           événements → messages avec leurs points, fil des 4 derniers
    hint.ts               consigne du moment
    layout.ts             placement du panneau selon la taille de la fenêtre
    seed.ts               graine de partie
    session.ts            session de jeu (feed, statut, pause, compte à rebours, abonnés, fin)
    useAutoPause.ts       pause quand la page est masquée ou perd le focus
    useScreenKeys.ts      Entrée, Espace et Échap sur les écrans
    useWindowSize.ts      taille de la fenêtre réactive
  ui/
    screens/HomeScreen.vue, GameScreen.vue, GameOverScreen.vue
    panel/SidePanel.vue, MessageFeed.vue
    overlays/PauseOverlay.vue, ResumeCountdown.vue
    TouchLayer.vue        zones des batteurs et bouton « Lancer »
```

### Session de jeu

`createGameSession({ seed, schedule })` construit un `TableFeed` dont `readInput` lit les contrôles
réunis, et expose :

- `status` : `playing`, `paused`, `resuming` ou `over` ; `countdown` (3, 2, 1 ou `null`) ;
- `panel` : un `shallowRef` de `{ score, ballNumber, hint, messages }`, remplacé seulement quand
  une valeur change ;
- `controls` : l'état clavier et doigt ; `inputMode` (`keyboard` ou `touch`) ;
- `pause()`, `resume()`, `togglePause()`, `abandon()`, `onEvents(listener)` (renvoie la fonction de
  désinscription), `finalScore`.

`schedule(callback, ms)` remplace `setTimeout` dans les tests ; il sert au compte à rebours
(3 × 500 ms) et au délai de fin (1 500 ms après l'événement `gameOver`). La pause appelle
`driver.pause()`, la reprise `driver.resume()` à la fin du compte à rebours : le pilote remet son
horloge à zéro, d'où l'absence de rattrapage.

Pour que la consigne suive l'état sans événement (une bille trop faiblement lancée revient sur le
lanceur sans rien annoncer), `createTableFeed` reçoit un rappel facultatif `onFrame(frame)` appelé
après chaque avance ; la session y recalcule le panneau et ne le publie que s'il a changé. C'est le
seul ajout à la scène.

Alternative écartée : **état du moteur dans un `ref` profond**. Vue suivrait des dizaines de champs
à 60 Hz pour n'en afficher que quatre.

### Contrôles

- `keyboard.ts` garde la lecture par `code` de l'écran provisoire et ajoute `Escape` à la pause.
- `touch.ts` est un petit état pur : `down(pointerId, side)`, `up(pointerId)`, `cancel(pointerId)`,
  `sides()`. Le côté est fixé au contact (`x < largeur / 2`), ce qui garde le batteur sous un doigt
  qui glisse ; `TouchLayer.vue` utilise `setPointerCapture` pour recevoir le relâchement même hors de
  la zone.
- `controls.ts` combine les deux (`left = clavier.left || doigt.left`…) et retient le mode de la
  dernière commande, qui choisit la consigne et l'affichage du bouton « Lancer ».
- Le bouton « Lancer » est un élément à part, au-dessus de la couche tactile : ses événements ne
  remontent pas jusqu'aux zones des batteurs.
- La zone de jeu porte `touch-action: none`, `user-select: none` et `-webkit-touch-callout: none`,
  et neutralise `contextmenu` ; `index.html` garde `user-scalable=no`.

### Panneau et messages

- `messages.ts` : `messageFor(event)` donne le texte ou `null` ; `appendMessages(feed, events)`
  rattache à chaque message les `pointsAwarded` qui le suivent dans la même liste, puis garde les
  4 derniers, le plus récent en premier. Chaque message a un identifiant croissant pour les
  transitions de liste.
- `hint.ts` : `hintFor(state, mode)` selon les specs.
- `layout.ts` : `panelPlacement(width, height)` renvoie `side` ou `top`.
- `SidePanel.vue` : logo, score en grands chiffres à chasse fixe façon afficheur, bille, consigne,
  fil des messages, bouton pause, et les emplacements réservés (`rank`, `mission`, `record`,
  `sound`) rendus seulement quand une donnée leur est passée.

### Écrans et navigation

`App.vue` tient `screen` (`home`, `game`, `over`), le score final et un compteur de parties utilisé
comme `:key` de `GameScreen` : chaque partie remonte sa scène et sa session, et le démontage arrête
tout. `GameScreen` crée la session, installe le clavier et la pause automatique, et émet `over`
(avec le score) ou `quit`. Les écrans d'accueil et de fin utilisent `useScreenKeys`.

### Style

Tailwind 4 par `@tailwindcss/vite` ; `@theme` reprend la palette de la table (`docs/jeu.md`) :
fond, panneau, ligne, néon, cyan, ambre, magenta, encre et texte atténué. Polices système, chasse
fixe pour les chiffres et les titres, comme dans Rootkit 3D. Composants maison (`.btn`,
`.btn-primary`, `.panel-card`, `.overlay`), cibles tactiles d'au moins 44 px, focus visible, marges
des zones sûres. `prefers-reduced-motion` coupe les transitions du fil des messages.

### Tests

Nouveau projet Vitest `ui` (happy-dom) pour `src/game/**` et `src/ui/**`. `TableScene` est
remplacé par un composant factice dans les tests de `GameScreen`. Les minuteries passent par
`schedule` ou par les minuteries simulées de Vitest.

## Risks / Trade-offs

- [Deux mains sur un téléphone] Les pouces peuvent masquer les bas de la table → les zones couvrent
  toute la hauteur de la table, pas seulement le bas ; le bouton « Lancer » est petit et à droite,
  là où se trouve le couloir du lanceur.
- [Focus perdu pendant un glissement] → `pointercancel` et la perte de focus relâchent tout.
- [Pause automatique trop zélée] Un clic dans une autre fenêtre met en pause → voulu : on ne perd
  jamais une bille par inadvertance.
- [Panneau trop haut sur petit téléphone] Le bandeau du haut reste compact (score, bille, consigne
  et le dernier message seulement) ; le fil complet n'apparaît qu'en panneau latéral.
