# high-scores Specification

## Purpose
Conserver dans le navigateur les dix meilleurs scores avec le rang atteint, les afficher sur
l'accueil et en fin de partie, et montrer le record à battre pendant le jeu.

## Requirements

### Requirement: Classement

Le classement SHALL contenir au plus 10 entrées (pseudo, score, rang atteint, date), triées du
meilleur au moins bon score. Un score SHALL entrer dans le classement s'il est strictement positif
et que le classement a moins de 10 entrées ou que le score dépasse strictement le dixième. Une
nouvelle entrée SHALL se placer sous les scores égaux déjà présents.

#### Scenario: Classement incomplet

- **WHEN** le classement a 4 entrées et qu'une partie se termine avec 1 200 points
- **THEN** le score se qualifie

#### Scenario: Score nul

- **WHEN** une partie se termine avec 0 point
- **THEN** le score ne se qualifie pas

#### Scenario: Classement complet

- **WHEN** le classement a 10 entrées dont la dernière vaut 50 000 points
- **THEN** 50 000 points ne se qualifient pas et 50 100 points se qualifient

#### Scenario: Égalité

- **WHEN** on insère 80 000 points dans un classement qui contient déjà 90 000, 80 000 et 70 000
- **THEN** la nouvelle entrée est troisième, sous l'ancien 80 000, et le 70 000 passe quatrième

#### Scenario: Coupure à 10 entrées

- **WHEN** on insère un score qui se qualifie dans un classement de 10 entrées
- **THEN** le classement a toujours 10 entrées et l'ancien dixième en est sorti

### Requirement: Saisie du pseudo en fin de partie

Quand le score se qualifie, l'écran de fin SHALL proposer un champ « Ton pseudo » prérempli avec le
dernier pseudo saisi, limité à 10 caractères. Le pseudo SHALL être débarrassé de ses espaces en
début et en fin ; un pseudo vide SHALL NOT pouvoir être enregistré. Après l'enregistrement, le
tableau SHALL s'afficher avec la ligne du joueur mise en évidence, et le pseudo SHALL devenir le
dernier pseudo saisi. Quitter l'écran de fin sans enregistrer SHALL abandonner le score.

#### Scenario: Entrée dans le top 10

- **WHEN** une partie se termine avec 123 400 points au rang Hacker, alors que le dernier pseudo
  saisi est « neo »
- **THEN** l'écran de fin affiche le champ prérempli avec « neo »
- **AND** après validation par Entrée, le tableau montre « neo », 123 400, Hacker, à son rang, mis
  en évidence

#### Scenario: Pseudo vide

- **WHEN** le joueur efface le champ ou n'y laisse que des espaces
- **THEN** le bouton « Enregistrer » est désactivé et Entrée n'enregistre rien

#### Scenario: Nouveau record

- **WHEN** le score dépasse le premier du classement
- **THEN** l'écran de fin annonce « Nouveau record ! »

#### Scenario: Score hors classement

- **WHEN** le score ne se qualifie pas
- **THEN** l'écran de fin n'affiche pas de champ et montre directement le tableau

### Requirement: Tableau

Le tableau SHALL montrer pour chaque entrée sa place, le pseudo, le score, le rang atteint et la
date au format court français, ou « Aucun score pour l'instant » quand le classement est vide.

#### Scenario: Tableau rempli

- **WHEN** le classement contient 3 entrées
- **THEN** le tableau affiche 3 lignes dans l'ordre, avec par exemple la date « 01/12/2026 »

#### Scenario: Tableau vide

- **WHEN** aucun score n'est enregistré
- **THEN** le tableau affiche « Aucun score pour l'instant »

### Requirement: Effacement des scores

Le bouton « Effacer les scores » de l'accueil, visible seulement quand le classement n'est pas
vide, SHALL demander confirmation dans la page, puis vider le classement en mémoire et dans le
navigateur. Le dernier pseudo saisi SHALL être conservé.

#### Scenario: Confirmation acceptée

- **WHEN** le joueur touche « Effacer les scores » puis confirme
- **THEN** le classement est vide, y compris après rechargement, et le dernier pseudo saisi est
  inchangé

#### Scenario: Confirmation refusée

- **WHEN** le joueur annule la confirmation
- **THEN** le classement est inchangé

### Requirement: Record

Le record affiché pendant le jeu SHALL être égal au plus grand du meilleur score enregistré et du
score de la partie en cours.

#### Scenario: Record à battre

- **WHEN** le meilleur score enregistré vaut 200 000 et que la partie en est à 35 000 points
- **THEN** le record affiché vaut 200 000

#### Scenario: Record battu en direct

- **WHEN** le score de la partie passe de 199 000 à 201 500 alors que le meilleur score enregistré
  vaut 200 000
- **THEN** le record affiché devient 201 500

#### Scenario: Aucun score enregistré

- **WHEN** le classement est vide et que la partie en est à 0 point
- **THEN** le record affiché vaut 0

### Requirement: Persistance et robustesse

Le classement SHALL être enregistré sous la clé `pwnball:high-scores` et le dernier pseudo sous
`pwnball:last-name`. Au chargement, les entrées mal formées SHALL être écartées et une valeur qui
n'est pas un tableau SHALL donner un classement vide, sans erreur. Si le navigateur bloque le
stockage, l'accueil SHALL afficher un avertissement, la partie SHALL rester jouable et le
classement SHALL être conservé en mémoire pour la session.

#### Scenario: Rechargement

- **WHEN** le joueur enregistre un score puis recharge l'application
- **THEN** le score figure dans le tableau de l'accueil

#### Scenario: Entrées mal formées

- **WHEN** la clé contient un tableau avec une entrée valide, une entrée sans pseudo et une entrée
  dont le score est une chaîne
- **THEN** le classement ne contient que l'entrée valide

#### Scenario: Valeur illisible

- **WHEN** la clé contient `{` ou `42`
- **THEN** le classement est vide et l'application démarre normalement

#### Scenario: Stockage bloqué

- **WHEN** le navigateur bloque le stockage
- **THEN** l'accueil affiche « Ton navigateur bloque l'enregistrement : les scores ne seront pas
  conservés après la fermeture. »
- **AND** un score enregistré en fin de partie apparaît dans le tableau jusqu'au rechargement
