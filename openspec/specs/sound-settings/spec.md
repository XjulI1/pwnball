# sound-settings Specification

## Purpose
Laisser le joueur couper le son quand il veut, se souvenir de son choix, et respecter les règles
des navigateurs sur le son.

## Requirements

### Requirement: Couper et rétablir le son

La touche M et le bouton du son du panneau SHALL couper le son s'il est actif et le rétablir s'il
est coupé. Le choix SHALL être conservé dans le navigateur et appliqué au lancement suivant ; sans
choix conservé, le son SHALL être actif.

#### Scenario: Couper le son

- **WHEN** on appuie sur M pendant la partie
- **THEN** plus aucun son n'est audible et le bouton du panneau indique « Muet »

#### Scenario: Choix conservé

- **WHEN** on coupe le son, qu'on quitte l'application puis qu'on la relance
- **THEN** le son est coupé dès le lancement

### Requirement: Déverrouillage au premier geste

Le son SHALL être activé au premier geste du joueur (appui sur une touche ou contact avec l'écran),
et aucun son SHALL être joué avant.

#### Scenario: Avant tout geste

- **WHEN** un événement de pare-feu arrive avant le premier geste
- **THEN** aucun son n'est joué et rien ne plante

### Requirement: Son en pause

Le son SHALL être suspendu pendant la pause et repris à la reprise de la partie ; il SHALL s'arrêter
quand on quitte l'écran de partie.

#### Scenario: Pause

- **WHEN** la partie passe en pause
- **THEN** le son est suspendu, puis repris quand la partie repart
