# Spec Delta

## MODIFIED Requirements

### Requirement: Touches des écrans

Sur l'accueil, la pause et l'écran de fin, Entrée et Espace SHALL valider l'action principale et
Échap l'action secondaire, sans répétition automatique. Pendant la saisie dans un champ de texte,
ces touches SHALL servir au champ et ne SHALL NOT commander l'écran, sauf Entrée qui valide le
formulaire du champ.

#### Scenario: Valider la pause

- **WHEN** la partie est en pause et qu'on appuie sur Entrée
- **THEN** la reprise commence

#### Scenario: Espace dans le pseudo

- **WHEN** le joueur tape une espace dans le champ du pseudo sur l'écran de fin
- **THEN** l'espace s'écrit dans le champ et la partie ne recommence pas
