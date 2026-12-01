# ball-save Specification

## Purpose
Ne pas punir une bille perdue juste après le lancer : un bouclier la rend une fois pendant les
premières secondes de jeu.

## Requirements

### Requirement: Bouclier

Le bouclier SHALL s'activer quand la bille sort du couloir du lanceur pour la première fois de la
bille, et rester actif 10 s. Une bille perdue pendant que le bouclier est actif SHALL revenir sur
le lanceur sans être comptée comme perdue, avec un événement ; le bouclier SHALL alors être
consommé jusqu'à la bille suivante.

#### Scenario: Bille rendue

- **WHEN** la bille est perdue 5 s après être sortie du couloir du lanceur
- **THEN** elle revient immobile sur le lanceur, la phase reste `playing`, le numéro de bille ne
  change pas et un événement annonce la bille rendue

#### Scenario: Bouclier expiré

- **WHEN** la bille est perdue 11 s après être sortie du couloir du lanceur
- **THEN** elle est perdue

#### Scenario: Une seule fois

- **WHEN** une bille rendue par le bouclier est relancée puis perdue 3 s plus tard
- **THEN** elle est perdue
