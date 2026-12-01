# Spec Delta

## ADDED Requirements

### Requirement: Bandeau de hauteur constante

Le bandeau au-dessus de la table SHALL garder la même hauteur pendant toute la partie : une ligne
pour le score, la bille et le record, une pour la consigne et une pour le dernier message, réservée
même quand aucun message n'est encore arrivé. La ligne du score SHALL ne jamais se replier : le
record est raccourci en premier.

#### Scenario: Premier message

- **WHEN** une partie commence au téléphone en portrait, puis que le premier message arrive
- **THEN** le bandeau a la même hauteur avant et après le message

#### Scenario: Long score

- **WHEN** le score passe de 0 à 47 300 avec un record affiché
- **THEN** la ligne du score reste sur une ligne et la hauteur du bandeau ne change pas
