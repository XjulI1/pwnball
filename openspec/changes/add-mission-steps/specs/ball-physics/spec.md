# Spec Delta

## MODIFIED Requirements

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
