# offline-app Specification

## Purpose
Permettre de lancer et de jouer à Pwnball sans connexion réseau, de l'installer comme une
application sur téléphone ou ordinateur, et de passer à une nouvelle version sans jamais
interrompre une partie.

## Requirements

### Requirement: Mise en cache de l'application

Dans la version de production, l'application SHALL enregistrer un service worker qui met en cache,
dès la première visite, tous les fichiers nécessaires à son fonctionnement : page, scripts (y
compris celui de Three.js), styles, icônes et manifeste. Aucun fichier nécessaire au jeu SHALL NOT
être chargé depuis un autre domaine.

#### Scenario: Liste du cache

- **WHEN** la version de production est construite
- **THEN** la liste des fichiers mis en cache contient la page d'accueil, chaque script et feuille
  de style générés, le manifeste et chaque icône

#### Scenario: Première visite

- **WHEN** l'utilisateur ouvre la version de production pour la première fois avec une connexion
- **THEN** une fois la page chargée, un service worker est actif et ses fichiers sont en cache

### Requirement: Jeu hors ligne

Une fois les fichiers en cache, l'application SHALL se lancer et rester entièrement jouable sans
connexion : partie complète, sons, préférence de son et meilleurs scores.

#### Scenario: Lancement sans réseau

- **WHEN** l'utilisateur ouvre l'application hors ligne après une première visite
- **THEN** l'accueil s'affiche normalement, avec le tableau des meilleurs scores, et une partie
  peut commencer

### Requirement: Application installable

L'application SHALL fournir un manifeste web qui la rend installable sur téléphone et sur
ordinateur : nom « Pwnball », langue française, affichage autonome sans barre d'adresse,
orientation libre, couleurs de fond et de thème égales à celles de l'interface, et icônes de 64,
192 et 512 pixels dont une variante « maskable ». La page SHALL déclarer une icône pour l'écran
d'accueil d'iOS et un favicon. Le manifeste SHALL utiliser des adresses relatives.

#### Scenario: Contenu du manifeste

- **WHEN** on lit les options du manifeste
- **THEN** elles déclarent le nom et le nom court « Pwnball », la langue `fr`, l'affichage
  `standalone`, l'orientation `any`, `start_url`, `scope` et `id` à `./`
- **AND** elles déclarent des icônes de 64, 192 et 512 pixels dont une « maskable », chacune
  présente dans `public/`

#### Scenario: Couleurs du thème

- **WHEN** on compare les couleurs du manifeste, les variables de `style.css` et la balise
  `theme-color` d'`index.html`
- **THEN** la couleur de fond et la couleur de thème sont identiques partout

### Requirement: Mise à jour vers une nouvelle version

Quand une nouvelle version est déployée, l'application SHALL la télécharger en arrière-plan sans
modifier la version en cours. Une fois la nouvelle version prête, un bandeau « Nouvelle version
disponible » avec un bouton « Recharger » SHALL s'afficher sur l'accueil seulement ; si elle devient
prête pendant une partie ou sur l'écran de fin, le bandeau SHALL apparaître au retour à l'accueil.
« Recharger » SHALL activer la nouvelle version et recharger la page. Sans action, la nouvelle
version SHALL s'appliquer au lancement suivant.

#### Scenario: Nouvelle version prête sur l'accueil

- **WHEN** une nouvelle version devient prête alors que l'accueil est affiché
- **THEN** le bandeau « Nouvelle version disponible » s'affiche avec le bouton « Recharger »

#### Scenario: Nouvelle version prête pendant une partie

- **WHEN** une nouvelle version devient prête pendant une partie
- **THEN** aucun bandeau ne s'affiche pendant la partie ni sur l'écran de fin, et il s'affiche au
  retour à l'accueil

#### Scenario: Recharger

- **WHEN** l'utilisateur touche « Recharger »
- **THEN** la nouvelle version est activée et la page se recharge

### Requirement: Absence de service worker

En mode développement, l'application SHALL NOT enregistrer de service worker. Si le navigateur ne
prend pas en charge les service workers ou si leur enregistrement échoue, l'application SHALL
fonctionner normalement en ligne, sans message d'erreur.

#### Scenario: Mode développement

- **WHEN** l'application est lancée avec `pnpm dev`
- **THEN** aucun service worker n'est enregistré

#### Scenario: Échec de l'enregistrement

- **WHEN** l'enregistrement du service worker échoue ou n'est pas disponible
- **THEN** l'état « mise à jour prête » reste faux et aucune erreur n'est affichée
