# camera-view Specification

## Purpose
Montrer toute la table depuis le côté du joueur, en plongée et en perspective comme sur un flipper
réel, quel que soit le format de l'écran qui l'affiche.

## Requirements

### Requirement: Caméra fixe en plongée

La caméra SHALL rester immobile pendant la partie. Elle SHALL être placée dans le plan de symétrie
de la largeur de la table, du côté du joueur, et viser vers le fond avec un champ vertical de 34°.
Son axe SHALL être incliné de 50° sur le plan du plateau pour un conteneur au moins aussi large que
haut, puis de plus en plus, linéairement, quand le conteneur s'allonge, jusqu'à 66° pour un format
(largeur sur hauteur) de 0,46 ou moins. La perspective SHALL faire paraître le fond de la table plus
étroit que l'avant.

#### Scenario: Axe de visée

- **WHEN** on calcule la pose de la caméra pour un conteneur de format 1,78, puis 0,46
- **THEN** la caméra est à `X = 0`, pointe vers le fond de la table, et son axe fait 50° puis 66°
  (à 0,1° près) avec le plateau

#### Scenario: Perspective

- **WHEN** on projette à l'écran les bords avant et arrière du plateau
- **THEN** le bord arrière occupe une largeur d'écran plus petite que le bord avant

### Requirement: Toute la table à l'écran

Pour tout format de conteneur de 0,4 à 2,5, la caméra SHALL se placer à la distance qui fait tenir
le plateau et ses rails (les coins du plateau à sa hauteur et au sommet des rails) dans l'image avec
au moins 2 % de marge sur chaque bord ; la caisse peut être coupée au bord. En portrait, une bande
en bas de l'image SHALL rester libre pour les boutons tactiles : 11 % de la hauteur pour un format
de 0,46 ou moins, de moins en moins jusqu'à rien pour un format de 1. La table SHALL remplir l'image :
un coin au moins SHALL se trouver à moins de 4 % d'un bord ou de la bande.

#### Scenario: Téléphone en portrait

- **WHEN** on cadre la caméra pour un format de 0,46
- **THEN** les coins du plateau et des rails se projettent dans l'image avec 2 % de marge, au-dessus
  de la bande de 11 %, et l'un d'eux est à moins de 4 % d'un bord

#### Scenario: Autres formats

- **WHEN** on cadre la caméra pour des formats de 0,556, 0,75, 1, 1,78 et 2,5
- **THEN** chaque fois, les coins sont dans l'image avec 2 % de marge, au-dessus de la bande
  réservée, et l'un d'eux est à moins de 4 % d'un bord ou de la bande

#### Scenario: Table agrandie au téléphone

- **WHEN** on cadre la caméra pour un format de 0,556
- **THEN** le bord avant du plateau couvre plus de 95 % de la largeur de l'image et le plateau plus
  de 80 % de sa hauteur

### Requirement: Recadrage au redimensionnement

Quand le conteneur de la scène change de taille, la caméra SHALL être recadrée pour le nouveau
format, avec l'inclinaison et la bande réservée de ce format.

#### Scenario: Passage en paysage

- **WHEN** le format du conteneur passe de 0,46 à 1,78
- **THEN** la caméra se rapproche de la table et son inclinaison passe de 66° à 50°
