# Design

## Context

Le moteur (`openspec/specs/`, archivé avec `add-game-engine`) expose `TABLE`, `createGame`, `tick`,
les événements et des requêtes en lecture. Ce change le rend visible et jouable ; les exigences
sont dans `specs/`, la motivation dans `proposal.md`. Rootkit 3D sert de modèle pour TresJS :
objets Three.js construits en code et montés par `<primitive>`, mise à jour par
`useLoop().onBeforeRender`, tests limités aux fonctions pures et aux constructions de géométries.

Contraintes structurantes :

- 60 images par seconde visées sur un téléphone récent, avec le moteur dans la même boucle ;
- la scène ne doit dupliquer aucune règle ni aucune coordonnée du moteur ;
- three et TresJS sont déjà installés (TresJS 5.12, three 0.186) : pas de nouvelle dépendance ;
- Vitest tourne en environnement node : pas de WebGL ni de canvas dans les tests.

## Goals / Non-Goals

**Goals :**

- Une table lisible au premier coup d'œil sur un écran de téléphone, avec une vraie profondeur.
- Une séparation nette : fonctions pures testées (repère, caméra, interpolation, lampes, horloge,
  mise en page de l'habillage, construction des géométries) et composants Vue minces.
- Une partie jouable dès ce change, pour régler la physique à l'œil.

**Non-Goals :**

- Pas d'écran d'accueil, de panneau latéral définitif, de commandes tactiles ni de pause
  automatique (`add-game-ui`).
- Pas de post-traitement (bloom, profondeur de champ), de modèle importé ni de texture externe.
- Pas de caméra qui suit la bille ni de secousse de l'image (le tilt viendra avec les règles).

## Decisions

### Arborescence

```
src/
  loop/
    fixedStep.ts          horloge pure (advanceClock, resetClock)
    frameDriver.ts        pilote d'images : ticks dus, états précédent/courant, événements, pause
  scene/
    coordinates.ts        repère : millimètres de la table → mètres du plateau, inclinaison
    dimensions.ts         hauteurs et épaisseurs des pièces (docs/jeu.md, section Apparence)
    palette.ts            couleurs de la scène
    camera.ts             pose de la caméra et cadrage selon le format
    interpolation.ts      bille et batteurs entre deux ticks, sauts
    lamps.ts              tableau des lampes et animations (spinner, portes, ports) par tick
    parts/
      walls.ts            capsules → géométrie fusionnée des murs, guides et rails
      bumpers.ts          socle, chapeau, anneau
      slingshots.ts       prismes de caoutchouc
      flipper.ts          contour effilé extrudé
      targets.ts          ports, patchs, inserts
      cabinet.ts          caisse, plateau, couloir du lanceur
    art/
      layout.ts           mise en page de l'habillage (pure)
      paint.ts            peinture du plateau sur un canvas (navigateur seulement)
    materials.ts          matériaux partagés (chrome, caoutchouc, plastique lumineux…)
    TableScene.vue        TresCanvas, caméra, lumières, environnement, assemblage
    StaticTable.vue       pièces fixes (une fois)
    MovingParts.vue       bille, batteurs, lanceur, ports, spinner, portes (à chaque image)
    LampLayer.vue         intensité des matériaux lumineux (à chaque image)
  preview/
    PreviewScreen.vue     écran provisoire : scène, clavier, score en surimpression
    keyboard.ts           touches → boutons du moteur
```

### Repère

Le plateau est un `Group` incliné de +6,5° autour de X ; à l'intérieur, `tableToLocal(x, y, h)`
donne `((x − 260) / 1000, h / 1000, (y − 530) / 1000)`. Toutes les pièces sont placées dans ce
groupe, en millimètres convertis, ce qui garde les hauteurs perpendiculaires au plateau. Le mètre
comme unité garde les ombres et la caméra dans des ordres de grandeur habituels pour Three.js.

Alternative écartée : **millimètres comme unité de scène**. Les distances de caméra et de lumière
deviendraient des milliers d'unités, et les biais d'ombre seraient plus délicats à régler.

### Caméra et cadrage

`PerspectiveCamera` de 34° de champ vertical. La direction de visée est fixe dans le repère du
plateau : 50° sous le plan du plateau, vers le fond, dans le plan `X = 0`. Le point visé est le
centre de la boîte de la caisse. `fitDistance(aspect)` cherche par dichotomie la plus petite
distance le long de l'axe pour laquelle les huit coins de la caisse (de −30 à 550 mm en `x`, de
−30 à 1 090 mm en `y`, de 0 à 90 mm de haut) se projettent avec 2 % de marge, puis recentre
verticalement l'image sur la caisse projetée. La fonction utilise les classes de calcul de Three.js
(`PerspectiveCamera`, `Vector3.project`), qui tournent sous node. TresJS fournit le format du
conteneur ; un `watch` sur ce format recadre la caméra.

