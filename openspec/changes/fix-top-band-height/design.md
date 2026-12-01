# Design

## Context

Voir `proposal.md`. Le bandeau est une colonne de trois lignes (score, consigne, dernier message) à
côté des boutons du son et de la pause. La consigne avait déjà une hauteur minimale ; la ligne du
message et celle du score n'en avaient pas.

## Goals / Non-Goals

**Goals:**

- Une hauteur de bandeau qui ne dépend ni des messages, ni de la consigne, ni de la longueur du
  score.

**Non-Goals:**

- Réorganiser le contenu du bandeau.

## Decisions

### Une hauteur fixe pour la ligne du message

Le fil réduit au dernier message est placé dans un conteneur d'une ligne de texte (`h-5`), qui
coupe ce qui dépasse. Le message lui-même est déjà tronqué sur une ligne.

### Une ligne de score qui ne se replie pas

La ligne du score ne passe plus à la ligne (`whitespace-nowrap`) et coupe ce qui dépasse
(`overflow-hidden`) ; le score et la bille ne rétrécissent pas, le record peut rétrécir jusqu'à zéro
(`min-w-0 truncate`). Au-delà d'un score à dix chiffres, la bille elle-même finit coupée au bord,
sans rien décaler.

## Risks / Trade-offs

- [Les tests tournent sans moteur de mise en page] → le test vérifie la structure (ligne réservée,
  classes qui empêchent le repli) ; la hauteur réelle a été mesurée dans le navigateur à 375 px de
  large : 85 px au départ, après le premier message et avec un score de 1 234 567 890.
