# Spec Delta

## MODIFIED Requirements

### Requirement: Correspondance des événements

Une fonction pure SHALL traduire les événements d'une image en sons à jouer, dans l'ordre : batteur
qui monte ou descend, lancer, pare-feu, lance-pierres, port qui tombe, banc complet, remise en place
des ports, patch, serveur (le son du patch), couloir du haut, couloir de sortie, spinner, orbite,
capture et éjection de la backdoor, bille perdue, bille prête, fin de partie, étape réussie (le son du multiplicateur, plus
aigu à chaque étape), intrusion réussie, nouveau rang, nouveau réseau, multiplicateur, tir
d'adresse, bille rendue, rollback déclenché ou rallumé, bille supplémentaire allumée ou gagnée,
bille rejouée, avertissement, tilt et décompte du bonus. Les autres événements (points, couloirs de
retour, sortie du couloir du lanceur, couloir allumé, tir d'adresse proposé) SHALL rester
silencieux.

#### Scenario: Pare-feu

- **WHEN** une image contient un événement de pare-feu
- **THEN** le son du pare-feu est joué une fois

#### Scenario: Étape réussie

- **WHEN** une image contient l'événement de la deuxième étape réussie d'une intrusion
- **THEN** le son du multiplicateur est joué avec le cran 3

#### Scenario: Événement silencieux

- **WHEN** une image ne contient qu'un événement de points
- **THEN** aucun son n'est joué
