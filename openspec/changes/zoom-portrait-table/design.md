# Design

## Context

Voir `proposal.md`. `cameraPose(aspect)` cherchait par dichotomie la distance qui faisait tenir les
huit coins de la caisse (90 mm de haut, 30 mm de marge) dans l'image avec 2 % de marge, à une
inclinaison fixe de 50°, puis centrait verticalement la caisse.

## Goals / Non-Goals

**Goals:**

- Une table aussi grande que possible au téléphone en portrait, sans rien couper du plateau.
- Aucun saut quand le conteneur change de format : inclinaison et bande réservée varient
  continûment.

**Non-Goals:**

- Changer le cadrage en paysage au-delà du cadrage sur le plateau.

## Decisions

### Cadrer le plateau et ses rails

Les points cadrés sont les coins du plateau à sa hauteur et au sommet des rails (30 mm). La caisse,
décor autour du plateau, peut être coupée au bord : c'est elle qui coûtait le plus de largeur.

### Une inclinaison qui suit le format

En portrait, la largeur limite le cadrage ; plus la caméra regarde du dessus, moins la table est
raccourcie par la perspective et plus elle occupe de hauteur, à largeur égale. L'inclinaison vaut
50° pour un format d'au moins 1 et monte linéairement jusqu'à 66° pour un format de 0,46 ou moins.
Mesuré au format 0,556 : 62 % de la hauteur à 50° sur la caisse, 69 % à 50° sur le plateau, 86 % à
64° sur le plateau.

Alternative écartée : une inclinaison plus plongeante partout. En paysage, c'est la hauteur qui
limite, et la vue plus rasante de 50° y donne la meilleure profondeur.

### Une bande réservée aux boutons en portrait

La table agrandie descendait sous les boutons « Lancer » et « Secouer », et le lanceur se serait
retrouvé caché par son propre bouton. Le bas de la zone cadrée remonte de `2 × réserve`, la réserve
allant de 0 au format 1 à 11 % de la hauteur au format 0,46 ; la table est centrée dans la zone
restante. En portrait la largeur limite toujours, donc la bande ne coûte rien en taille.

## Risks / Trade-offs

- [Vue plus plongeante en portrait, un peu moins « 3D »] → la perspective reste visible (le fond
  est plus étroit que l'avant) ; à juger sur un vrai téléphone (`TODO.md`).
- [Les boutons changent de taille avec les zones sûres] → la réserve couvre 56 px de bouton plus
  ses marges sur un téléphone courant ; vérifié dans le navigateur à 430 × 932.
