# Spec Delta

## Purpose

Faire réagir les lampes de la table aux événements du moteur : chaque élément touché s'allume puis
s'éteint, pour que le joueur voie d'un coup d'œil ce qu'il vient de toucher.

## ADDED Requirements

### Requirement: Lampes de la table

La table SHALL avoir une lampe par pare-feu, par lance-pierres, par capteur de couloir, par port et
par patch, plus la backdoor, la flèche de l'orbite, le spinner et le couloir du lanceur. Le niveau
d'une lampe SHALL être compris entre 0 (éteinte) et 1 (pleine lumière), et toutes les lampes
SHALL être éteintes au début d'une partie.

#### Scenario: Partie neuve

- **WHEN** on interroge chaque lampe au tick 0 d'une partie neuve
- **THEN** toutes valent 0

### Requirement: Flashs sur événement

Un événement SHALL allumer à 1 la lampe de l'élément concerné, au tick de l'événement, puis la
lampe SHALL décroître linéairement jusqu'à 0 : en 8 ticks pour un pare-feu, 6 pour un
lance-pierres, 30 pour un couloir, 20 pour un port ou un patch, 45 pour une orbite, 20 pour le
spinner et 30 pour un lancer. Les autres lampes SHALL rester inchangées.

#### Scenario: Pare-feu touché

- **WHEN** FW-1 est touché au tick 100
- **THEN** sa lampe vaut 1 au tick 100, 0,5 au tick 104 et 0 à partir du tick 108, et la lampe de
  FW-2 reste à 0

#### Scenario: Couloir traversé

- **WHEN** la bille entre dans le couloir W au tick 10
- **THEN** la lampe du couloir W vaut 1 au tick 10 et 0 à partir du tick 40

### Requirement: Banc de ports complet

Quand le banc de ports est complet, les trois lampes des ports SHALL clignoter ensemble : allumées
8 ticks, éteintes 8 ticks, quatre fois.

#### Scenario: Clignotement du banc

- **WHEN** le banc est complet au tick 300
- **THEN** les trois lampes des ports valent 1 aux ticks 300 et 316 et 0 aux ticks 308 et 324,
  puis 0 à partir du tick 364

### Requirement: Backdoor occupée

Tant que la backdoor tient la bille, sa lampe SHALL pulser entre 0,4 et 1 avec une période de
20 ticks. Elle SHALL s'éteindre quand la bille est éjectée.

#### Scenario: Bille tenue

- **WHEN** la backdoor tient la bille du tick 500 au tick 590
- **THEN** sa lampe reste entre 0,4 et 1 pendant toute la tenue, varie d'un tick à l'autre, et
  vaut 0 au tick 600
