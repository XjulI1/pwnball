# camera-view Specification

## Purpose
Montrer toute la table depuis le côté du joueur, en plongée et en perspective comme sur un flipper
réel, quel que soit le format de l'écran qui l'affiche.

## Requirements

### Requirement: Caméra fixe en plongée

La caméra SHALL rester immobile pendant la partie. Elle SHALL être placée dans le plan de symétrie
de la largeur de la table, du côté du joueur, et viser vers le fond avec un axe incliné de 50° sur
le plan du plateau, avec un champ vertical de 34°. La perspective SHALL faire paraître le fond de
la table plus étroit que l'avant.

#### Scenario: Axe de visée

- **WHEN** on calcule la pose de la caméra pour un conteneur de format 0,75
- **THEN** la caméra est à `X = 0`, son axe de visée fait 50° (à 0,1° près) avec le plateau et
  pointe vers le fond de la table

#### Scenario: Perspective

- **WHEN** on projette à l'écran les bords avant et arrière du plateau
- **THEN** le bord arrière occupe une largeur d'écran plus petite que le bord avant

### Requirement: Toute la table à l'écran

Pour tout format de conteneur (largeur sur hauteur) de 0,4 à 2,5, la caméra SHALL se placer à la
distance qui fait tenir toute la caisse de la table (plateau, rails et caisse jusqu'à 90 mm de
haut) dans l'image avec au moins 2 % de marge sur chaque bord, et la table SHALL remplir l'image :
un coin au moins de la caisse SHALL se trouver à moins de 6 % d'un bord.

#### Scenario: Téléphone en portrait

- **WHEN** on cadre la caméra pour un format de 0,46
- **THEN** les huit coins de la caisse se projettent à l'intérieur de l'image avec 2 % de marge et
  l'un d'eux est à moins de 6 % du bord gauche ou droit

#### Scenario: Autres formats

- **WHEN** on cadre la caméra pour des formats de 0,75, 1 et 1,78
- **THEN** chaque fois, les huit coins sont dans l'image avec 2 % de marge et l'un d'eux est à
  moins de 6 % d'un bord

### Requirement: Recadrage au redimensionnement

Quand le conteneur de la scène change de taille, la caméra SHALL être recadrée pour le nouveau
format sans changer d'inclinaison.

#### Scenario: Passage en paysage

- **WHEN** le format du conteneur passe de 0,46 à 1,78
- **THEN** la caméra se rapproche de la table et son axe garde 50° d'inclinaison
