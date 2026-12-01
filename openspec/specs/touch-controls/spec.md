# touch-controls Specification

## Purpose
Jouer au doigt sur téléphone : chaque moitié de la table actionne son batteur, un bouton maintenu
arme le lanceur, et la page reste immobile pendant le jeu.

## Requirements

### Requirement: Zones des batteurs

Un doigt posé sur la moitié gauche de la zone de jeu SHALL lever le batteur gauche, sur la moitié
droite le batteur droit, tant qu'il reste posé. Plusieurs doigts SHALL être suivis séparément : les
deux batteurs peuvent être levés en même temps, et un batteur reste levé tant qu'un doigt au moins
est posé de son côté. Un doigt qui glisse d'une moitié à l'autre SHALL garder le batteur où il
s'est posé.

#### Scenario: Deux pouces

- **WHEN** un doigt se pose à gauche puis un autre à droite
- **THEN** les deux batteurs sont levés

#### Scenario: Doigt levé

- **WHEN** le doigt de gauche se lève, celui de droite restant posé
- **THEN** seul le batteur droit reste levé

#### Scenario: Doigt annulé

- **WHEN** le navigateur annule un contact (`pointercancel`)
- **THEN** le batteur de ce doigt est relâché

### Requirement: Bouton du lanceur

Un bouton « Lancer » SHALL apparaître en bas à droite quand la bille attend sur le lanceur, et
armer le lanceur tant qu'il est maintenu ; le relâcher SHALL lancer la bille. Toucher ce bouton
SHALL ne pas lever le batteur droit.

#### Scenario: Lancer au doigt

- **WHEN** on maintient « Lancer » pendant une demi-seconde puis qu'on le relâche
- **THEN** la bille part avec la compression accumulée et le bouton disparaît

### Requirement: Page immobile

Pendant la partie, la zone de jeu SHALL empêcher le défilement, le zoom (pincement ou double appui)
et le menu contextuel d'un appui long.

#### Scenario: Gestes bloqués

- **WHEN** on inspecte la zone de jeu
- **THEN** elle déclare `touch-action: none` et neutralise le menu contextuel

### Requirement: Bouton Secouer

Au doigt, un bouton « Secouer » SHALL être affiché pendant que la bille roule, à gauche du bas de
la table, et chaque appui SHALL transmettre une secousse vers le fond au tick suivant. Toucher ce
bouton SHALL ne pas lever le batteur gauche.

#### Scenario: Secouer au doigt

- **WHEN** on appuie sur « Secouer » pendant que la bille roule
- **THEN** une secousse vers le fond est transmise une seule fois et le batteur gauche reste au
  repos
