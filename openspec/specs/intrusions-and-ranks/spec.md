# intrusions-and-ranks Specification

## Purpose
Donner au joueur une suite d'objectifs au thème hacker : cinq intrusions enchaînées qui le font
monter de rang jusqu'à Root, puis des réseaux successifs aux récompenses doublées.

## Requirements

### Requirement: Intrusions enchaînées

Une seule intrusion SHALL être en cours à la fois, dans cet ordre, chacune faite d'étapes à réussir
dans l'ordre, une étape désignant une seule cible : Reconnaissance (couloir W, pare-feu FW-3,
serveur WEB, port :80, tunnel), Scan de ports (port :22, serveur DNS, port :80, couloir P, port
:443, tunnel), Force brute (FW-1, serveur DB, FW-2, patch A, FW-3, backdoor), Tunnel (patch A,
tunnel, couloir N, serveur WEB, patch B, tunnel, port :22), Backdoor (port :443, serveur DB, patch
B, tunnel, couloir W, serveur DNS, FW-2, backdoor). Deux étapes qui se suivent SHALL viser des
cibles différentes. Une cible est atteinte quand la bille touche ce pare-feu, fait tomber ce port,
touche ce patch ou ce serveur, traverse ce couloir du haut, fait une orbite (tunnel) ou se loge
dans la backdoor. Seule la cible de l'étape en cours SHALL faire avancer l'intrusion, et l'étape en
cours SHALL être conservée d'une bille à l'autre.

#### Scenario: Partie neuve

- **WHEN** une partie commence
- **THEN** l'intrusion en cours est Reconnaissance, à l'étape 0 sur 5, et la cible est le couloir W

#### Scenario: Reconnaissance réussie

- **WHEN** la bille traverse le couloir W, touche FW-3, touche le serveur WEB, fait tomber le port
  :80, puis fait une orbite
- **THEN** un événement annonce la réussite de Reconnaissance et l'intrusion en cours devient Scan
  de ports, à l'étape 0 sur 6, avec pour cible le port :22

#### Scenario: Cible dans le désordre

- **WHEN** l'intrusion en cours est Reconnaissance à l'étape 0 et que la bille touche FW-3, fait
  tomber le port :80 et traverse le couloir P
- **THEN** Reconnaissance est toujours à l'étape 0, avec pour cible le couloir W

#### Scenario: Événement d'un autre objectif

- **WHEN** l'intrusion en cours est Force brute à l'étape 0 et que la bille touche FW-2
- **THEN** Force brute est toujours à l'étape 0

#### Scenario: Progression conservée

- **WHEN** l'intrusion Tunnel en est à l'étape 2 sur 7 et que la bille est perdue puis remplacée
- **THEN** Tunnel en est toujours à l'étape 2 sur 7, avec pour cible le couloir N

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

### Requirement: Étapes récompensées

Chaque étape réussie avant la dernière SHALL rapporter 5 000 points multipliés par 2 à la puissance
du numéro de réseau moins 1, avec un événement qui donne l'intrusion, le nombre d'étapes réussies
et le nombre d'étapes. La dernière étape SHALL réussir l'intrusion (récompense, bonus et rang) sans
cet événement d'étape.

#### Scenario: Première étape

- **WHEN** la bille traverse le couloir W pendant la première étape de Reconnaissance dans le premier
  réseau
- **THEN** un événement annonce l'étape 1 sur 5 et le score augmente de 5 000 en plus des points du
  couloir

#### Scenario: Deuxième réseau

- **WHEN** la bille traverse le couloir W pendant la première étape de Reconnaissance dans le
  deuxième réseau
- **THEN** l'étape rapporte 10 000

### Requirement: Port tombé visé par l'étape

Quand l'étape qui devient courante vise un port tombé et qu'aucune remise en place du banc n'est
prévue, le banc SHALL se relever 1 s plus tard, avec l'événement de remise en place des ports.

#### Scenario: Port déjà tombé

- **WHEN** pendant Scan de ports à l'étape 1, le port :80 est tombé et la bille touche le serveur DNS
- **THEN** l'étape suivante vise le port :80 et les trois ports se relèvent 1 s plus tard

#### Scenario: Port debout

- **WHEN** l'étape qui devient courante vise un port debout
- **THEN** aucune remise en place du banc n'est programmée
