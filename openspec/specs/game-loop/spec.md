# game-loop Specification

## Purpose
Faire avancer une partie de flipper par ticks de 1/60 s avec l'état des boutons, à travers ses
phases, en émettant des événements, de façon pure, déterministe et sérialisable.

## Requirements

### Requirement: API de tick

`tick(state, input)` SHALL renvoyer un nouvel état et la liste ordonnée des événements du tick,
sans modifier l'état reçu. L'entrée SHALL donner l'état des trois boutons : batteur gauche, batteur
droit et lanceur, chacun enfoncé ou relâché, et une secousse facultative vers la gauche, la droite
ou le fond, donnée sur le seul tick où elle a lieu. `tickCount` SHALL augmenter de 1 à chaque tick,
quelle que soit la phase.

#### Scenario: État d'entrée intact

- **WHEN** on appelle `tick` sur un état puis on le compare à une copie faite avant l'appel
- **THEN** les deux sont égaux en profondeur

#### Scenario: Compteur de ticks

- **WHEN** on applique 10 ticks à une partie neuve
- **THEN** `tickCount` vaut 10

#### Scenario: Entrée sans secousse

- **WHEN** on applique un tick avec une entrée qui ne précise pas de secousse
- **THEN** le tick se déroule comme avec une secousse absente

### Requirement: Pas de temps fixe

Un tick SHALL représenter exactement 1/60 s de jeu, simulé en 10 sous-pas de 1/600 s. Toute durée
de `docs/jeu.md` donnée en secondes SHALL durer exactement `secondes × 60` ticks.

#### Scenario: Conversion des durées

- **WHEN** on convertit 1,5 s et 2 s en ticks
- **THEN** on obtient 90 et 120

### Requirement: Phases

Une partie SHALL être dans l'une des phases `playing` (bille sur la table ou sur le lanceur),
`ballLost` (pause de fin de bille) ou `gameOver`. En phase `gameOver`, un tick SHALL seulement
augmenter `tickCount`.

#### Scenario: Partie terminée figée

- **WHEN** on applique 60 ticks avec tous les boutons enfoncés à une partie en phase `gameOver`
- **THEN** l'état ne diffère que par `tickCount` et aucun événement n'est émis

### Requirement: Déterminisme

Deux parties créées avec la même graine et soumises à la même suite d'entrées SHALL produire
exactement les mêmes états et les mêmes événements. Le moteur SHALL n'utiliser ni l'horloge ni
`Math.random`.

#### Scenario: Deux parties identiques

- **WHEN** on joue deux fois 3 600 ticks d'une même suite d'entrées pseudo-aléatoire sur deux
  parties de même graine
- **THEN** les états finaux sont égaux en profondeur et les listes d'événements sont identiques

### Requirement: Sérialisation

L'état SHALL être du JSON pur : une partie sauvegardée en JSON puis relue SHALL se poursuivre
exactement comme l'originale.

#### Scenario: Aller-retour JSON

- **WHEN** on sérialise en JSON l'état d'une partie au 600e tick, qu'on le relit, puis qu'on
  applique les mêmes 600 ticks aux deux états
- **THEN** les deux états finaux sont égaux en profondeur

### Requirement: Performance

Le moteur SHALL simuler une minute de jeu (3 600 ticks) en moins d'une seconde sur l'ordinateur de
développement, pour laisser au rendu l'essentiel de chaque image sur téléphone.

#### Scenario: Une minute de jeu

- **WHEN** on applique 3 600 ticks d'entrées pseudo-aléatoires à une partie neuve
- **THEN** le calcul prend moins d'une seconde
