# extra-ball Specification

## Purpose
Offrir une bille de plus au joueur qui force le réseau : l'intrusion Force brute allume la bille
supplémentaire, à aller chercher dans la backdoor.

## Requirements

### Requirement: Bille supplémentaire

Réussir Force brute SHALL allumer la bille supplémentaire avec un événement. La capture suivante par
la backdoor SHALL la donner, avec un événement : une bille en réserve, une seule au plus, et la
lampe s'éteint.

#### Scenario: Gain

- **WHEN** la bille supplémentaire est allumée et que la backdoor capture la bille
- **THEN** une bille est en réserve et la bille supplémentaire n'est plus allumée

#### Scenario: Une seule en réserve

- **WHEN** une bille est déjà en réserve et qu'une autre est gagnée
- **THEN** il n'y a toujours qu'une bille en réserve

### Requirement: Bille rejouée

À la fin de la pause qui suit une bille perdue, une bille en réserve SHALL être jouée à la place de
la bille suivante : même numéro de bille, bille sur le lanceur, un événement « rejoue la bille »,
et la réserve diminue d'une bille.

#### Scenario: Dernière bille rejouée

- **WHEN** la bille 3 est perdue avec une bille en réserve et qu'on applique 120 ticks
- **THEN** la phase est `playing`, la bille 3 est de nouveau sur le lanceur et la réserve est vide
