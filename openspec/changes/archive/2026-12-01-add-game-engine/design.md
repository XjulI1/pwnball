# Design

## Context

Dépôt vierge (voir proposal.md, section Why). Ce change pose le socle technique et le moteur de
flipper sur lequel les changes suivants (scène 3D, interface, règles, son, meilleurs scores)
viendront se brancher. Les exigences fonctionnelles sont dans `specs/` ; ce document ne décrit que
la manière de les implémenter. La géométrie et les valeurs sont la référence de `docs/jeu.md`.

Contraintes structurantes :

- le moteur ne dépend ni de Vue, ni de Three.js, ni du DOM, pour être testé seul en environnement
  node ;
- il tourne en temps réel sur téléphone à côté d'un rendu 3D : un tick doit coûter une fraction de
  milliseconde ;
- il doit être déterministe pour que les tests rejouent une partie à l'identique et que l'éjection
  de la backdoor (puis les tirages des règles) reste reproductible ;
- son état doit être du JSON pur, pour les tests d'aller-retour et une éventuelle reprise de partie
  après la V1 ;
- la bille va jusqu'à 6 000 mm/s et les obstacles les plus fins n'ont aucune épaisseur (tête du
  lanceur) : rien ne doit être traversé.

## Goals / Non-Goals

**Goals :**

- Une API unique et étroite : créer une partie, avancer d'un tick avec l'état des boutons,
  interroger l'état.
- Une physique fidèle à un vrai flipper (dimensions, pente, batteurs), réglable par des constantes
  regroupées, et validée par des tirs de référence.
- Des événements assez riches pour piloter les animations 3D, les sons et les futures règles.
- Une table statique séparée de l'état dynamique, pour que l'état reste petit.

**Non-Goals :**

- Aucune boucle `requestAnimationFrame` ni réactivité Vue : la boucle temps réel viendra avec
  `add-game-ui`.
- Aucune coordonnée 3D : le moteur ne connaît que le plan de la table ; la scène fera la projection.
- Pas de rotation propre de la bille, de sauts ni de rampes : la bille reste dans le plan.
- Pas de multibille : une seule bille à la fois.
- Pas de règles au-delà des points de base (intrusions, multiplicateur, bonus, bouclier, rollback
  actif, tilt : `add-table-rules`).
- Pas de pause dans le moteur : mettre en pause, c'est cesser d'appeler `tick`.

## Decisions

### Arborescence

```
src/
  engine/
    index.ts              API publique (createGame, tick, TABLE, requêtes, constantes)
    types.ts              GameState, Phase, GameInput, GameEvent, Ball, FlipperState, ids
    units.ts              TICKS_PER_SECOND, SUBSTEPS, SUBSTEP_SECONDS, secondsToTicks, degToRad
    vector.ts             opérations sur Vec { x, y } (pures, plus variantes en place pour la boucle)
    rng.ts                générateur à graine
    table/
      layout.ts           données de docs/jeu.md (points, rayons, matériaux, capteurs)
      arcs.ts             découpe des arcs en segments
      table.ts            construction de TABLE : capsules, portes, capteurs, batteurs
    physics/
      constants.ts        gravité, ralentissement, vitesse max, restitutions, seuils
      capsule.ts          point le plus proche, contact bille/capsule (profondeur, normale)
      contact.ts          résolution d'un contact (dégagement, restitution, frottement, surface mobile)
      ball.ts             intégration d'un sous-pas (gravité, ralentissement, vitesse max)
      flippers.ts         rotation des batteurs et contact avec la bille
      plunger.ts          compression et lancer
    elements/
      bumpers.ts          poussée des pare-feu
      slingshots.ts       poussée des faces actives
      ports.ts            chute, banc complet, remise en place
      sensors.ts          capteurs circulaires, spinner, franchissement des portes
      saucer.ts           capture et éjection de la backdoor
    scoring.ts            points de base par événement
    lifecycle.ts          perte de bille, bille suivante, fin de partie
    setup.ts              createGame
    substep.ts            un sous-pas : batteurs, bille, contacts, éléments, capteurs
    tick.ts               un tick : copie, entrée, 10 sous-pas, phases, points
    queries.ts            requêtes en lecture (bille dans le couloir, sur le lanceur, en berceau…)
    testing/
      builders.ts         états sur mesure (bille placée et lancée, batteurs levés, ports, phase)
      run.ts              suite de ticks avec entrées fixes ou calculées, trace de la bille
      invariants.ts       bille dans la table, pénétration maximale des capsules
      autopilot.ts        joueur automatique à graine pour les longues parties
    *.test.ts             tests colocalisés
  App.vue
  main.ts
```

