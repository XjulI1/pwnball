# ball-physics Specification

## Purpose
Faire rouler la bille sur la table inclinée : gravité de la pente, ralentissement, rebonds sur les
capsules selon leur matériau, frottement, vitesse maximale, sans jamais traverser un obstacle.

## Requirements

### Requirement: Gravité de la pente

La bille libre SHALL accélérer vers le joueur (`y` croissant) de 1 110 mm/s², et SHALL perdre 2 %
de sa vitesse par seconde au roulement. Aucune force ne SHALL agir selon `x` en l'absence de
contact.

#### Scenario: Chute libre d'une seconde

- **WHEN** la bille est posée immobile en (250, 450) et qu'on applique 60 ticks sans contact
- **THEN** sa vitesse vers le joueur est comprise entre 1 090 et 1 110 mm/s, sa vitesse selon `x`
  est nulle et elle a descendu entre 540 et 560 mm

### Requirement: Vitesse maximale

La vitesse de la bille SHALL être bornée à 6 000 mm/s ; une vitesse plus grande SHALL être ramenée
à 6 000 mm/s sans changer de direction.

#### Scenario: Vitesse excessive

- **WHEN** la bille part de (250, 500) à 9 000 mm/s vers la droite
- **THEN** après un tick sa vitesse ne dépasse pas 6 000 mm/s et sa direction n'a pas changé

### Requirement: Rebond sur une capsule

Quand la bille touche une capsule en s'en approchant à au moins 30 mm/s, sa vitesse normale SHALL
être renvoyée, multipliée par le coefficient de restitution du matériau, et sa vitesse
tangentielle SHALL perdre au plus 0,1 fois l'impulsion normale. Une bille qui ne fait que reposer
contre une capsule (approche sous 30 mm/s) SHALL rouler le long d'elle sans frottement, de sorte
qu'elle ne puisse pas rester en équilibre sur un sommet arrondi. La bille SHALL être ramenée au
contact de la capsule, sans la pénétrer.

#### Scenario: Rebond sur un rail

- **WHEN** la bille arrive perpendiculairement sur le mur gauche à 1 000 mm/s, loin de tout autre
  obstacle
- **THEN** elle repart vers la droite à 450 mm/s, à 1 mm/s près

#### Scenario: Rebond sur du caoutchouc

- **WHEN** la bille arrive perpendiculairement sur le côté passif d'un lance-pierres à 1 000 mm/s
- **THEN** elle repart à 750 mm/s le long de la normale, à 1 mm/s près

#### Scenario: Frottement

- **WHEN** la bille arrive sur le mur gauche à 1 000 mm/s vers la gauche et 1 000 mm/s vers le
  joueur
- **THEN** sa vitesse vers le joueur à la fin du tick du rebond est comprise entre 855 et
  1 020 mm/s, et inférieure d'au moins 100 mm/s à celle d'une bille qui ne touche rien

#### Scenario: Bille posée sur un guide

- **WHEN** la bille est lâchée immobile en (274,56 ; 87,51), presque au sommet du guide des couloirs
  du haut en `x = 275`
- **THEN** elle s'est éloignée de plus de 30 mm de ce point au bout de 2 s

### Requirement: Aucune traversée

À toute vitesse admise, la bille SHALL ne jamais traverser une capsule ni un batteur : à la fin de
chaque tick, son centre SHALL rester du même côté de l'obstacle qu'avant, et elle SHALL ne pénétrer
aucune capsule de plus de 0,5 mm.

#### Scenario: Tir à pleine vitesse contre un guide

- **WHEN** la bille part de (150, 450) à 6 000 mm/s vers la gauche, droit sur le guide de l'orbite
- **THEN** sur les 10 ticks suivants, son centre reste à `x ≥ 63` et elle repart vers la droite

#### Scenario: Tir à pleine vitesse contre un pare-feu

- **WHEN** la bille part de (195, 400) à 6 000 mm/s vers le centre de FW-1
- **THEN** sur les 10 ticks suivants, son centre reste à plus de 37 mm du centre de FW-1
