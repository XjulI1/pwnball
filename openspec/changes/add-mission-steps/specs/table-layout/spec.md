# Spec Delta

## ADDED Requirements

### Requirement: Tunnel atteignable

L'entrée de l'orbite SHALL s'ouvrir en `y = 460`, de sorte qu'un tir en biais depuis le batteur
droit, rebondi sur le mur gauche sous le guide, remonte dans le couloir de l'orbite.

#### Scenario: Tir depuis le berceau droit

- **WHEN** la bille est en berceau sur le batteur droit levé et qu'on relâche le bouton pendant
  10 à 44 ticks avant de l'enfoncer à nouveau
- **THEN** au moins 8 de ces 35 durées de relâchement mènent à une orbite complète dans les 4 s

### Requirement: Banc de serveurs

Le banc des trois serveurs SHALL se trouver aux positions de `docs/jeu.md`, en diagonale au centre
de la table, sans laisser passer la bille entre deux serveurs et sans qu'elle puisse s'immobiliser
sur le haut du banc.

#### Scenario: Bille tombée sur le banc

- **WHEN** la bille est lâchée immobile en (230, 420), au-dessus du serveur DB
- **THEN** elle glisse le long du banc, le quitte par son extrémité basse, côté DNS, et redescend
  sous `y = 520` dans les 2 s