### Table statique, état dynamique

`TABLE` est construite une fois à l'import à partir de `layout.ts` et n'entre jamais dans l'état :
capsules (segment, rayon, matériau, élément associé), portes (capsule plus normale du côté
bloquant), capteurs circulaires, ligne du spinner, batteurs (pivot, longueur, rayons, angles),
backdoor. L'état ne garde que ce qui bouge :

```ts
type GameState = {
  tickCount: number
  phase: 'playing' | 'ballLost' | 'gameOver'
  phaseTicksLeft: number
  ballNumber: number
  score: number
  rngState: number
  ball: { x: number; y: number; vx: number; vy: number; heldTicks: number; saucerArmed: boolean }
  flippers: Record<'left' | 'right', { angle: number; angularVelocity: number }>
  buttons: { left: boolean; right: boolean; launch: boolean }
  plungerTicks: number
  ports: Record<'22' | '80' | '443', boolean>
  portsResetTicks: number
  occupiedSensors: SensorId[]
}
```

`buttons` garde l'entrée du tick précédent pour détecter appuis et relâchements (événements de
batteur, lancer au relâchement). `heldTicks > 0` signifie que la bille est tenue par la backdoor.

Alternative écartée : **matériaux et éléments dans l'état**. Ils ne changent jamais ; les copier à
chaque tick alourdirait la copie et la sérialisation sans rien apporter.

### Tick pur, sous-pas mutables

`tick` fait un `structuredClone` de l'état reçu, puis les 10 sous-pas modifient cette copie en
place : c'est le seul endroit où la mutation est permise, ce qui évite d'allouer des vecteurs dans
la boucle chaude. L'ordre d'un tick :

1. copie de l'état, `tickCount + 1` ;
2. en `gameOver` : fin ;
3. en `ballLost` : batteurs ramenés au repos (boutons ignorés), décompte, puis bille suivante ou
   fin de partie ;
4. en `playing` : événements d'appui et de relâchement des boutons, compression ou lancer ;
5. 10 sous-pas ;
6. remise en place différée des ports ;
7. conversion des événements en points (`scoring.ts`), avec un événement de points par gain ;
8. mémorisation des boutons.

Un sous-pas : rotation des batteurs, intégration de la bille (sauf tenue par la backdoor),
résolution des contacts (capsules statiques et ports debout, portes, batteurs, puis une seconde
passe sur les capsules pour les coins), poussées des éléments, capteurs, franchissements, capture
par la backdoor, test de perte.

### Unités et nombres

Millimètres, secondes et radians, en nombres à virgule flottante. Les durées sont saisies en
secondes dans les constantes et converties en ticks par `secondsToTicks` ; l'état ne contient que
des ticks. La compression du lanceur est un nombre entier de ticks tenus (`plungerTicks`, borné à
60), pour que 30 ticks donnent exactement 0,5.

Alternative écartée : **unités entières** comme dans PacMac. Les rotations des batteurs, les
normales de contact et les rebonds demandent des racines et des trigonométries ; des entiers
imposeraient une arithmétique en virgule fixe sans gain réel, puisque le déterminisme est garanti
par l'ordre fixe des opérations sur un même moteur JavaScript.

### Intégration et sous-pas

Euler semi-implicite sur 1/600 s : `v += g·dt`, puis `v *= 1 − 0,02·dt`, puis bornage à
6 000 mm/s, puis `p += v·dt`. À 6 000 mm/s, la bille avance de 10 mm par sous-pas, moins que son
rayon (13,5 mm) : son centre ne peut pas sauter par-dessus l'axe d'une capsule, même sans
épaisseur, et le contact est toujours détecté du bon côté.

Alternatives écartées : **détection continue des collisions** (calcul de l'instant d'impact), plus
exacte mais bien plus complexe pour les batteurs en rotation ; **pas variable** suivant la vitesse,
qui casserait le déterminisme par rapport au nombre de ticks.

### Contacts bille / capsule

