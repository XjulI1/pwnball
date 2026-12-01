# lamp-effects Specification

## Purpose
Faire réagir les lampes de la table aux événements du moteur : chaque élément touché s'allume puis
s'éteint, pour que le joueur voie d'un coup d'œil ce qu'il vient de toucher.

## Requirements

### Requirement: Lampes de la table

La table SHALL avoir une lampe par pare-feu, par lance-pierres, par capteur de couloir, par port,
par patch et par serveur, plus la backdoor, la flèche de l'orbite, le spinner, le couloir du
lanceur, la bille supplémentaire, le bouclier, les quatre crans du multiplicateur (×2 à ×5) et les
huit segments de la barre de progression. Le niveau d'une lampe SHALL être compris entre 0
(éteinte) et 1 (pleine lumière). Au début d'une partie, seules les lampes allumées par les règles
SHALL être allumées : le rollback, le couloir du tir d'adresse, la cible de la première étape (le
couloir W), le segment de l'étape en cours et, faiblement, ceux des étapes restantes.

#### Scenario: Partie neuve

- **WHEN** on interroge chaque lampe au tick 0 d'une partie neuve dont le couloir W est désigné
- **THEN** la lampe du rollback, celle du couloir W et le segment 1 valent 1, les segments 2 à 5
  valent 0,2, toutes les autres 0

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

### Requirement: Lampes des règles

Les lampes SHALL montrer l'état des règles : un couloir du haut allumé reste à 1 ; le couloir du tir
d'adresse clignote (10 ticks allumé, 10 éteint) tant que la chance n'est pas perdue ; le rollback
reste à 1 tant qu'il est allumé ; un patch marqué reste à 1 ; la bille supplémentaire reste à 1
tant qu'elle est allumée ; le bouclier reste à 1 tant qu'il est actif ; les crans ×2 à ×5 sont à 1
jusqu'au multiplicateur en cours. Un flash d'événement s'ajoute par-dessus, au plus à 1.

#### Scenario: Multiplicateur ×3

- **WHEN** le multiplicateur vaut ×3
- **THEN** les lampes ×2 et ×3 valent 1, ×4 et ×5 valent 0

#### Scenario: Tir d'adresse qui clignote

- **WHEN** le couloir N est désigné et que la chance court encore
- **THEN** sa lampe vaut 1 aux ticks 0 à 9 et 0 aux ticks 10 à 19, en l'absence de flash

### Requirement: Inserts et inscriptions des règles

Le plateau SHALL porter un insert et une inscription pour chacune de ces lampes : ×2, ×3, ×4 et ×5
en rang au-dessus des batteurs, EXTRA près de la backdoor et BOUCLIER entre les batteurs, chaque
inscription à moins de 60 mm de son insert. Il SHALL porter aussi, au milieu du plateau au-dessus du
logo, les huit segments de la barre de progression, alignés et centrés, avec l'inscription
INTRUSION à moins de 60 mm de leur centre.

#### Scenario: Nouveaux inserts

- **WHEN** on calcule la mise en page de l'habillage
- **THEN** elle contient un insert pour chaque cran du multiplicateur, pour la bille supplémentaire
  et pour le bouclier, chacun avec son inscription à moins de 60 mm

#### Scenario: Barre de progression

- **WHEN** on calcule la mise en page de l'habillage
- **THEN** elle contient huit segments `progress:1` à `progress:8` de gauche à droite sur une même
  ligne, centrés sur le logo, et l'inscription INTRUSION à moins de 60 mm de leur centre

### Requirement: Cible de l'étape en cours

Les lampes de la cible de l'étape en cours SHALL clignoter, 15 ticks allumées puis 15 éteintes : le
pare-feu, le port, le patch, le serveur ou le couloir du haut visé, la flèche de l'orbite et le
spinner pour le tunnel, l'anneau de la backdoor. Un flash d'événement s'ajoute par-dessus ; la
pulsation de la backdoor qui tient la bille, le clignotement du banc complet et celui du tir
d'adresse gardent la priorité.

#### Scenario: Port visé

- **WHEN** l'étape en cours vise le port :80, sans flash ni banc complet
- **THEN** la lampe du port :80 vaut 1 aux ticks 0 à 14 et 0 aux ticks 15 à 29, et celles des ports
  :22 et :443 restent à 0

#### Scenario: Tunnel visé

- **WHEN** l'étape en cours vise le tunnel
- **THEN** la flèche de l'orbite et le spinner clignotent ensemble

#### Scenario: Serveur visé

- **WHEN** l'étape en cours vise le serveur WEB
- **THEN** la lampe du serveur WEB clignote et celles des serveurs DB et DNS restent à 0

### Requirement: Barre de progression

La barre SHALL avoir un segment par étape de l'intrusion la plus longue (8). Pour l'intrusion en
cours, le segment `i` (1 à 8) SHALL valoir 1 quand `i` ne dépasse pas le nombre d'étapes réussies,
clignoter avec la cible (15 ticks allumé, 15 éteint) quand il correspond à l'étape en cours, valoir
0,2 quand il correspond à une étape restante et 0 au-delà du nombre d'étapes de l'intrusion. Quand
une intrusion est réussie, ses segments SHALL clignoter ensemble 4 fois (8 ticks allumés, 8
éteints), les autres restant à 0, puis la barre SHALL montrer l'intrusion suivante.

#### Scenario: Étapes réussies, en cours et restantes

- **WHEN** Tunnel (7 étapes) en est à l'étape 2, au tick 3
- **THEN** les segments valent 1, 1, 1, 0,2, 0,2, 0,2, 0,2 et 0, et le segment 3 vaut 0 au tick 20

#### Scenario: Intrusion la plus longue

- **WHEN** Backdoor (8 étapes) en est à l'étape 7, au tick 3
- **THEN** les huit segments valent 1

#### Scenario: Intrusion réussie

- **WHEN** Reconnaissance (5 étapes) est réussie au tick 400
- **THEN** les segments 1 à 5 valent 1 au tick 400, 0 au tick 408 et 1 au tick 416, les segments
  6 à 8 restent à 0, puis la barre suit Scan de ports à partir du tick 464