Alternative écartée : **caméra orthographique**. Le cadrage serait trivial, mais on perdrait la
perspective qui fait le charme des flippers 3D des années 90.

### Pièces fixes et géométrie

- **Murs et guides** : chaque capsule de mur (`kind: 'wall'`) devient une boîte arrondie le long du
  segment (cylindres aux extrémités et boîte au milieu), de 30 mm de haut. Toutes sont fusionnées
  par matériau (`mergeGeometries` de `three/addons`) pour quelques appels de dessin seulement.
- **Arche et caisse** : la caisse est un cadre extrudé autour du contour du plateau, haut de 90 mm,
  et l'arche une bande courbe de 30 mm le long de ses segments.
- **Pare-feu** : socle noir (cylindre au rayon du moteur), anneau chromé, chapeau translucide
  lumineux de 50 mm de haut.
- **Lance-pierres** : prisme triangulaire extrudé depuis les trois sommets du moteur, caoutchouc
  blanc sur les côtés, face active bordée d'une bande lumineuse.
- **Batteurs** : contour effilé (cercle de 12 mm au pivot, de 6 mm au bout, tangentes communes),
  extrudé sur 25 mm avec un léger biseau, pivotant autour de son pivot.
- **Ports, patchs, inserts** : boîtes fines de 30 mm de haut le long de leur face ; inserts en
  disques ou flèches légèrement en relief, matériau émissif piloté par les lampes.
- **Backdoor, spinner, portes** : anneau sombre enfoncé ; palette rectangulaire sur un axe en travers
  du couloir ; volet métallique sur charnière.

Chaque fonction de construction prend la table du moteur en paramètre (valeur par défaut `TABLE`),
ce qui rend la fidélité testable (« une coordonnée changée déplace la pièce »).

### Matériaux, lumière et habillage

- `MeshStandardMaterial` partout ; environnement généré par `PMREMGenerator` à partir de
  `RoomEnvironment` (`three/addons`) pour les reflets du chrome, sans fichier.
- Une lumière directionnelle principale au-dessus du fond de la table, qui porte les ombres (carte
  de 1 024 × 1 024, PCF douce), une lumière hémisphérique faible, et `ACESFilmicToneMapping`.
- Les lampes sont des matériaux émissifs dont `emissiveIntensity` suit le niveau de la lampe ; pas
  de `PointLight` par lampe, trop coûteux sur téléphone.
- L'habillage est peint dans un canvas de 1 040 × 2 120 pixels (2 px/mm) en `paint.ts`, utilisé
  comme `map` du plateau (`CanvasTexture`, anisotropie maximale). `layout.ts` décide de la place
  des inscriptions, des inserts et des pistes ; il est pur et testé, `paint.ts` ne fait que dessiner.
- Palette (`palette.ts`, reprise dans `docs/jeu.md`) : plateau vert-noir de circuit imprimé, pistes
  de cuivre, vert néon pour les pare-feu et les inserts, cyan pour les couloirs du haut, ambre pour
  les ports, magenta pour les couloirs de sortie, rouge pour la backdoor, chrome pour les rails.
- `TresCanvas` : `antialias`, `shadows`, `dpr` borné à [1, 2], `clear-color` du fond de page.

### Interpolation

