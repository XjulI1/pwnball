# Spec Delta

## Purpose

Gérer la vie des billes d'une partie : perte par le bas de la table, pause de fin de bille, bille
suivante posée sur le lanceur et fin de partie après la troisième bille.

## ADDED Requirements

### Requirement: Perte de la bille

Une bille dont le centre dépasse `y = 1 074` SHALL être perdue : un événement SHALL donner le numéro
de la bille, la partie SHALL passer en phase `ballLost` pour 120 ticks et la bille SHALL cesser
d'être simulée.

#### Scenario: Bille entre les batteurs

- **WHEN** la bille est lâchée immobile en (243, 900) avec les batteurs au repos
- **THEN** elle est perdue dans les 2 s, avec un événement de perte de la bille 1

#### Scenario: Bille dans un couloir de sortie

- **WHEN** la bille descend le couloir de sortie droit depuis (464, 760)
- **THEN** elle est perdue dans les 2 s

### Requirement: Bille suivante

À la fin de la pause de fin de bille, s'il reste une bille, la partie SHALL repasser en phase
`playing` avec le numéro de bille suivant, la bille immobile sur la tête du lanceur et un événement
de nouvelle bille. Le score, les ports tombés et les autres états de la table SHALL être conservés.

#### Scenario: Passage à la bille 2

- **WHEN** la bille 1 est perdue et qu'on applique 120 ticks
- **THEN** au 120e tick la phase est `playing`, la bille 2 est sur le lanceur et un événement
  annonce la bille 2, tandis qu'au 119e tick la phase était encore `ballLost`

### Requirement: Fin de partie

Après la pause qui suit la perte de la bille 3, la partie SHALL passer en phase `gameOver` avec un
événement de fin de partie donnant le score final.

#### Scenario: Troisième bille perdue

- **WHEN** la bille 3 est perdue et qu'on applique 120 ticks
- **THEN** la phase est `gameOver` et un événement de fin de partie donne le score
