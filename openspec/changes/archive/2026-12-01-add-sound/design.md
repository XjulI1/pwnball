# Design

## Context

La session de jeu (`src/game/session.ts`) publie les événements de chaque image à des abonnés, avec
l'état qui les suit, et expose son statut (`playing`, `paused`, `resuming`, `over`). Le panneau a un
emplacement pour le bouton du son. PacMac a déjà un moteur de son Web Audio éprouvé : notes,
catalogue de séquences, programmation, correspondance pure des événements et composable. Ce change
le reprend et l'adapte au flipper. La motivation est dans `proposal.md`, les exigences dans
`specs/`.

## Goals / Non-Goals

**Goals :**

- Une correspondance événements → sons pure et testée ; le moteur Web Audio reste mince.
- Des sons courts et nets, lisibles même quand plusieurs éléments sont touchés à la suite.
- Aucun son avant le premier geste, aucune erreur quand Web Audio ou le stockage manquent.

**Non-Goals :**

- Pas de bruit de roulement, de musique de fond, de curseur de volume ni de vibrations.

## Decisions

### Arborescence

```
src/
  audio/
    notes.ts        nom de note → fréquence (repris de PacMac)
    catalog.ts      SoundId, Tone, Sequence, Burst ; séquences des sons et jingles
    schedule.ts     placement des notes et des salves dans le temps (repris de PacMac)
    cues.ts         événements d'une image → sons à jouer, limitation des chocs (pur)
    soundEngine.ts  moteur Web Audio : oscillateurs, bruit filtré, sourdine, pause
    useSound.ts     branchement sur la session : geste, touche M, abonnés, statut, préférence
  storage/
    localStore.ts   JSON protégé, préfixe `pwnball:` (repris de PacMac)
    soundPreference.ts
```

### Bruits mécaniques

Un flipper sonne d'abord mécanique. En plus des notes (`Tone`), une `Sequence` peut contenir des
salves de bruit (`Burst` : durée, filtre passe-bas ou passe-bande et sa fréquence, volume) jouées
à partir d'un tampon de bruit blanc d'une seconde créé une fois au déverrouillage. Le claquement d'un
batteur combine une salve grave et une note carrée très brève ; le « pop » d'un pare-feu une note
carrée qui glisse vers le grave sur une salve ; un choc un clic de bruit filtré.

### Correspondance des événements

`cuesFor(events, tick, memory)` renvoie `{ cues, memory }`. Un `SoundCue` porte l'identifiant du son,
un éventuel cran (multiplicateur, tours du spinner, cliquetis du bonus) et un volume relatif (chocs).
`memory` retient le tick du dernier clic de choc pour n'en jouer qu'un tous les 3 ticks ; elle
repart à zéro à chaque partie. Le volume d'un choc vaut `(vitesse − 80) / (2 000 − 80)`, borné entre
0,15 et 1.

### Moteur et composable

`SoundEngine` reprend celui de PacMac sans l'ambiance de surcharge : `unlock`, `setMuted`, `play`,
`suspend`, `resume`, `stopAll`, avec une fabrique de contexte injectable pour les tests.
`useSound(session, engine)` : déverrouillage au premier `pointerdown`, `keydown` ou `touchend`,
touche M par `event.key`, abonnement aux événements de la session, jingle de début au montage de
l'écran de partie, suspension en `paused`, reprise en `playing`, arrêt au démontage ; il renvoie
`{ muted, toggle }` pour le bouton du panneau. Le moteur est créé une seule fois par l'application
et passé à l'écran de partie, pour garder le même contexte audio d'une partie à l'autre.

### Catalogue

Tous les sons sont des compositions originales, courtes (moins de 0,4 s pour les sons de table),
avec des jingles plus longs pour le début de partie, la fin de partie, l'intrusion réussie et le
nouveau réseau (moins de 2 s). Ton « terminal de pirate » : ondes carrées et en dents de scie, petits
arpèges, bips de modem pour la backdoor, buzzer grave pour le tilt.

### Tests

Le projet Vitest `ui` (happy-dom) teste `cues.ts`, `catalog.ts`, `schedule.ts`, le stockage et
`useSound` avec un faux moteur ; `soundEngine.ts` est testé avec un faux contexte audio qui
enregistre les nœuds créés.

## Risks / Trade-offs

- [Saturation] Une bille qui ricoche entre deux pare-feu déclenche beaucoup de sons → chaque son de
  table est très court, et les chocs sont limités à un tous les 3 ticks.
- [Latence sur iOS] Un contexte audio créé tard peut retarder le premier son → déverrouillage au
  tout premier geste, dès l'accueil.
- [Mode silencieux d'iPhone] Il coupe aussi le son du jeu → comportement attendu sur iOS, rappelé
  dans `TODO.md`.
