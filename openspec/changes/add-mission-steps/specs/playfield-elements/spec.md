# Spec Delta

## ADDED Requirements

### Requirement: Serveurs

Un serveur (DB, WEB ou DNS) touché à au moins 250 mm/s de vitesse normale SHALL émettre un
événement avec son nom. Un serveur ne tombe jamais.

#### Scenario: Serveur touché

- **WHEN** la bille monte à 900 mm/s sous le serveur WEB
- **THEN** un événement signale le serveur WEB et la bille rebondit vers le joueur
