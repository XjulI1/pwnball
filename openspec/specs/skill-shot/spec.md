# skill-shot Specification

## Purpose
Récompenser un lancer dosé : à chaque bille, un couloir du haut désigné au hasard rapporte gros
s'il est le premier traversé juste après le lancer.

## Requirements

### Requirement: Couloir désigné

À chaque nouvelle bille (début de partie, bille suivante ou bille rejouée), un couloir du haut
SHALL être tiré au sort par le générateur à graine et annoncé par un événement. Une bille rendue par
le bouclier SHALL ne pas en tirer de nouveau.

#### Scenario: Tirage reproductible

- **WHEN** on crée deux parties avec la même graine
- **THEN** le même couloir est désigné

### Requirement: Tir d'adresse

Si le premier couloir du haut traversé est le couloir désigné, et qu'il l'est moins de 5 s après la
sortie de la bille du couloir du lanceur, le tir d'adresse SHALL rapporter 50 000 points avec un
événement. La chance SHALL être perdue dès qu'un autre couloir du haut est traversé ou 5 s après la
sortie du couloir du lanceur.

#### Scenario: Tir réussi

- **WHEN** W est désigné et que la bille traverse W 2 s après être sortie du couloir du lanceur
- **THEN** le score gagne 50 000 points de tir d'adresse en plus des points du couloir

#### Scenario: Mauvais couloir

- **WHEN** W est désigné et que la bille traverse P puis W
- **THEN** aucun tir d'adresse n'est accordé

#### Scenario: Trop tard

- **WHEN** W est désigné et que la bille traverse W 6 s après être sortie du couloir du lanceur
- **THEN** aucun tir d'adresse n'est accordé
