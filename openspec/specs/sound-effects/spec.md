# sound-effects Specification

## Purpose
Faire entendre ce qui se passe sur la table et dans les règles, avec des sons synthétisés originaux,
sans fichier audio, à partir des seuls événements du moteur.

## Requirements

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

### Requirement: Sons variables

Le multiplicateur SHALL monter d'un ton à chaque cran (×2 le plus grave, ×5 le plus aigu). Le
spinner SHALL faire autant de cliquetis que de tours annoncés, au plus 12. Le décompte du bonus
SHALL faire un cliquetis par tranche de 1 000 points de bonus, au plus 20.

#### Scenario: Multiplicateur ×4

- **WHEN** le multiplicateur passe à ×4
- **THEN** le son joué est plus aigu que celui de ×3

#### Scenario: Spinner

- **WHEN** le spinner tourne de 6 tours
- **THEN** son son compte 6 cliquetis

### Requirement: Chocs dosés

Un choc sur un rail, une cible, le lanceur ou un batteur SHALL jouer un clic dont le volume suit la
vitesse d'impact, entre un plancher à 80 mm/s et un plafond à 2 000 mm/s. Au plus un clic de choc
SHALL être joué tous les 3 ticks.

#### Scenario: Choc fort et choc faible

- **WHEN** deux chocs arrivent à 4 ticks d'intervalle, le premier à 2 000 mm/s, le second à
  300 mm/s
- **THEN** les deux clics sont joués et le second est moins fort

#### Scenario: Chocs rapprochés

- **WHEN** trois chocs arrivent sur deux ticks consécutifs
- **THEN** un seul clic est joué

### Requirement: Jingle de début de partie

Un jingle original SHALL être joué au lancement de chaque partie.

#### Scenario: Nouvelle partie

- **WHEN** le joueur lance une partie depuis l'accueil
- **THEN** le jingle de début de partie est joué

### Requirement: Sons sans fichier

Tous les sons SHALL être synthétisés au moment de les jouer, sans aucun fichier audio dans
l'application.

#### Scenario: Aucun fichier audio

- **WHEN** on construit l'application
- **THEN** le résultat ne contient aucun fichier audio
