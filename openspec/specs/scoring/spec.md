# scoring Specification

## Purpose
Attribuer les points de base de chaque élément de la table, tels que les fixe `docs/jeu.md`, et
les cumuler dans le score de la partie.

## Requirements

### Requirement: Points de base

Chaque élément touché SHALL ajouter au score les points de `docs/jeu.md` : pare-feu 1 000,
lance-pierres 100, couloir du haut 2 500, port qui tombe 5 000, banc complet 25 000, patch 3 000,
serveur 3 000, tour de spinner 250, orbite 10 000, backdoor 15 000, couloir de retour 1 000,
couloir de sortie 5 000. Le rollback ne rapporte rien. Pendant un tilt, aucun élément SHALL ne
rapporter de point.

#### Scenario: Points par événement

- **WHEN** un tick émet un événement de pare-feu, de lance-pierres, de couloir du haut, de port, de
  banc complet, de patch, de serveur, de spinner à 6 tours, d'orbite, de capture par la backdoor,
  de couloir de retour ou de couloir de sortie
- **THEN** le score augmente respectivement de 1 000, 100, 2 500, 5 000, 25 000, 3 000, 3 000,
  1 500, 10 000, 15 000, 1 000 et 5 000

#### Scenario: Dernier port du banc

- **WHEN** la bille fait tomber le troisième port du banc
- **THEN** le score augmente de 30 000 sur ce tick

#### Scenario: Pendant un tilt

- **WHEN** la bille touche FW-2 pendant un tilt
- **THEN** le score ne change pas et aucun événement de points n'est émis

### Requirement: Événement de points

Chaque gain de points SHALL émettre un événement donnant le nombre de points et l'élément qui les
rapporte, pour que l'interface puisse les afficher.

#### Scenario: Points d'un pare-feu

- **WHEN** la bille touche FW-2
- **THEN** un événement de points annonce 1 000 points pour FW-2
