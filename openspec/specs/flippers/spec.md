# flippers Specification

## Purpose
Faire tourner les deux batteurs selon les boutons du joueur, frapper la bille avec la vitesse de
leur surface et la garder en berceau quand ils restent levés.

## Requirements

### Requirement: Rotation des batteurs

Tant que son bouton est enfoncé, un batteur SHALL tourner vers son angle levé à 30 rad/s ; bouton
relâché, il SHALL revenir vers son angle de repos à 20 rad/s. Il SHALL s'arrêter net à ses deux
butées. Les deux batteurs SHALL être indépendants.

#### Scenario: Montée du batteur gauche

- **WHEN** on enfonce le bouton gauche sur une partie neuve
- **THEN** le batteur gauche est à 1,35° (à 0,01° près) après 1 tick, à −27,30° après 2 ticks et
  à −28° à partir du 3e tick, tandis que le batteur droit reste à 150°

#### Scenario: Retour du batteur gauche

- **WHEN** on relâche le bouton gauche alors que le batteur est levé à −28°
- **THEN** il revient à 30° au 4e tick et pas avant

#### Scenario: Batteur droit

- **WHEN** on enfonce le bouton droit pendant 3 ticks
- **THEN** le batteur droit est à 208°

### Requirement: Événements des batteurs

Un événement SHALL signaler chaque batteur qui commence à monter ou à descendre, avec son côté.

#### Scenario: Appui puis relâchement

- **WHEN** on enfonce le bouton droit pendant 5 ticks puis on le relâche
- **THEN** un seul événement de montée du batteur droit est émis au 1er tick et un seul événement
  de descente au 6e

### Requirement: Frappe

La vitesse de la surface d'un batteur au point de contact SHALL s'ajouter au rebond de la bille, de
sorte qu'un batteur qui monte propulse la bille.

#### Scenario: Frappe d'une bille posée

- **WHEN** la bille repose immobile sur le batteur gauche au repos, à 50 mm du pivot, et qu'on
  enfonce le bouton gauche
- **THEN** dans les 6 ticks, la bille monte vers le fond à plus de 1 500 mm/s et son centre reste
  au-dessus de la surface du batteur

#### Scenario: Tir depuis le berceau

- **WHEN** la bille est en berceau sur le batteur gauche levé, qu'on relâche le bouton pendant
  20, 25 ou 30 ticks (le temps qu'elle descende le batteur) puis qu'on l'enfonce à nouveau
- **THEN** dans chaque cas la bille atteint la moitié haute de la table (`y < 500`) dans les 2 s,
  banc de serveurs compris

### Requirement: Berceau

Une bille qui tombe sur un batteur levé SHALL finir par s'immobiliser contre lui, du côté du pivot,
tant que le bouton reste enfoncé.

#### Scenario: Bille bloquée sur le batteur gauche

- **WHEN** la bille est lâchée immobile en (200, 860) au-dessus du batteur gauche levé, bouton
  enfoncé
- **THEN** au bout de 4 s sa vitesse est inférieure à 20 mm/s et elle est au contact du batteur
  gauche

### Requirement: Batteurs hors jeu

Pendant la pause de fin de bille, après la fin de partie et pendant un tilt, les boutons SHALL être
ignorés et les batteurs SHALL revenir au repos.

#### Scenario: Bouton enfoncé pendant la fin de bille

- **WHEN** la bille vient d'être perdue et qu'on enfonce le bouton gauche
- **THEN** le batteur gauche reste au repos et aucun événement de batteur n'est émis

#### Scenario: Bouton enfoncé pendant un tilt

- **WHEN** la table est en tilt et qu'on enfonce le bouton droit
- **THEN** le batteur droit reste au repos et aucun événement de batteur n'est émis
