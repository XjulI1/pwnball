# table-layout Specification

## Purpose
Décrire la table de Pwnball en données (contour, couloirs, obstacles, capteurs et batteurs) telle
que la définit `docs/jeu.md`, et garantir par ses invariants que la bille passe là où elle doit
passer et n'entre pas là où elle ne doit pas entrer.

## Requirements

### Requirement: Géométrie conforme à la référence

La table SHALL reprendre exactement les dimensions, les capsules (segments, points et rayons), les
capteurs, les batteurs et les matériaux de `docs/jeu.md`, dans le repère de ce document
(millimètres, origine en haut à gauche, `y` vers le joueur). La bille SHALL avoir un rayon de
13,5 mm.

#### Scenario: Dimensions

- **WHEN** on lit la table
- **THEN** la surface de jeu mesure 520 × 1 060 mm, la bille a un rayon de 13,5 mm et une bille est
  perdue au-delà de `y = 1 074`

#### Scenario: Arche du fond

- **WHEN** on lit les segments de l'arche
- **THEN** il y en a 32, chaque extrémité est à 260 mm du point (260, 260), le premier part de
  (0, 260) et le dernier arrive en (520, 260)

#### Scenario: Éléments nommés

- **WHEN** on lit les éléments de la table
- **THEN** on trouve les pare-feu FW-1, FW-2 et FW-3 en (195, 245), (305, 245) et (250, 330) de
  rayon 24, les ports 22, 80 et 443, les patchs A et B, les couloirs du haut P, W et N, les
  couloirs de retour et de sortie gauches et droits, le capteur du rollback, le spinner, la porte de
  l'orbite, la porte du lanceur, la backdoor en (98, 340) et les deux lance-pierres

#### Scenario: Batteurs

- **WHEN** on lit les batteurs
- **THEN** le batteur gauche pivote en (147, 960) entre 30° et −28°, le batteur droit en
  (339, 960) entre 150° et 208°, tous deux longs de 76 mm avec un rayon de 12 mm au pivot et de
  6 mm au bout

### Requirement: Passages dégagés

Une bille centrée dans chaque passage de la table SHALL n'être en contact avec aucune capsule :
couloir du lanceur, couloir de l'orbite, couloirs du haut, couloirs de retour, couloirs de sortie,
et espace entre les bouts des batteurs au repos.

#### Scenario: Bille dans chaque passage

- **WHEN** on place la bille en (503, 700) dans le couloir du lanceur, en (22, 450) dans l'orbite,
  en (200, 130), (250, 130) et (300, 130) dans les couloirs du haut, en (64, 790) et (422, 790)
  dans les couloirs de retour, en (22, 790) et (464, 790) dans les couloirs de sortie, et en
  (243, 1 000) entre les batteurs au repos
- **THEN** aucune de ces positions ne touche de capsule ni de batteur

### Requirement: Espaces fermés à la bille

L'espace entre le banc des ports et la paroi du lanceur SHALL être trop étroit pour la bille : toute
position de la bille dont le centre est dans cet espace SHALL toucher un port debout ou la paroi.

#### Scenario: Derrière le banc des ports

- **WHEN** on place la bille en `x = 474` pour toute valeur de `y` entre 455 et 565, ports debout
- **THEN** chaque position touche un port ou la paroi du lanceur

### Requirement: Portes à sens unique

La porte du lanceur SHALL laisser passer une bille qui sort du couloir vers le fond et SHALL
bloquer une bille qui arrive de l'arche. La porte de l'orbite SHALL laisser passer une bille qui
monte l'orbite dans le sens horaire et SHALL bloquer une bille qui arrive en sens inverse.

#### Scenario: Côtés des portes

- **WHEN** on interroge le côté bloquant de chaque porte
- **THEN** la porte du lanceur bloque le côté de l'arche (haut et gauche) et la porte de l'orbite
  bloque le côté des angles croissants au-delà de 235°
