# frame-loop Specification

## Purpose
Faire avancer le moteur en temps réel à 60 ticks par seconde quelle que soit la fréquence de
l'écran, et fournir à chaque image les deux derniers états, le coefficient d'interpolation et les
événements joués.

## Requirements

### Requirement: Horloge à pas fixe

L'horloge SHALL convertir le temps réel en un nombre entier de ticks de 1/60 s à jouer à chaque
image, et en un coefficient d'interpolation compris dans [0, 1[. La première image SHALL démarrer
l'horloge sans jouer de tick. Une image SHALL jouer au plus 6 ticks ; le retard au-delà SHALL être
abandonné, sans rattrapage aux images suivantes.

#### Scenario: Démarrage

- **WHEN** l'horloge reçoit sa première image à 1 000 ms
- **THEN** elle joue 0 tick avec un coefficient de 0

#### Scenario: Images régulières

- **WHEN** l'horloge démarrée à 1 000 ms reçoit des images à 1 050 ms puis à 1 060 ms
- **THEN** elle joue 3 ticks avec un coefficient de 0 à 1 050 ms, puis 0 tick avec un coefficient
  de 0,6 à 1 060 ms

#### Scenario: Longue interruption

- **WHEN** l'horloge démarrée à 0 ms reçoit une image à 1 000 ms puis une à 1 016,7 ms
- **THEN** elle joue 6 ticks à 1 000 ms, puis 1 tick à 1 016,7 ms

### Requirement: Pilote d'images

À chaque image, le pilote SHALL jouer les ticks dus en lisant les boutons une fois par tick, garder
l'état précédent et l'état courant, et transmettre dans l'ordre les événements joués avec le
numéro de tick qui les a produits.

#### Scenario: Ticks joués et états gardés

- **WHEN** le pilote joue 3 ticks lors d'une image
- **THEN** l'état courant a avancé de 3 ticks, l'état précédent est celui du 2e de ces ticks, et
  les boutons ont été lus 3 fois

#### Scenario: Événements transmis

- **WHEN** un lancer a lieu pendant une image
- **THEN** l'événement de lancer est transmis avec le numéro de son tick, dans l'ordre des
  événements de l'image

### Requirement: Pause

En pause, le pilote SHALL ne jouer aucun tick et garder ses états. À la reprise, le temps passé en
pause SHALL être ignoré : l'horloge redémarre à l'image suivante.

#### Scenario: Pause et reprise

- **WHEN** le pilote est mis en pause pendant 2 s puis repris
- **THEN** aucun tick n'est joué pendant la pause, et la première image après la reprise ne joue
  aucun tick
