## Why

Au téléphone en portrait, le bandeau au-dessus de la table changeait de hauteur en cours de partie :
65 px au départ, 97,5 px après les premiers points. La zone de la table rétrécissait d'autant et la
caméra la recadrait, ce qui faisait sauter toute la table. Deux causes s'additionnaient : la ligne
du dernier message n'existe pas tant qu'aucun message n'est arrivé (+20 px), et la ligne du score se
repliait quand le score s'allongeait, « Bille 1 / 3 » passant sur deux lignes au lieu que le record
soit raccourci (+12,5 px).

## What Changes

- La ligne du dernier message est réservée dès le début de la partie, vide tant qu'aucun message
  n'est arrivé.
- La ligne du score ne se replie jamais : le score et la bille gardent leur largeur, le record est
  raccourci par des points de suspension, et ce qui dépasse encore est coupé sans pousser les
  boutons.

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `side-panel` : bandeau de hauteur constante au-dessus de la table.

## Hors périmètre

- Le panneau latéral (ordinateur, paysage) : sa hauteur ne dépend pas des messages.

## Impact

- `src/ui/panel/SidePanel.vue` et son test.
- Aucune dépendance à installer.
