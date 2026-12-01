# Spec Delta

## MODIFIED Requirements

### Requirement: Lampes de la table

La table SHALL avoir une lampe par pare-feu, par lance-pierres, par capteur de couloir, par port et
par patch, plus la backdoor, la flèche de l'orbite, le spinner, le couloir du lanceur, la bille
supplémentaire, le bouclier et les quatre crans du multiplicateur (×2 à ×5). Le niveau d'une lampe
SHALL être compris entre 0 (éteinte) et 1 (pleine lumière). Au début d'une partie, seules les
lampes allumées par les règles SHALL être allumées : le rollback et le couloir du tir d'adresse.

#### Scenario: Partie neuve

- **WHEN** on interroge chaque lampe au tick 0 d'une partie neuve dont le couloir W est désigné
- **THEN** la lampe du rollback et celle du couloir W valent 1, toutes les autres 0

## ADDED Requirements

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
inscription à moins de 60 mm de son insert.

#### Scenario: Nouveaux inserts

- **WHEN** on calcule la mise en page de l'habillage
- **THEN** elle contient un insert pour chaque cran du multiplicateur, pour la bille supplémentaire
  et pour le bouclier, chacun avec son inscription à moins de 60 mm
