# Spec Delta

## MODIFIED Requirements

### Requirement: API de tick

`tick(state, input)` SHALL renvoyer un nouvel état et la liste ordonnée des événements du tick,
sans modifier l'état reçu. L'entrée SHALL donner l'état des trois boutons : batteur gauche, batteur
droit et lanceur, chacun enfoncé ou relâché, et une secousse facultative vers la gauche, la droite
ou le fond, donnée sur le seul tick où elle a lieu. `tickCount` SHALL augmenter de 1 à chaque tick,
quelle que soit la phase.

#### Scenario: État d'entrée intact

- **WHEN** on appelle `tick` sur un état puis on le compare à une copie faite avant l'appel
- **THEN** les deux sont égaux en profondeur

#### Scenario: Compteur de ticks

- **WHEN** on applique 10 ticks à une partie neuve
- **THEN** `tickCount` vaut 10

#### Scenario: Entrée sans secousse

- **WHEN** on applique un tick avec une entrée qui ne précise pas de secousse
- **THEN** le tick se déroule comme avec une secousse absente
