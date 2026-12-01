# intrusions-and-ranks Specification

## Purpose
Donner au joueur une suite d'objectifs au thème hacker : cinq intrusions enchaînées qui le font
monter de rang jusqu'à Root, puis des réseaux successifs aux récompenses doublées.

## Requirements

### Requirement: Intrusions enchaînées

Une seule intrusion SHALL être en cours à la fois, dans cet ordre : Reconnaissance (3 passages dans
les couloirs du haut), Scan de ports (1 banc de ports complet), Force brute (20 touches de
pare-feu), Tunnel (2 orbites), Backdoor (1 capture par la backdoor). Seuls les événements de
l'objectif en cours SHALL faire progresser l'intrusion, et la progression SHALL être conservée d'une
bille à l'autre.

#### Scenario: Partie neuve

- **WHEN** une partie commence
- **THEN** l'intrusion en cours est Reconnaissance, avec une progression de 0 sur 3

#### Scenario: Reconnaissance réussie

- **WHEN** la bille traverse le couloir W, puis P, puis de nouveau W
- **THEN** un événement annonce la réussite de Reconnaissance et l'intrusion en cours devient Scan
  de ports, avec une progression de 0 sur 1

#### Scenario: Événement d'un autre objectif

- **WHEN** l'intrusion en cours est Tunnel et que la bille touche un pare-feu
- **THEN** la progression de Tunnel ne change pas

#### Scenario: Progression conservée

- **WHEN** l'intrusion Force brute en est à 12 sur 20 et que la bille est perdue puis remplacée
- **THEN** Force brute en est toujours à 12 sur 20

### Requirement: Récompenses et rangs

Une intrusion réussie SHALL rapporter sa récompense (25 000, 50 000, 75 000, 100 000 et 150 000
points) multipliée par 2 à la puissance du numéro de réseau moins 1, ajouter 10 000 au bonus de la
bille et faire monter le joueur d'un rang, de Script kiddie à Bidouilleur, Hacker, Pirate, Élite
puis Root, avec un événement de rang.

#### Scenario: Premier rang

- **WHEN** Reconnaissance est réussie dans le premier réseau
- **THEN** le score augmente de 25 000, le bonus de 10 000 et le rang passe à Bidouilleur

#### Scenario: Root

- **WHEN** Backdoor est réussie dans le premier réseau
- **THEN** le score augmente de 150 000 et le rang passe à Root

### Requirement: Nouveau réseau

Après la réussite de Backdoor, un nouveau réseau SHALL commencer avec un événement : le rang reste
Root et l'intrusion en cours redevient Reconnaissance.

#### Scenario: Deuxième réseau

- **WHEN** Backdoor est réussie dans le premier réseau, puis Reconnaissance dans le deuxième
- **THEN** le réseau vaut 2, le rang reste Root et Reconnaissance rapporte 50 000 points
