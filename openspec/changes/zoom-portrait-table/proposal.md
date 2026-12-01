## Why

Au téléphone en portrait, la table ne remplissait qu'environ 60 % de la hauteur disponible : la
caméra, inclinée à 50° quel que soit le format, cadrait toute la caisse (murs de 90 mm compris) et
c'était la largeur de l'écran qui limitait. La table paraissait petite, avec un grand vide
au-dessus.

## What Changes

- La caméra cadre le plateau et ses rails, plus toute la caisse : les murs de la caisse peuvent être
  coupés au bord de l'image.
- L'inclinaison de la caméra dépend du format : 50° dès que le conteneur est au moins aussi large
  que haut, puis de plus en plus plongeante quand il s'allonge, jusqu'à 66° à partir d'un format de
  0,46. La table s'allonge à l'écran et remplit la hauteur.
- En portrait, une bande en bas de l'image reste libre pour les boutons « Lancer » et « Secouer »
  (jusqu'à 11 % de la hauteur), pour que la table agrandie ne passe pas dessous.
- Au format de la capture du joueur (0,556), le bas du plateau passe de 84 % à 96 % de la largeur
  et le plateau de 62 % à plus de 80 % de la hauteur.

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `camera-view` : inclinaison selon le format, cadrage du plateau et de ses rails, bande réservée
  aux boutons en portrait.

## Hors périmètre

- Un zoom ou un suivi de la bille : la caméra reste fixe pendant la partie.

## Impact

- `src/scene/camera.ts` et son test.
- `TODO.md` : cadrage à éprouver sur un vrai téléphone.
- Aucune dépendance à installer.
