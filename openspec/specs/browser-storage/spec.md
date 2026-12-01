# browser-storage Specification

## Purpose
Lire et écrire de petites données JSON dans le navigateur sans jamais faire planter le jeu, même
quand le stockage est bloqué, plein ou corrompu.

## Requirements

### Requirement: Lecture et écriture protégées

Le stockage SHALL lire et écrire des valeurs JSON sous des clés préfixées par `pwnball:`. Une clé
absente ou une valeur illisible SHALL donner une valeur absente ; un stockage indisponible, bloqué ou
plein SHALL faire échouer l'écriture sans erreur.

#### Scenario: Aller-retour

- **WHEN** on écrit `{ "muted": true }` puis qu'on le relit
- **THEN** on retrouve `{ "muted": true }`

#### Scenario: Valeur illisible

- **WHEN** la clé contient un texte qui n'est pas du JSON
- **THEN** la lecture donne une valeur absente

#### Scenario: Stockage bloqué

- **WHEN** l'accès au stockage du navigateur lève une erreur
- **THEN** la lecture donne une valeur absente et l'écriture renvoie un échec, sans erreur