Pour chaque capsule : point le plus proche du centre sur le segment, distance `d`, rayon de contact
`R = 13,5 + rayon de la capsule`. Si `d < R` :

- dégagement : la bille est replacée à `R` le long de la normale `n` ;
- vitesse relative à la surface (nulle sauf pour un batteur) : si sa composante normale `vn` est
  négative, elle est renvoyée à `−e·vn`, avec `e` le coefficient du matériau, ramené à 0 quand
  `|vn| < 30 mm/s` pour qu'une bille posée ne tremble pas ;
- frottement de Coulomb : la vitesse tangentielle perd au plus `0,1 × (1 + e) × |vn|` ;
- le contact renvoie la capsule touchée et la vitesse d'approche `|vn|`, que les éléments utilisent
  pour leurs seuils (pare-feu, lance-pierres, ports, patchs) et que les événements de choc
  transmettent au son.

Un seul événement par contact découle de ces seuils : un pare-feu ou un lance-pierres repousse la
bille au-delà de la zone de contact dès le premier sous-pas, et un contact au repos (bille qui roule
sur un rail) a une vitesse d'approche quasi nulle. Les chocs sur les rails n'émettent un événement
qu'au-delà de 80 mm/s.

Pas de structure d'accélération : environ 90 capsules, deux passes et 10 sous-pas font moins de
2 000 tests par tick.

### Batteurs

Un batteur est une capsule effilée qui tourne autour de son pivot. À chaque sous-pas, sa vitesse
angulaire vaut ±30 rad/s (montée) ou ±20 rad/s (descente) selon le bouton, et 0 à la butée ;
l'angle avance de `ω·dt` puis est borné. Le contact utilise le point le plus proche sur l'axe
pivot → bout, de paramètre `t`, avec le rayon `12 + (6 − 12)·t`. La vitesse de surface au point de
contact `Q` vaut `ω × (Q − pivot)`, soit `(−ω·(Qy − py), ω·(Qx − px))` dans notre repère ; elle est
soustraite avant le rebond et rajoutée après. Le berceau découle de la géométrie (batteur levé en
pente vers son pivot, guide du couloir de retour) et de la restitution nulle des petits contacts.

Alternative écartée : **batteur instantané** (angle levé en un tick). Il ferait traverser la bille
et n'aurait pas de vitesse de surface : plus de tir dosé selon le point d'impact.

### Portes à sens unique

