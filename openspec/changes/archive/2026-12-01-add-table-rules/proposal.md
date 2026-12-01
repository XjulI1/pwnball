## Why

Pwnball se joue de bout en bout, mais seulement pour le score : rien ne donne d'objectif au joueur
ni ne récompense un tir précis. Les règles de `docs/jeu.md` font de la table un vrai flipper au
thème hacker : des intrusions à réussir pour monter de rang jusqu'à Root, un multiplicateur à
construire, des tirs qui sauvent la bille, et le tilt qui punit celui qui secoue trop. Le panneau
latéral a déjà ses emplacements pour le rang et l'intrusion ; il ne manque que les règles.

## What Changes

- **Intrusions et rangs** : cinq intrusions enchaînées (Reconnaissance, Scan de ports, Force brute,
  Tunnel, Backdoor) avec leur objectif, leur progression conservée d'une bille à l'autre et leur
  récompense ; six rangs de Script kiddie à Root ; un nouveau réseau, aux récompenses doublées,
  après la cinquième.
- **Multiplicateur de bonus** : couloirs du haut qui s'allument, multiplicateur qui monte d'un cran
  (jusqu'à ×5) quand les trois sont allumés, décalage des couloirs allumés à chaque appui sur un
  batteur.
- **Bonus de fin de bille** : cumul pendant la bille, ajouté au score multiplié à la perte de la
  bille, avec un événement de décompte.
- **Tir d'adresse** : un couloir du haut tiré au sort à chaque bille, 50 000 points s'il est le
  premier traversé dans les 5 s qui suivent la sortie du couloir du lanceur.
- **Bouclier** : bille rendue sur le lanceur si elle est perdue dans les 10 s qui suivent la sortie
  du couloir du lanceur, une fois par bille.
- **Rollback** : allumé en début de partie, il renvoie la bille vers le fond depuis le couloir de
  sortie gauche, s'éteint, et se rallume quand les deux patchs sont touchés.
- **Bille supplémentaire** : allumée à la backdoor par l'intrusion Force brute, gagnée à la capture
  suivante, jouée à la perte de la bille en cours sans changer de numéro.
- **Secousses et tilt** : nouvelle entrée du moteur ; une secousse pousse la bille de 150 mm/s,
  compte un avertissement qui s'efface après 4 s, et la troisième en cours déclenche le tilt
  (batteurs morts, plus aucun point, bonus perdu jusqu'à la perte de la bille).
- **Commandes** : secousses au clavier (`KeyX` vers la gauche, `Period` vers la droite, `ArrowUp`
  vers le fond) et bouton « Secouer » au doigt.
- **Panneau** : rang et intrusion en cours avec sa progression, messages des règles (intrusion
  réussie, multiplicateur, tir d'adresse, bouclier, rollback, bille supplémentaire, avertissement,
  tilt, décompte du bonus), consignes « Bouclier actif » et « TILT ».
- **Lampes** : couloirs allumés, couloir du tir d'adresse qui clignote, rollback, bille
  supplémentaire, multiplicateur ×2 à ×5, bouclier, avec leurs inserts et inscriptions.

## Capabilities

### New Capabilities

- `intrusions-and-ranks` : intrusions, objectifs, progression, récompenses, rangs et réseaux.
- `bonus-multiplier` : couloirs allumés, décalage, multiplicateur, bonus de fin de bille.
- `skill-shot` : couloir tiré au sort, délai et récompense.
- `ball-save` : bouclier après la sortie du couloir du lanceur.
- `rollback` : renvoi de la bille depuis le couloir de sortie gauche et rallumage par les patchs.
- `extra-ball` : allumage, gain et bille rejouée.
- `tilt` : secousses, avertissements, tilt et ses effets.

### Modified Capabilities

- `game-loop` : l'entrée du tick reçoit une secousse facultative.
- `game-setup` : l'état initial comprend l'état des règles.
- `ball-lifecycle` : bouclier, décompte du bonus et bille supplémentaire à la perte de la bille.
- `scoring` : plus aucun point pendant un tilt.
- `flippers` : batteurs morts pendant un tilt.
- `lamp-effects` : lampes allumées par les règles dès le début de partie, nouvelles lampes et
  inserts.
- `side-panel` : rang et intrusion affichés, messages et consignes des règles.
- `keyboard-controls` : touches de secousse.
- `touch-controls` : bouton « Secouer ».

## Hors périmètre

Dans l'ordre des changes suivants :

1. `add-sound` : effets sonores et jingles, abonnés aux événements du moteur, bouton du son et
   touche M.
2. `add-high-scores` : meilleurs scores et record dans le panneau.
3. `add-offline-pwa` : application installable et jouable hors ligne.

Le réglage fin de la physique reste prévu dans son propre change (`TODO.md`). Après la V1 :
multibille, secousse par le mouvement du téléphone.

## Impact

- Moteur : nouveau module `src/engine/rules/`, état `rules` dans `GameState`, champ `nudge` dans
  `GameInput`, nouveaux événements et nouvelles sources de points ; `lifecycle.ts`, `scoring.ts`,
  `tick.ts` et la rotation des batteurs en tiennent compte. Les tests existants qui comparent l'état
  initial complet ou l'entrée du tick sont mis à jour.
- Scène : nouvelles lampes et inserts dans `lampIds.ts`, `lamps.ts` et `art/layout.ts`.
- Interface : `controls.ts` (secousses), `keyboard.ts`, `messages.ts`, `hint.ts`, panneau et couche
  tactile.
- `docs/jeu.md` : précisions sur les points laissés ouverts (bille rejouée, délais, décalage des
  couloirs) et nouveaux inserts dans la section Apparence.
- Aucune dépendance à installer.
