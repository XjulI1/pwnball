# game-setup Specification

## Purpose
Créer une partie de Pwnball à partir d'une graine, avec un état initial complet : bille 1 sur le
lanceur, batteurs au repos, éléments en place, score nul.

## Requirements

### Requirement: Création d'une partie

`createGame(seed)` SHALL renvoyer une partie en phase `playing`, au tick 0, avec un score de 0, la
bille 1 sur 3, la bille immobile sur la tête du lanceur en (503, 1 016,5), les deux batteurs au
repos et immobiles, une compression nulle, les trois ports debout, aucune bille dans la backdoor et
aucun capteur occupé. Les règles SHALL commencer au rang Script kiddie, dans le réseau 1, avec
l'intrusion Reconnaissance à 0, aucun couloir allumé, un multiplicateur ×1, un bonus nul, le
rollback allumé, aucun patch marqué, ni bille supplémentaire allumée ou en réserve, ni
avertissement ni tilt, le bouclier disponible et un couloir désigné pour le tir d'adresse.

#### Scenario: État initial

- **WHEN** on crée une partie avec la graine 42
- **THEN** l'état initial correspond exactement à la description ci-dessus

### Requirement: Graine

La graine SHALL déterminer l'état du générateur pseudo-aléatoire stocké dans la partie.

#### Scenario: Même graine

- **WHEN** on crée deux parties avec la graine 7
- **THEN** les deux états sont égaux en profondeur

#### Scenario: Graines différentes

- **WHEN** on crée une partie avec la graine 1 et une autre avec la graine 2
- **THEN** leurs états du générateur diffèrent
