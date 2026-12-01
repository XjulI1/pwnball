# plunger Specification

## Purpose
Lancer la bille depuis le couloir du lanceur : compression du ressort tant que le bouton est tenu,
vitesse de lancer selon la compression, et porte qui empêche la bille de revenir dans le couloir.

## Requirements

### Requirement: Compression du ressort

Tant que le bouton du lanceur est enfoncé, la compression SHALL augmenter de 1/60 par tick, de 0
jusqu'à 1, puis rester à 1.

#### Scenario: Compression progressive

- **WHEN** on tient le bouton du lanceur pendant 30 ticks
- **THEN** la compression vaut exactement 0,5

#### Scenario: Compression maximale

- **WHEN** on tient le bouton du lanceur pendant 90 ticks
- **THEN** la compression vaut 1

### Requirement: Lancer

Au relâchement du bouton, si la bille repose sur la tête du lanceur (centre dans le couloir et
`y ≥ 990`), elle SHALL partir vers le fond à `800 + 2 600 × compression` mm/s et un événement de
lancer SHALL donner cette vitesse. Dans tous les cas, la compression SHALL revenir à 0.

#### Scenario: Lancer à mi-course

- **WHEN** on tient le bouton du lanceur pendant 30 ticks sur une partie neuve, puis on le relâche
- **THEN** un événement de lancer annonce 2 100 mm/s et la bille monte le couloir

#### Scenario: Relâchement sans bille

- **WHEN** on tient puis relâche le bouton du lanceur alors que la bille est en (250, 600)
- **THEN** aucun événement de lancer n'est émis, la bille n'est pas poussée et la compression
  revient à 0

### Requirement: Sortie du couloir

Un lancer à pleine compression SHALL faire sortir la bille du couloir par la porte et l'amener sur
la table. Un lancer trop faible SHALL laisser la bille redescendre sur la tête du lanceur. La bille
qui franchit la porte du lanceur en sortant du couloir SHALL émettre un événement de sortie du
couloir, une seule fois par franchissement.

#### Scenario: Lancer à pleine compression

- **WHEN** on tient le bouton du lanceur pendant 60 ticks sur une partie neuve, puis on le relâche
- **THEN** dans les 3 s, un seul événement de sortie du couloir est émis, la bille passe au-dessus
  de `y = 60`, puis se retrouve sur la table à `x < 486` sans jamais revenir dans le couloir du
  lanceur

#### Scenario: Lancer trop faible

- **WHEN** on tient le bouton du lanceur pendant 6 ticks, puis on le relâche
- **THEN** dans les 3 s la bille revient reposer sur la tête du lanceur, à moins de 20 mm/s

### Requirement: Porte du lanceur

Une bille qui redescend l'arche par la droite SHALL rebondir sur la porte du lanceur et retomber
sur la table, jamais dans le couloir.

#### Scenario: Retour de l'arche

- **WHEN** la bille est en (500, 245) et descend à 800 mm/s
- **THEN** dans les 2 s elle se retrouve à `x < 486` et `y > 300`, sans être passée dans le
  couloir du lanceur
