# Spec Delta

## MODIFIED Requirements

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