Une porte est une capsule avec une normale côté bloquant `n`. Elle n'agit que si le centre de la
bille est du côté bloquant (`(P − A)·n > 0`) : une bille qui arrive de l'autre côté la traverse
librement, et une fois passée, le dégagement la pousse dans le sens où elle allait. Le
franchissement (changement de signe de `(P − A)·n` pendant un sous-pas, avec le point le plus
proche à l'intérieur du segment) émet la sortie du couloir pour la porte du lanceur et l'orbite
pour la porte de l'orbite.

### Capteurs et spinner

Les capteurs de couloir sont des cercles de rayon 14 mm testés sur le centre de la bille.
`occupiedSensors` liste ceux où se trouve la bille : l'entrée émet l'événement, la sortie retire le
capteur de la liste. Le spinner est une ligne : un changement de signe de `y − 420` entre le début
et la fin d'un sous-pas, avec `0 ≤ x ≤ 46`, le fait tourner selon la vitesse du moment.

### Ports et backdoor

Un port debout est une capsule de matériau « cible ». Touché au-delà de 250 mm/s, il tombe avant que
le rebond soit appliqué, ce qui laisse la bille continuer. Quand le troisième tombe,
`portsResetTicks` part à 60 et le décompte se fait à chaque tick ; à zéro, les ports se relèvent et
une bille qui chevaucherait un port est dégagée par la passe de contacts suivante.

La backdoor teste la distance et la vitesse de la bille à chaque sous-pas tant que `saucerArmed`
est vrai. À la capture, la bille est placée au centre avec une vitesse nulle et `heldTicks = 90`.
L'éjection tire un angle de `60° ± 4°` avec le générateur, donne la vitesse de 1 400 mm/s et passe
`saucerArmed` à faux jusqu'à ce que la bille soit sortie à plus de 30 mm du centre.

### Événements

Union discriminée par `type`, émise dans l'ordre :

- `flipperMoved { side, direction }` ;
- `ballLaunched { speed }`, `shooterLaneExited` ;
- `wallHit { material, speed }` (au-delà de 80 mm/s, pour le son) ;
- `bumperHit { id }`, `slingshotHit { side }`, `portDropped { id }`, `portBankCompleted`,
  `portsReset`, `patchHit { id }`, `laneEntered { lane }`, `spinnerSpun { turns }`,
  `orbitCompleted`, `saucerCaptured`, `saucerEjected { angle }` ;
- `pointsAwarded { points, source }` ;
- `ballLost { ballNumber }`, `ballReady { ballNumber }`, `gameOver { score }`.

### Générateur aléatoire

Mulberry32 avec état explicite (`rngState` dans `GameState`), dérivé de la graine dans
`createGame`. Le moteur n'utilise ni `Math.random` ni l'horloge ; ESLint l'impose sur
`src/engine/**` (`no-restricted-properties`, `no-restricted-globals`), ainsi que l'absence d'import
de `vue`, `three` et `@tresjs/*` (`no-restricted-imports`).

### Outils de test

- `builders.ts` : `gameWith({ ball, velocity, flippers, ports, phase, ballNumber, score })` part
  d'une partie neuve et place les éléments demandés.
- `run.ts` : `runTicks(state, ticks, input | (state, tick) => input)` renvoie l'état final, les
  événements cumulés et la trace des positions de la bille, pour écrire les tirs de référence
  (« dans les 3 s, la bille passe au-dessus de `y = 60` »).
- `invariants.ts` : bille dans le contour de la table (ou perdue), pénétration maximale de toutes
  les capsules et des batteurs.
- `autopilot.ts` : joueur à graine qui lance à une compression tirée au sort et lève chaque batteur
  quand la bille approche de son côté. Une partie automatique de 10 minutes de jeu vérifie les
  invariants à chaque tick et que la bille ne reste jamais immobile plus de 5 s hors du lanceur, de
  la backdoor et d'un berceau.

Les tests d'élément ou de rebond partent d'une bille placée sur la vraie table, à un endroit choisi
pour ne rien toucher d'autre que l'élément visé.

### Socle et dépendances

`package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `eslint.config.js`,
`pnpm-workspace.yaml` et `.gitignore` reprennent ceux de Rootkit 3D et PacMac, mêmes versions. Le
projet Vitest `engine` tourne en environnement node. Toutes les dépendances du projet sont
déclarées d'emblée ; la configuration de TresJS (`templateCompilerOptions`), de Tailwind et du plugin
PWA n'est ajoutée qu'avec les changes qui s'en servent. L'application affiche un écran d'accueil
provisoire « Pwnball ».

## Risks / Trade-offs

- [Sensation de jeu] Les valeurs réelles (pente de 6,5°, batteurs à 30 rad/s) peuvent paraître
  lentes ou molles à l'écran → toutes les constantes sont regroupées (`physics/constants.ts`,
  `table/layout.ts`), les tirs de référence protègent les comportements attendus, et le réglage fin
  se fera à l'œil dans `add-game-ui`, en mettant `docs/jeu.md` à jour.
- [Bille coincée] Deux obstacles proches ou un coin peuvent bloquer la bille → la partie
  automatique de 10 minutes échoue si la bille reste immobile plus de 5 s hors des positions de
  repos prévues ; la géométrie a été vérifiée pour que chaque passage laisse au moins 27 mm.
- [Tremblement au repos] Une bille posée sur un batteur levé pourrait vibrer sous l'effet des
  rebonds microscopiques → restitution nulle sous 30 mm/s d'approche.
- [Déterminisme entre moteurs JavaScript] `Math.sin` et `Math.cos` ne sont pas garantis identiques
  au bit près d'un moteur à l'autre → le déterminisme est garanti pour un même moteur (tests sous
  node, partie dans un même navigateur), ce qui suffit aux tests et aux tirages des règles ; un
  rejeu entre navigateurs n'est pas un objectif.
- [Copie à chaque tick] `structuredClone` d'un état d'une trentaine de champs coûte quelques
  microsecondes → mesuré par le test de performance (une minute de jeu en moins d'une seconde).
- [Dépendances inutilisées] Déclarer three, TresJS, Tailwind et le plugin PWA avant d'en avoir
  besoin → accepté pour ne demander qu'un `pnpm install` ; aucun code ne les importe avant leur
  change.
