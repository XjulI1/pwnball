# tilt Specification

## Purpose
Laisser le joueur secouer la table pour sauver une bille, mais punir celui qui en abuse : trois
secousses rapprochées déclenchent le tilt.

## Requirements

### Requirement: Secousse

Une secousse vers la gauche, la droite ou le fond SHALL pousser la bille de 150 mm/s dans cette
direction, pendant que la bille roule. Les secousses SHALL être ignorées pendant la pause de fin de
bille, après la fin de partie et pendant un tilt.

#### Scenario: Secousse vers le fond

- **WHEN** la bille roule à (0, 500) mm/s et qu'on secoue vers le fond
- **THEN** sa vitesse vers le joueur perd 150 mm/s sur ce tick, à la gravité près

### Requirement: Avertissements

Chaque secousse SHALL compter un avertissement, avec un événement. Un avertissement SHALL s'effacer
après 4 s sans secousse ni effacement. Une secousse donnée avec 2 avertissements en cours SHALL
déclencher le tilt, avec un événement.

#### Scenario: Trois secousses rapprochées

- **WHEN** on secoue trois fois en 2 s
- **THEN** les deux premières donnent un avertissement et la troisième déclenche le tilt

#### Scenario: Avertissements effacés

- **WHEN** on secoue deux fois, qu'on attend 8 s, puis qu'on secoue encore deux fois
- **THEN** le tilt n'est pas déclenché

### Requirement: Effets du tilt

Pendant un tilt, les batteurs SHALL rester au repos, les éléments SHALL ne rapporter aucun point ni
faire progresser aucune règle, le rollback et le bouclier SHALL ne pas agir, et le bonus de la bille
SHALL être perdu. Le tilt et les avertissements SHALL prendre fin avec la perte de la bille.

#### Scenario: Pare-feu pendant un tilt

- **WHEN** la bille touche FW-1 pendant un tilt
- **THEN** le score et la progression de l'intrusion ne changent pas

#### Scenario: Bonus perdu

- **WHEN** la bille est perdue pendant un tilt avec un bonus de 8 000
- **THEN** le score n'augmente pas, et la bille suivante commence sans tilt ni avertissement
