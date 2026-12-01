# game-session Specification

## Purpose
Faire le lien entre l'interface et le moteur : créer la partie, lui transmettre les boutons à
chaque tick, publier ses événements et annoncer la fin de partie.

## Requirements

### Requirement: Création de la partie

Une session SHALL créer une partie neuve avec une graine tirée par l'interface, différente d'une
partie à l'autre.

#### Scenario: Deux sessions

- **WHEN** on crée deux sessions de suite
- **THEN** leurs graines diffèrent et chacune commence au tick 0

### Requirement: Boutons réunis

À chaque tick, le moteur SHALL recevoir un seul état des boutons : un bouton est enfoncé si le
clavier ou le doigt l'enfonce. La session SHALL retenir si la dernière commande venait du clavier
ou du doigt.

#### Scenario: Clavier et doigt ensemble

- **WHEN** `ShiftLeft` est maintenue et qu'un doigt est posé sur la moitié droite
- **THEN** le tick suivant reçoit les deux batteurs levés

#### Scenario: Dernière commande

- **WHEN** on touche l'écran après avoir utilisé le clavier
- **THEN** la session indique que le joueur joue au doigt

### Requirement: Abonnés aux événements

La session SHALL transmettre les événements de chaque image, dans l'ordre et avec leur tick, à
chaque abonné, et l'abonnement SHALL pouvoir être retiré.

#### Scenario: Abonnement

- **WHEN** un abonné est inscrit pendant un lancer puis désinscrit
- **THEN** il reçoit l'événement de lancer, puis plus rien après sa désinscription

### Requirement: Fin de partie

Quand le moteur annonce la fin de partie, la session SHALL passer à l'état terminé 1,5 s plus tard,
avec le score final.

#### Scenario: Après la dernière bille

- **WHEN** l'événement de fin de partie arrive
- **THEN** la session est encore en jeu 1,4 s après, et terminée avec le score final 1,5 s après
