## Why

Le moteur (`add-game-engine`) fait vivre une partie complète, mais rien ne permet encore de la
voir. La scène 3D est ce qui donne son identité à Pwnball : une table vue en plongée depuis le
joueur, comme les flippers sur PC des années 90, avec une bille chromée, des batteurs qui claquent
et des lampes qui réagissent à chaque coup. Il faut aussi la boucle temps réel qui fait avancer le
moteur à pas fixe quelle que soit la fréquence de l'écran, et un moyen de jouer tout de suite pour
régler la physique à l'œil avant que l'interface (`add-game-ui`) n'arrive.

## What Changes

- **Repère de la scène** : un point de la table en millimètres devient un point de la scène en
  mètres, sur un plateau incliné de 6,5° dont le fond est plus haut que l'avant.
- **Table en 3D** construite à partir de la géométrie du moteur (`TABLE`), sans recopier une
  coordonnée : plateau, caisse et rails, guides métalliques, arche, couloirs du haut, pare-feu
  (socle, chapeau lumineux, anneau), lance-pierres en caoutchouc, ports, patchs, backdoor, spinner,
  portes, couloirs du bas, couloir et tête du lanceur.
- **Habillage original** peint à la volée sur le plateau : circuit imprimé sombre, pistes de cuivre,
  logo Pwnball et inscriptions du thème (P W N, `:22 :80 :443`, BACKDOOR, TUNNEL, PATCH, ROLLBACK,
  FW-1 à FW-3), inserts lumineux sous les couloirs et devant les cibles. Aucun fichier image.
- **Pièces mobiles** : bille chromée avec reflets et ombre, batteurs qui tournent, tête du lanceur
  qui recule avec la compression, ports qui s'enfoncent, spinner qui tourne, portes qui
  basculent. La bille et les batteurs sont interpolés entre les deux derniers ticks.
- **Lampes** pilotées par les événements du moteur : chapeaux des pare-feu, lance-pierres, inserts
  des couloirs, ports, patchs, backdoor (qui pulse tant qu'elle tient la bille), flèche de
  l'orbite, spinner.
- **Caméra fixe** en plongée depuis le joueur, qui cadre toute la table quel que soit le format du
  conteneur (téléphone en portrait, fenêtre d'ordinateur).
- **Boucle à pas fixe** : horloge pure qui convertit le temps réel en ticks de 1/60 s, avec
  rattrapage plafonné et coefficient d'interpolation ; pilote d'images appelé par la boucle de
  rendu de TresJS, qui joue les ticks dus, collecte les événements et garde les deux derniers
  états.
- **Écran provisoire** : `App.vue` affiche la table et fait tourner une partie jouable au clavier
  (batteurs, lanceur, pause, nouvelle partie), avec le score et la bille en surimpression, en
  attendant `add-game-ui`.

## Capabilities

### New Capabilities

- `camera-view` : position et inclinaison de la caméra, cadrage de toute la table selon le format
  du conteneur.
- `table-rendering` : repère de la scène, pièces fixes construites depuis la table du moteur,
  matériaux et habillage du plateau.
- `moving-parts` : bille, batteurs, lanceur, ports, spinner et portes selon l'état du moteur,
  interpolation entre deux ticks.
- `lamp-effects` : allumage et extinction des lampes selon les événements du moteur.
- `frame-loop` : horloge à pas fixe, pilote d'images, collecte des événements, pause.

### Modified Capabilities

(aucune)

## Hors périmètre

Dans l'ordre des changes suivants :

1. `add-game-ui` : écrans (accueil, pause, fin de partie), panneau latéral (score, bille, rang,
   intrusion), commandes complètes au clavier et au doigt, pause automatique ; l'écran provisoire
   disparaît.
2. `add-table-rules` : intrusions et rangs, multiplicateur, bonus, tir d'adresse, bouclier,
   rollback, bille supplémentaire, tilt ; leurs lampes (couloirs allumés, rollback, bille
   supplémentaire) viendront s'ajouter au tableau des lampes.
3. `add-sound` : effets sonores et jingles, abonnés aux événements collectés par le pilote
   d'images.
4. `add-high-scores` : meilleurs scores et réglages.
5. `add-offline-pwa` : application installable et jouable hors ligne.

Pas de post-traitement (halo, bloom) ni de modèle 3D importé : tout est construit en géométrie
Three.js et en textures peintes. Pas de test automatisé des pixels : les fonctions pures et la
construction des géométries sont testées, le reste se vérifie par une liste de contrôle visuelle.

## Impact

- Aucune dépendance à installer : three et @tresjs/core sont déjà déclarés.
- `vite.config.ts` reçoit les options de compilation des gabarits de TresJS.
- Nouveaux dossiers `src/scene/` (repère, caméra, géométries, matériaux, habillage, lampes,
  interpolation, composants Vue de la scène) et `src/loop/` (horloge à pas fixe, pilote
  d'images) ; nouveau dossier `src/preview/` pour l'écran provisoire.
- Nouveau projet Vitest `scene` en environnement node ; règle ESLint qui garde `src/loop/` pur
  (sans Vue ni Three.js).
- `docs/jeu.md` reçoit une section « Apparence » (couleurs, hauteurs, inscriptions).
- Dépend de `add-game-engine` (`TABLE`, `GameState`, `GameEvent`, `tick`, requêtes). Le moteur
  n'est pas modifié ; la scène ne fait que lire son état.
