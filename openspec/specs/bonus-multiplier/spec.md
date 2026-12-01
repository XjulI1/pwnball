# bonus-multiplier Specification

## Purpose
Récompenser le contrôle de la bille : les couloirs du haut construisent un multiplicateur que le
joueur vise en décalant les couloirs allumés, et le bonus cumulé pendant la bille est compté à sa
perte.

## Requirements

### Requirement: Couloirs allumés

Une bille qui traverse un couloir du haut SHALL l'allumer. Quand les trois sont allumés, le
multiplicateur de bonus SHALL monter d'un cran, au plus jusqu'à ×5, avec un événement, et les trois
couloirs SHALL s'éteindre.

#### Scenario: Trois couloirs

- **WHEN** la bille traverse P, W puis N au multiplicateur ×1
- **THEN** un événement annonce ×2 et aucun couloir n'est plus allumé

#### Scenario: Plafond

- **WHEN** les trois couloirs sont allumés alors que le multiplicateur vaut ×5
- **THEN** il reste à ×5 et les couloirs s'éteignent

### Requirement: Décalage des couloirs

Chaque appui sur un bouton de batteur pendant le jeu SHALL décaler les couloirs allumés d'un cran
vers ce côté, le couloir d'un bout passant à l'autre bout.

#### Scenario: Vers la droite

- **WHEN** seul P est allumé et qu'on appuie sur le bouton droit
- **THEN** seul W est allumé

#### Scenario: Vers la gauche

- **WHEN** seul P est allumé et qu'on appuie sur le bouton gauche
- **THEN** seul N est allumé

### Requirement: Bonus de fin de bille

Pendant la bille, le bonus SHALL cumuler 100 par pare-feu, 500 par couloir du haut, 1 000 par port,
2 000 par orbite, 5 000 par capture de la backdoor et 10 000 par intrusion réussie. À la perte de la
bille, le score SHALL gagner `bonus × multiplicateur` avec un événement de décompte ; le bonus SHALL
repartir de zéro et le multiplicateur revenir à ×1 pour la bille suivante.

#### Scenario: Décompte

- **WHEN** la bille est perdue avec un bonus de 12 500 et un multiplicateur ×3
- **THEN** un événement de décompte annonce 12 500 × 3 et le score augmente de 37 500

#### Scenario: Bille suivante

- **WHEN** la bille suivante est posée sur le lanceur
- **THEN** le bonus vaut 0 et le multiplicateur ×1
