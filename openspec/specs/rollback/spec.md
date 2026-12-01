# rollback Specification

## Purpose
Donner une seconde chance au joueur qui a préparé la table : le rollback renvoie vers le fond une
bille qui file par le couloir de sortie gauche, et les patchs le rallument.

## Requirements

### Requirement: Renvoi par le rollback

Le rollback SHALL être allumé en début de partie. Une bille qui entre dans son capteur pendant qu'il
est allumé SHALL être renvoyée vers le fond à 2 600 mm/s, avec un événement, et le rollback SHALL
s'éteindre. Éteint, il SHALL laisser passer la bille.

#### Scenario: Rollback allumé

- **WHEN** la bille descend le couloir de sortie gauche depuis (22, 760) avec le rollback allumé
- **THEN** elle remonte au-dessus de `y = 700` dans la seconde, n'est pas perdue, et le rollback est
  éteint

#### Scenario: Rollback éteint

- **WHEN** la bille descend le couloir de sortie gauche depuis (22, 760) avec le rollback éteint
- **THEN** elle est perdue dans les 2 s

### Requirement: Rallumage par les patchs

Chaque patch touché SHALL être marqué ; quand les deux sont marqués, le rollback SHALL se rallumer
avec un événement et les marques SHALL être effacées. Les marques et l'état du rollback SHALL être
conservés d'une bille à l'autre.

#### Scenario: Deux patchs

- **WHEN** le rollback est éteint et que la bille touche le patch A puis le patch B
- **THEN** le rollback est allumé et aucun patch n'est plus marqué
