# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
