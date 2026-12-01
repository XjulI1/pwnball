## Why

Les intrusions de Pwnball se remplissent par comptage (20 pare-feu, 2 orbites…) : le joueur ne sait
pas vraiment quoi viser et la table ne le lui montre pas. Une mission en étapes, où il faut aller
d'une action à la suivante, donne un objectif précis à chaque instant. C'est une mécanique classique
du genre : la table montre la prochaine cible en la faisant clignoter, et une barre de progression
au milieu du plateau suit l'avancée de la mission, un segment par étape.

## What Changes

- **Intrusions en étapes** : chaque intrusion devient une suite de 5 à 8 étapes à réussir dans
  l'ordre, 32 en tout par réseau. Chaque étape désigne une cible précise : un pare-feu, un port, un
  patch, un serveur, un couloir du haut, le tunnel (orbite) ou la backdoor. Deux étapes qui se
  suivent ne visent jamais la même cible.
  - Reconnaissance : couloir W, FW-3, serveur WEB, port :80, tunnel.
  - Scan de ports : port :22, serveur DNS, port :80, couloir P, port :443, tunnel.
  - Force brute : FW-1, serveur DB, FW-2, patch A, FW-3, backdoor.
  - Tunnel : patch A, tunnel, couloir N, serveur WEB, patch B, tunnel, port :22.
  - Backdoor : port :443, serveur DB, patch B, tunnel, couloir W, serveur DNS, FW-2, backdoor.

  Seule la cible de l'étape en cours fait avancer la mission. **BREAKING** pour le jeu : les
  objectifs par comptage (3 couloirs, banc complet, 20 pare-feu, 2 orbites) disparaissent.
- **Banc de serveurs** : un nouvel élément, trois cibles fixes DB, WEB et DNS en diagonale au
  centre de la table, face aux deux batteurs, qui rapportent 3 000 points chacune et servent
  d'étapes.
- **Étape réussie** : chaque étape intermédiaire rapporte 5 000 points (doublés à chaque réseau)
  avec un événement ; la dernière étape réussit l'intrusion, avec sa récompense, son bonus et son
  rang comme avant.
- **Port déjà tombé** : quand l'étape en cours vise un port déjà tombé, le banc se relève 1 s plus
  tard, pour que la cible redevienne atteignable.
- **Cible qui clignote** : l'élément visé par l'étape en cours clignote (15 ticks allumé,
  15 éteint) : le capuchon du pare-feu, le bloc du port, le patch, le serveur, l'insert du couloir,
  la flèche et le spinner du tunnel, ou l'anneau de la backdoor.
- **Barre de progression** : 8 segments au milieu du plateau, au-dessus du logo, avec l'inscription
  INTRUSION, un par étape de l'intrusion la plus longue. Pour l'intrusion en cours : étapes réussies
  allumées, étape en cours qui clignote, étapes restantes qui luisent faiblement, segments en trop
  éteints. La barre clignote quand l'intrusion est réussie, puis suit la suivante.
- **Entrée du tunnel remontée** : le tunnel est la cible de 7 étapes sur 32, mais son entrée, une
  fente verticale ouverte en `y = 560` contre le mur gauche, n'était atteinte que par 1 tir sur 35
  depuis le berceau du batteur droit. Le guide de l'orbite commence désormais en `y = 460` : un tir
  en biais rebondit sur le mur gauche sous le guide et remonte dans le couloir (10 tirs sur 35).
- **Bille qui roule** : une bille qui ne fait que reposer contre un obstacle roule sans frottement.
  Le frottement de choc s'appliquait aussi aux appuis, si bien qu'une bille pouvait rester
  immobile en équilibre sur le sommet arrondi d'un guide des couloirs du haut, ce que la partie
  automatique a révélé une fois le banc de serveurs ajouté.
- **Panneau** : l'intrusion affiche son étape et la cible à viser (« Scan de ports · 1 / 6 ·
  Serveur DNS ») et une barre d'un segment par étape sous la mission ; le fil annonce chaque étape
  réussie (« Étape 1 / 6 ») et chaque serveur touché (« Serveur DNS piraté »), et un son les
  souligne.

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `intrusions-and-ranks` : intrusions en étapes ordonnées, récompense des étapes, banc relevé pour
  une étape qui vise un port tombé.
- `playfield-elements` : banc de trois serveurs.
- `scoring` : points des serveurs.
- `ball-physics` : pas de frottement pour une bille qui repose contre un obstacle.
- `flippers` : le tir depuis le berceau vise la moitié haute de la table, banc de serveurs compris.
- `table-layout` : banc de serveurs, entrée de l'orbite remontée.
- `table-rendering` : serveurs construits depuis le moteur, inscriptions DB, WEB et DNS.
- `lamp-effects` : lampes des serveurs, cible de l'étape en cours qui clignote, barre de
  progression d'un segment par étape et son inscription.
- `side-panel` : mission avec l'étape et la cible, barre d'étapes, messages d'étape réussie et de
  serveur touché.
- `sound-effects` : sons de l'étape réussie et du serveur touché.

## Hors périmètre

- Missions tirées au sort ou choisies par le joueur : l'ordre des intrusions et de leurs étapes
  reste fixe.
- Un effet propre au banc de serveurs complet (comme le banc de ports) : les serveurs ne servent
  qu'aux points et aux étapes.
- Réglage de la difficulté des étapes : à éprouver en jouant, noté dans `TODO.md`.

## Impact

- Moteur : `rules/catalog.ts` (étapes, cibles, `MAX_STEPS`), `rules/intrusions.ts` (avancée par
  étape, banc relevé), serveurs dans `table/layout.ts`, `table/table.ts`, `substep.ts` et
  `scoring.ts`, nouveaux événements `missionStep` et `serverHit`, frottement des appuis dans
  `physics/contact.ts`, bas du guide de l'orbite ; tests mis à jour sans changer les valeurs
  attendues hors de ce change, sauf les positions de départ de deux tests de physique qui croisent
  désormais le banc de serveurs.
- Scène : lampes `server:*` et `progress:1` à `progress:8`, clignotement de la cible, insert en
  segment, serveurs en relief, inscriptions DB, WEB, DNS, INTRUSION et TUNNEL.
- Interface : `mission.ts`, `messages.ts`, `session.ts`, `SidePanel.vue`, `audio/cues.ts`.
- Documentation : `docs/jeu.md` (physique, géométrie, points, règles, apparence), `README.md` et
  `TODO.md`.
- Aucune dépendance à installer.
