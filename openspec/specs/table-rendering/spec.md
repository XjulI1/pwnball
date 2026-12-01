# table-rendering Specification

## Purpose
Construire en 3D la table du moteur, fidèlement à sa géométrie, avec des matériaux et un habillage
originaux au thème hacker, sans aucune coordonnée recopiée à la main.

## Requirements

### Requirement: Repère de la scène

Un point (`x`, `y`) de la table en millimètres, à la hauteur `h` millimètres au-dessus du plateau,
SHALL être placé dans le repère du plateau en (`(x − 260) / 1000`, `h / 1000`,
`(y − 530) / 1000`) mètres. Le plateau SHALL être incliné de 6,5° autour de l'axe de sa largeur,
le fond plus haut que l'avant.

#### Scenario: Centre du plateau

- **WHEN** on place le point (260, 530) à la hauteur 0
- **THEN** il est à l'origine du repère du plateau

#### Scenario: Inclinaison

- **WHEN** on compare dans la scène la hauteur du milieu du bord arrière (260, 0) et celle du milieu
  du bord avant (260, 1 060)
- **THEN** le bord arrière est plus haut de 1,06 × sin 6,5° ≈ 0,120 m, à 1 mm près

### Requirement: Pièces fixes construites depuis le moteur

Chaque pièce fixe de la scène SHALL être construite à partir de la table du moteur : murs, guides,
arche, couloirs et lance-pierres depuis ses capsules, pare-feu depuis leurs centres et rayons,
ports, patchs, portes, capteurs, spinner, backdoor et batteurs depuis leurs définitions. Une
coordonnée changée dans la table du moteur SHALL déplacer la pièce correspondante.

#### Scenario: Pare-feu

- **WHEN** on construit les pièces de la table
- **THEN** il y a trois pare-feu, chacun centré à la position de son centre dans le moteur, avec le
  rayon du moteur

#### Scenario: Murs et guides

- **WHEN** on construit les murs
- **THEN** chaque capsule de mur du moteur est couverte par la géométrie des murs, à sa position
  et sur toute sa longueur

#### Scenario: Pièce déplacée dans le moteur

- **WHEN** on construit les pièces à partir d'une table dont FW-2 est déplacé en (300, 260)
- **THEN** le pare-feu FW-2 de la scène est à la nouvelle position

### Requirement: Hauteurs des pièces

Les pièces SHALL avoir les hauteurs de `docs/jeu.md` : rails et guides 30 mm, caisse 90 mm,
pare-feu 50 mm, lance-pierres 30 mm, ports et patchs 30 mm, batteurs 25 mm. La bille SHALL reposer
sur le plateau, son centre à 13,5 mm au-dessus.

#### Scenario: Bille posée

- **WHEN** on place la bille au point (250, 600) de la table
- **THEN** son centre est à 13,5 mm au-dessus du plateau, à la verticale du point

### Requirement: Habillage du plateau

Le plateau SHALL porter un habillage original peint à la volée, sans fichier image : circuit
imprimé sombre, logo Pwnball, inscriptions du thème placées près de leur élément (P, W et N dans
leurs couloirs, `:22`, `:80` et `:443` devant les ports, BACKDOOR près de la backdoor, TUNNEL à
l'entrée de l'orbite, PATCH près des patchs, DB, WEB et DNS devant les serveurs, ROLLBACK dans le
couloir de sortie gauche, FW-1 à FW-3 près des pare-feu) et un insert lumineux sous chaque capteur
et devant chaque cible.

#### Scenario: Inscriptions placées

- **WHEN** on calcule la mise en page de l'habillage
- **THEN** chaque inscription du thème est présente une fois et se trouve à moins de 60 mm de
  l'élément qu'elle désigne, à l'intérieur du plateau

### Requirement: Serveurs en relief

Chaque serveur SHALL être un bloc lumineux de 30 mm de haut le long de sa face dans le moteur,
portant le matériau de sa lampe, violet.

#### Scenario: Serveurs construits

- **WHEN** on construit les pièces de la table
- **THEN** il y a trois serveurs, chacun couvrant le début de sa face dans le moteur et haut de
  30 mm
