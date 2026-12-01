# ball-lifecycle Specification

## Purpose
Gérer la vie des billes d'une partie : perte par le bas de la table, pause de fin de bille, bille
suivante posée sur le lanceur et fin de partie après la troisième bille.

## Requirements

### Requirement: Perte de la bille

Une bille dont le centre dépasse `y = 1 074` SHALL être perdue, sauf si le bouclier la rend : un
événement SHALL donner le numéro de la bille, le bonus de la bille SHALL être compté (sauf pendant
un tilt), la partie SHALL passer en phase `ballLost` pour 120 ticks et la bille SHALL cesser d'être
simulée.

#### Scenario: Bille entre les batteurs

- **WHEN** la bille est lâchée immobile en (243, 900) avec les batteurs au repos et sans bouclier
- **THEN** elle est perdue dans les 2 s, avec un événement de perte de la bille 1

#### Scenario: Bille dans un couloir de sortie

- **WHEN** la bille descend le couloir de sortie droit depuis (464, 760) sans bouclier
- **THEN** elle est perdue dans les 2 s

### Requirement: Bille suivante

À la fin de la pause de fin de bille, s'il reste une bille ou une bille en réserve, la partie SHALL
repasser en phase `playing` avec la bille immobile sur la tête du lanceur et un événement de
nouvelle bille : le numéro suivant, ou le même numéro pour une bille rejouée. Le score, les ports
tombés, le rang, l'intrusion en cours, les couloirs allumés, le rollback et les autres états de la
table SHALL être conservés ; le bonus, le multiplicateur, le tilt, les avertissements, le bouclier
et le tir d'adresse SHALL repartir à neuf.

#### Scenario: Passage à la bille 2

- **WHEN** la bille 1 est perdue et qu'on applique 120 ticks
- **THEN** au 120e tick la phase est `playing`, la bille 2 est sur le lanceur et un événement
  annonce la bille 2, tandis qu'au 119e tick la phase était encore `ballLost`

### Requirement: Fin de partie

Après la pause qui suit la perte de la bille 3, s'il n'y a pas de bille en réserve, la partie SHALL
passer en phase `gameOver` avec un événement de fin de partie donnant le score final.

#### Scenario: Troisième bille perdue

- **WHEN** la bille 3 est perdue sans bille en réserve et qu'on applique 120 ticks
- **THEN** la phase est `gameOver` et un événement de fin de partie donne le score
