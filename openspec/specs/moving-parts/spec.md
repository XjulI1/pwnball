# moving-parts Specification

## Purpose
Montrer à chaque image ce qui bouge sur la table (bille, batteurs, lanceur, ports, spinner,
portes) selon l'état du moteur, avec un mouvement fluide entre deux ticks.

## Requirements

### Requirement: Bille interpolée

La bille SHALL être dessinée à la position interpolée entre le tick précédent et le tick courant,
selon le coefficient d'interpolation de l'image. Quand la bille saute d'un point à un autre (nouvelle
bille, capture par la backdoor, changement de phase, ou plus de 120 mm entre les deux ticks), elle
SHALL être dessinée à sa position courante.

#### Scenario: Entre deux ticks

- **WHEN** la bille passe de (200, 600) à (210, 580) d'un tick au suivant et que le coefficient
  vaut 0,25
- **THEN** elle est dessinée en (202,5, 595)

#### Scenario: Nouvelle bille

- **WHEN** la bille 2 vient d'être posée sur le lanceur et que le coefficient vaut 0,5
- **THEN** elle est dessinée sur le lanceur, en (503, 1 016,5)

### Requirement: Bille hors jeu

La bille SHALL être cachée pendant la pause de fin de bille et après la fin de partie.

#### Scenario: Bille perdue

- **WHEN** la partie est en phase `ballLost`
- **THEN** la bille n'est pas visible

### Requirement: Batteurs interpolés

Chaque batteur SHALL être dessiné à l'angle interpolé entre le tick précédent et le tick courant.

#### Scenario: Batteur qui monte

- **WHEN** le batteur gauche passe de 30° à 1,35° d'un tick au suivant et que le coefficient vaut
  0,5
- **THEN** il est dessiné à 15,675°

### Requirement: Lanceur

La tête du lanceur SHALL reculer vers le joueur de 40 mm × la compression. Tant que la bille repose
sur le lanceur, elle SHALL être dessinée reculée d'autant.

#### Scenario: Ressort à mi-course

- **WHEN** la compression vaut 0,5 et que la bille repose sur le lanceur
- **THEN** la tête du lanceur et la bille sont dessinées 20 mm plus près du joueur

### Requirement: Ports qui s'enfoncent

Un port qui tombe SHALL s'enfoncer sous le plateau en 4 ticks ; un port relevé SHALL remonter à sa
hauteur en 4 ticks.

#### Scenario: Chute d'un port

- **WHEN** le port 80 tombe au tick 100
- **THEN** sa hauteur visible vaut 30 mm au tick 100, décroît jusqu'au tick 104 et vaut 0 mm
  au-delà

### Requirement: Spinner et portes

Après un événement de spinner, la palette du spinner SHALL faire le nombre de tours annoncé en
30 ticks en ralentissant. Une porte franchie SHALL basculer jusqu'à 70° puis revenir en 20 ticks.

#### Scenario: Spinner lancé

- **WHEN** le spinner tourne de 6 tours au tick 200
- **THEN** sa palette a fait 6 tours complets au tick 230 et ne bouge plus ensuite

#### Scenario: Porte du lanceur

- **WHEN** la bille sort du couloir du lanceur au tick 50
- **THEN** la porte du lanceur atteint 70° d'ouverture puis est refermée au tick 70
