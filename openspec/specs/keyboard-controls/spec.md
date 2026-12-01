# keyboard-controls Specification

## Purpose
Jouer au clavier avec les touches habituelles des flippers sur ordinateur, au même endroit sous les
doigts sur un clavier AZERTY comme QWERTY.

## Requirements

### Requirement: Touches de jeu

Pendant la partie, les touches SHALL être lues par leur position physique (`KeyboardEvent.code`) :
batteur gauche sur `ShiftLeft`, `ArrowLeft` et `KeyZ` ; batteur droit sur `ShiftRight`,
`ArrowRight` et `Slash` ; lanceur sur `Space`, `ArrowDown` et `Enter` ; secousse vers la gauche
sur `KeyX`, vers la droite sur `Period`, vers le fond sur `ArrowUp` ; pause sur `KeyP` et
`Escape`. Ces touches SHALL ne pas faire défiler la page. Une secousse SHALL être transmise une
seule fois par appui, au tick suivant.

#### Scenario: Correspondance

- **WHEN** on appuie sur chacune des touches de jeu
- **THEN** chacune actionne le bouton, la secousse ou la commande prévu

#### Scenario: Touche inconnue

- **WHEN** on appuie sur `KeyQ` pendant la partie
- **THEN** rien ne se passe et l'événement n'est pas intercepté

#### Scenario: Secousse unique

- **WHEN** on maintient `ArrowUp` pendant 10 ticks
- **THEN** une seule secousse vers le fond est transmise

### Requirement: Touches maintenues

Un bouton SHALL rester enfoncé tant qu'au moins une de ses touches est maintenue. Les répétitions
automatiques du clavier SHALL être ignorées. Quand la fenêtre perd le focus, tous les boutons SHALL
être relâchés.

#### Scenario: Deux touches pour un même batteur

- **WHEN** on maintient `ShiftLeft` et `ArrowLeft`, puis qu'on relâche `ShiftLeft`
- **THEN** le batteur gauche reste levé jusqu'au relâchement de `ArrowLeft`

#### Scenario: Perte du focus

- **WHEN** la fenêtre perd le focus pendant que `Space` est maintenue
- **THEN** le lanceur est relâché

### Requirement: Touches des écrans

Sur l'accueil, la pause et l'écran de fin, Entrée et Espace SHALL valider l'action principale et
Échap l'action secondaire, sans répétition automatique. Pendant la saisie dans un champ de texte,
ces touches SHALL servir au champ et ne SHALL NOT commander l'écran, sauf Entrée qui valide le
formulaire du champ.

#### Scenario: Valider la pause

- **WHEN** la partie est en pause et qu'on appuie sur Entrée
- **THEN** la reprise commence

#### Scenario: Espace dans le pseudo

- **WHEN** le joueur tape une espace dans le champ du pseudo sur l'écran de fin
- **THEN** l'espace s'écrit dans le champ et la partie ne recommence pas

### Requirement: Touche du son

Pendant la partie, la touche M SHALL couper ou rétablir le son, sans répétition automatique et sans
toucher à la partie. Elle SHALL être lue par son caractère (`KeyboardEvent.key`) et non par sa
position, pour que la lettre M imprimée sur un clavier AZERTY comme QWERTY fonctionne.

#### Scenario: Touche M

- **WHEN** on appuie sur M, puis encore sur M
- **THEN** le son est coupé, puis rétabli, et la partie a continué sans pause
