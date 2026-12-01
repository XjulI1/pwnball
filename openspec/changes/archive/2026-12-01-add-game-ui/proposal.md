## Why

Avec le moteur (`add-game-engine`) et la scène 3D (`add-3d-scene`), une partie tourne et se voit,
mais seulement sur un écran provisoire, au clavier, sans accueil ni fin. Il manque ce qui fait une
application : un accueil, le panneau latéral qui donne son caractère aux flippers sur PC des années
90 (score, bille, messages qui défilent), des commandes au doigt sur téléphone, une pause qui ne
fait jamais perdre une bille quand on change d'application, et une fin de partie qui propose de
rejouer. Ce change rend Pwnball jouable de bout en bout, au clavier comme au doigt.

## What Changes

- **Écrans** : accueil (titre Pwnball, bouton « Jouer », aide des commandes), partie, pause et fin
  de partie (score final, « Rejouer », « Accueil »).
- **Panneau latéral** à droite de la table sur ordinateur, bandeau compact au-dessus de la table sur
  téléphone en portrait : score, bille en cours, consigne du moment (« Maintiens Espace pour
  lancer »), fil des derniers messages de la table (« Port 80 fermé », « Tunnel traversé »,
  « Backdoor ouverte »…) avec leurs points, bouton pause. Des emplacements sont réservés au rang et
  à l'intrusion (`add-table-rules`), au record (`add-high-scores`) et au son (`add-sound`).
- **Clavier** lu par position physique (`KeyboardEvent.code`), pareil en AZERTY et en QWERTY :
  batteurs sur Maj gauche et droite, flèches gauche et droite, et les touches du bas du clavier à
  chaque extrémité ; lanceur sur Espace, flèche bas ou Entrée ; pause sur P ou Échap ; Entrée ou
  Espace pour valider sur les écrans.
- **Au doigt** : la moitié gauche de la table actionne le batteur gauche, la moitié droite le
  batteur droit, les deux à la fois si besoin ; un bouton « Lancer » à maintenir apparaît quand la
  bille attend sur le lanceur. La page ne zoome ni ne défile pendant le jeu.
- **Pause** : manuelle (touche ou bouton) et automatique quand l'application passe en arrière-plan
  ou perd le focus ; reprise après un compte à rebours de 3, 2, 1, sans rattrapage du temps passé ;
  possibilité d'abandonner la partie.
- **Session de jeu** : crée la partie avec une graine tirée par l'interface, réunit clavier et
  doigt en un seul état des boutons lu à chaque tick, publie les événements du moteur à des abonnés
  (que `add-sound` utilisera) et passe à l'écran de fin 1,5 s après la fin de partie.
- **Style** : Tailwind CSS et un thème tiré de la palette de la table (`docs/jeu.md`).
- Remplacement de l'écran provisoire de `add-3d-scene`.

## Capabilities

### New Capabilities

- `game-screens` : accueil, partie, fin de partie et navigation entre eux.
- `side-panel` : contenu et placement du panneau, consigne du moment, fil des messages,
  emplacements réservés.
- `keyboard-controls` : correspondance des touches, touches maintenues, répétitions et perte du
  focus.
- `touch-controls` : zones des batteurs, bouton du lanceur, multitouche, blocage du zoom et du
  défilement.
- `pause` : pause manuelle et automatique, compte à rebours de reprise, abandon.
- `game-session` : création de la partie, graine, boutons lus à chaque tick, abonnés aux
  événements, passage à la fin de partie.

### Modified Capabilities

(aucune)

## Hors périmètre

Dans l'ordre des changes suivants :

1. `add-table-rules` : intrusions et rangs (qui rempliront leurs emplacements du panneau),
   multiplicateur, bonus, tir d'adresse, bouclier, rollback, bille supplémentaire, secousses et
   tilt (avec leurs touches et leur geste).
2. `add-sound` : effets sonores et jingles, bouton du son et touche M.
3. `add-high-scores` : record dans le panneau, saisie du nom et tableau des meilleurs scores.
4. `add-offline-pwa` : application installable et jouable hors ligne.

Le réglage fin de la physique (pente, force des batteurs, lanceur), listé dans `TODO.md`, fera
l'objet de son propre change une fois la table jouée au doigt et au clavier : il modifiera des
valeurs des specs du moteur. Après la V1 : vibrations, commandes reconfigurables.

## Impact

- Aucune dépendance à installer : tailwindcss, @tailwindcss/vite, @vue/test-utils et happy-dom sont
  déjà déclarés.
- `vite.config.ts` reçoit le plugin Tailwind ; `src/style.css` le thème ; `src/theme.ts` les
  couleurs de la page et de la barre du navigateur.
- Nouveaux dossiers `src/game/` (session, clavier, doigt, messages, mise en page) et `src/ui/`
  (écrans, panneau, pause) ; `src/preview/` disparaît (son clavier passe dans `src/game/`).
- `src/App.vue` devient la bascule d'écrans.
- Nouveau projet Vitest `ui` en environnement happy-dom.
- Dépend de `add-game-engine` et `add-3d-scene`. Ni le moteur ni la scène ne changent de
  comportement ; la scène gagne seulement la possibilité d'accueillir des zones tactiles par-dessus.
