# À faire

## Réglages de physique (change dédié, après avoir joué au doigt et au clavier)

La table est jouable au clavier et au doigt depuis `add-game-ui`. Points à régler à l'œil, en mettant
`docs/jeu.md`, les specs du moteur et `src/engine/` à jour ensemble :

- Vitesse générale : la pente réelle de 6,5° peut paraître lente à l'écran ; essayer 7° à 8°.
- Force des batteurs (30 rad/s) et restitution (0,55) : vérifier qu'un tir depuis le bout du
  batteur atteint les couloirs du haut. L'orbite, elle, s'atteint depuis le berceau du batteur droit
  sur une fenêtre d'environ 170 ms depuis que son entrée est remontée à `y = 460` ; les tirs à la
  volée, bille qui descend du couloir de retour, restent difficiles (2 sur 22 en simulation).
- Lanceur : vérifier qu'un lancer à mi-course permet de viser les couloirs P, W et N.
- Berceau : la bille se cale au-dessus du pivot ; vérifier que le tir après relâchement reste
  naturel.
- Pare-feu et lance-pierres : vérifier que leurs poussées (1 100 et 1 000 mm/s) ne rendent pas le
  jeu trop chaotique.

## Règles à éprouver en jouant (`add-table-rules`)

- Durée du bouclier (10 s) : peut-être trop généreuse sur la première bille.
- Décalage des couloirs à chaque battement : vérifier qu'il aide à viser sans agacer.
- Difficulté des intrusions en étapes (`add-mission-steps`) : 5 à 8 étapes, 32 par réseau ;
  vérifier qu'une partie de 3 billes avance assez, que Force brute (FW-1, FW-2, FW-3 avec un
  serveur et un patch entre deux) ne dépend pas trop du hasard des pare-feu, que la cible qui
  clignote se repère bien et que la barre d'étapes se lit depuis la position du joueur.
- Banc de serveurs au centre : vérifier qu'il ne coupe pas trop l'accès aux pare-feu.
- Secousses : poussée de 150 mm/s et effacement des avertissements en 4 s.
- Deux secousses données dans le même tick (16 ms) n'en comptent qu'une ; sans effet en jeu réel,
  à garder en tête si on ajoute un geste de secousse au doigt.

## Vérifications visuelles restantes

Vues dans le navigateur intégré : table entière en plongée sur ordinateur et au format téléphone,
habillage, bille chromée, lancer, perte de bille et bille suivante, ports enfoncés, pause, nouvelle
partie, aucune erreur dans la console. Pas encore observés en jeu (couverts par les tests) :

- pulsation de la backdoor pendant la tenue de la bille ;
- rotation du spinner et bascule des portes ;
- clignotement du banc de ports complet ;
- fluidité sur un vrai téléphone.

## À vérifier sur un vrai téléphone

Vu dans le navigateur intégré aux formats 390 × 844 et 844 × 390, avec des contacts simulés :
bandeau en portrait, panneau à droite en paysage, bouton « Lancer », consigne du doigt, pause et
compte à rebours, pause automatique, abandon. Reste à essayer en main :

- deux pouces en même temps sur les deux moitiés de la table ;
- confort du bouton « Lancer » et du maintien pour doser le lancer ;
- aucun zoom, défilement ni menu d'appui long pendant le jeu ;
- pause automatique en changeant d'application ou en verrouillant l'écran ;
- marges des encoches (zones sûres) en portrait et en paysage ;
- largeur du panneau en paysage sur un petit téléphone ;
- cadrage en portrait (`zoom-portrait-table`) : caméra plus plongeante (jusqu'à 66°) et bande
  réservée aux boutons en bas ; vérifier que la vue reste agréable et que les boutons ne couvrent
  rien d'utile ;
- confort du bouton « Secouer » en bas à gauche, à côté du pouce qui tient le batteur gauche.

## À écouter sur un vrai appareil (`add-sound`)

Vérifié dans le navigateur intégré avec des gestes simulés : contexte audio créé au premier geste,
touche M et bouton « Son » / « Muet », choix conservé après rechargement, aucune erreur. Le
navigateur refuse de démarrer le son sur un geste simulé, donc rien n'a encore été écouté :

- équilibre des volumes : claquement des batteurs, « pop » des pare-feu, chocs sur les rails ;
- saturation quand la bille ricoche entre les pare-feu ;
- jingles (début, fin, intrusion, nouveau réseau) et buzzer du tilt ;
- délai du premier son sur iPhone, et mode silencieux d'iOS qui coupe aussi le jeu.

## Meilleurs scores (`add-high-scores`)

- Sur iPhone, les scores de Safari et ceux de l'application installée sur l'écran d'accueil sont
  séparés (chacun a son propre stockage).
- L'écran de fin avec saisie du pseudo est couvert par les tests mais n'a pas été vu à la fin d'une
  vraie partie dans le navigateur intégré : à regarder au premier vrai « Fin de la partie ».

## Hors ligne et installation (`add-offline-pwa`)

Vérifié sur `pnpm preview` dans le navigateur intégré : service worker actif, cache de 12 fichiers
(page, script avec Three.js, styles, manifeste, icônes), aucune adresse externe, aucun service
worker en `pnpm dev`. Reste à essayer sur un vrai téléphone, une fois l'application hébergée :

- installation sur l'écran d'accueil (Android et iPhone), icône et nom affichés ;
- lancement en mode avion après une première visite, partie complète, sons et scores ;
- bandeau « Nouvelle version disponible » après un nouveau déploiement.
