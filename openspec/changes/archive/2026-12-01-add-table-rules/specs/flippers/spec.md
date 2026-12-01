# Spec Delta

## MODIFIED Requirements

### Requirement: Batteurs hors jeu

Pendant la pause de fin de bille, après la fin de partie et pendant un tilt, les boutons SHALL être
ignorés et les batteurs SHALL revenir au repos.

#### Scenario: Bouton enfoncé pendant la fin de bille

- **WHEN** la bille vient d'être perdue et qu'on enfonce le bouton gauche
- **THEN** le batteur gauche reste au repos et aucun événement de batteur n'est émis

#### Scenario: Bouton enfoncé pendant un tilt

- **WHEN** la table est en tilt et qu'on enfonce le bouton droit
- **THEN** le batteur droit reste au repos et aucun événement de batteur n'est émis
