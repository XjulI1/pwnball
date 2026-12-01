# Spec Delta

## Purpose

Jouer au clavier avec les touches habituelles des flippers sur ordinateur, au même endroit sous les
doigts sur un clavier AZERTY comme QWERTY.

## ADDED Requirements

### Requirement: Touches de jeu

Pendant la partie, les touches SHALL être lues par leur position physique (`KeyboardEvent.code`) :
batteur gauche sur `ShiftLeft`, `ArrowLeft` et `KeyZ` ; batteur droit sur `ShiftRight`,
`ArrowRight` et `Slash` ; lanceur sur `Space`, `ArrowDown` et `Enter` ; pause sur `KeyP` et
`Escape`. Ces touches SHALL ne pas faire défiler la page.

#### Scenario: Correspondance

- **WHEN** on appuie sur chacune des touches de jeu
- **THEN** chacune actionne le bouton ou la commande prévu

#### Scenario: Touche inconnue

- **WHEN** on appuie sur `KeyQ` pendant la partie
- **THEN** rien ne se passe et l'événement n'est pas intercepté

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
Échap l'action secondaire, sans répétition automatique.

#### Scenario: Valider la pause

- **WHEN** la partie est en pause et qu'on appuie sur Entrée
- **THEN** la reprise commence