`interpolateBall(previous, current, alpha)` renvoie le point dessiné et sa visibilité ; il prend la
position courante quand la bille saute (numéro de bille ou phase changés, capture par la backdoor,
plus de 120 mm entre les deux ticks, soit plus que les 100 mm parcourus en un tick à 6 000 mm/s) et
cache la bille hors de la phase `playing`. `interpolateAngle` fait de même pour les batteurs. Le
recul du lanceur (`40 mm × compression`) s'applique à la tête et à la bille posée dessus.

### Lampes et animations en ticks

`lamps.ts` tient un petit état pur : pour chaque lampe, le tick de son dernier flash et sa durée ;
le tick de début du clignotement du banc ; le dernier lancer du spinner (tick et tours) ; le
dernier franchissement de chaque porte ; le tick de chute ou de remise en place de chaque port.
`recordEvents(lamps, events, tick)` le met à jour, et des requêtes donnent à un tick fractionnaire
(`tick + alpha`) le niveau d'une lampe, l'angle du spinner (décélération quadratique), l'ouverture
d'une porte et la hauteur d'un port. Le clignotement du banc prend le pas sur les flashs des ports
pendant sa durée. La lampe de la backdoor se calcule depuis l'état (`isBallHeld`), sans événement.
Tout est exprimé en ticks du moteur : déterministe et testable sans horloge.

### Boucle de jeu

`fixedStep.ts` reprend l'horloge de PacMac (60 ticks/s, au plus 6 ticks par image, abandon du
retard). `frameDriver.ts` encapsule l'état de la partie : `frame(nowMs)` joue les ticks dus avec
`readInput()`, garde `previous` et `current`, appelle `onEvents(eventsWithTicks)` et renvoie
`{ previous, current, alpha }`. `pause()` gèle, `resume()` remet l'horloge à zéro. Le pilote est
appelé depuis `useLoop().onBeforeRender` de TresJS avec `performance.now()` : une seule boucle
`requestAnimationFrame`, celle de TresJS. `src/loop/` n'importe ni Vue ni Three.js (règle ESLint).

Alternative écartée : **boucle `requestAnimationFrame` séparée** comme dans PacMac. Elle doublerait
les boucles et désynchroniserait le moteur du rendu.

### Écran provisoire

`PreviewScreen.vue` occupe toute la fenêtre : la scène et, en surimpression, le score, la bille en
cours et les touches. Clavier lu par `event.code` (indépendant d'AZERTY ou QWERTY) : batteur gauche
`ShiftLeft`, `ArrowLeft` ou `KeyZ` ; batteur droit `ShiftRight`, `ArrowRight` ou `Slash` ; lanceur
`Space`, `ArrowDown` ou `Enter` ; pause `KeyP` ; nouvelle partie `KeyN`. Il disparaîtra avec
`add-game-ui`, qui reprendra une version complète de ce clavier.

### Tests

Nouveau projet Vitest `scene` (node) pour `src/scene/**/*.test.ts` et `src/loop/**/*.test.ts`. Les
géométries Three.js se construisent sous node ; leurs boîtes englobantes et positions sont testées.
La peinture et les composants Vue sont vérifiés par la liste de contrôle visuelle de la dernière
tâche, dans le navigateur intégré, sur ordinateur et au format téléphone.

## Risks / Trade-offs

- [Performance sur téléphone] Ombres, reflets et dizaines de pièces → géométries fusionnées par
  matériau, une seule lumière à ombres, `dpr` plafonné à 2, mesure du temps d'image dans la liste
  de contrôle ; si besoin, ombres désactivables plus tard dans les réglages.
- [Lisibilité de la bille] Une bille de 27 mm sur un téléphone fait quelques pixels → chrome très
  contrasté sur un plateau sombre, ombre portée, caméra qui remplit l'écran.
- [Texture du plateau floue] 2 px/mm et anisotropie maximale ; mipmaps automatiques de la
  `CanvasTexture`.
- [Police des inscriptions] Le canvas utilise la police monospace du système, sans chargement de
  police web, pour éviter un plateau peint avant l'arrivée d'une police.
- [Écran provisoire jeté] Un peu de travail perdu → il reste minimal et son clavier passe dans
  `add-game-ui`.
