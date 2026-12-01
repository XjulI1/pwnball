# pause Specification

## Purpose
Mettre la partie en pause sans jamais perdre une bille : à la demande, ou d'elle-même quand le
joueur quitte l'application, avec une reprise annoncée.

## Requirements

### Requirement: Pause manuelle

P, Échap ou le bouton pause du panneau SHALL mettre la partie en pause : le moteur s'arrête, la
scène reste affichée et une fenêtre propose « Reprendre » et « Abandonner ».

#### Scenario: Mise en pause

- **WHEN** on appuie sur P pendant la partie
- **THEN** aucun tick n'est plus joué et la fenêtre de pause s'affiche

### Requirement: Pause automatique

La partie SHALL se mettre en pause d'elle-même quand la page est masquée (changement d'onglet ou
d'application) ou que la fenêtre perd le focus.

#### Scenario: Onglet masqué

- **WHEN** la page passe à l'état masqué pendant la partie
- **THEN** la partie est en pause

### Requirement: Reprise annoncée

Reprendre SHALL afficher un compte à rebours 3, 2, 1 de 0,5 s par chiffre, puis relancer le moteur
sans rattraper le temps passé en pause. P ou Échap pendant le compte à rebours SHALL revenir en
pause.

#### Scenario: Compte à rebours

- **WHEN** on reprend une partie en pause
- **THEN** le compte à rebours affiche 3, puis 2 après 0,5 s, puis 1 après 1 s, et la partie
  reprend après 1,5 s, au tick où elle s'était arrêtée

### Requirement: Abandon

« Abandonner » SHALL terminer la partie en cours et revenir à l'accueil.

#### Scenario: Abandonner

- **WHEN** on choisit « Abandonner » dans la fenêtre de pause
- **THEN** l'accueil s'affiche et la partie n'existe plus
