# Spec Delta

## ADDED Requirements

### Requirement: Bouton Secouer

Au doigt, un bouton « Secouer » SHALL être affiché pendant que la bille roule, à gauche du bas de
la table, et chaque appui SHALL transmettre une secousse vers le fond au tick suivant. Toucher ce
bouton SHALL ne pas lever le batteur gauche.

#### Scenario: Secouer au doigt

- **WHEN** on appuie sur « Secouer » pendant que la bille roule
- **THEN** une secousse vers le fond est transmise une seule fois et le batteur gauche reste au
  repos
