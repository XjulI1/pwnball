# Contenu du jeu

Référence du contenu de Pwnball : dimensions et géométrie de la table, réglages physiques, éléments,
scores, déroulement d'une partie et règles. Les specs d'OpenSpec y renvoient ; une valeur changée
ici doit l'être aussi dans `src/engine/`, et inversement.

Tout ce contenu est original. Le jeu reprend les mécaniques classiques du flipper (batteurs,
lanceur à ressort, champignons, lance-pierres, cibles tombantes et fixes, couloirs du haut, orbite
avec spinner, trou éjecteur, kickback, multiplicateur de bonus, sauvegarde de bille, tilt) sans
reprendre la table, les noms, les missions, les rangs, les valeurs, les sons ni les visuels d'un
flipper existant.

## Thème

Le joueur pirate un réseau. Les champignons sont des **pare-feu**, les cibles tombantes des
**ports**, le trou une **backdoor**, l'orbite un **tunnel**. Chaque mission réussie est une
**intrusion** qui fait monter le joueur de rang, de Script kiddie jusqu'à Root.

## Unités et repère

- **Longueurs** en millimètres, **vitesses** en mm/s, **accélérations** en mm/s², **angles** en
  degrés dans ce document (le moteur travaille en radians).
- **Repère** : la table est vue de dessus. L'origine (0, 0) est le coin haut gauche, au fond de la
  table ; `x` va vers la droite, `y` descend la pente vers le joueur.
- **Angles** : mesurés depuis l'axe `x`, dans le sens des aiguilles d'une montre puisque `y` descend
  (0° pointe à droite, 90° vers le joueur, −90° vers le fond).
- **Temps** : le moteur avance par ticks de 1/60 s, chacun découpé en 10 sous-pas de 1/600 s. Une
  durée de `d` secondes dure `d × 60` ticks.

## Réglages physiques

| Réglage | Valeur |
| --- | --- |
| Surface de jeu | 520 × 1 060 mm |
| Inclinaison | 6,5° |
| Gravité dans le plan de la table | 1 110 mm/s² vers le joueur (9 810 × sin 6,5°) |
| Bille | Ø 27 mm (rayon 13,5 mm) |
| Vitesse maximale de la bille | 6 000 mm/s |
| Ralentissement au roulement | 2 % de la vitesse par seconde |
| Frottement au choc | 0,1 (impulsion tangentielle ≤ 0,1 × impulsion normale) |

Chaque obstacle est une **capsule** : un segment (ou un point) épaissi d'un rayon. La bille touche
une capsule quand la distance de son centre au segment est inférieure à 13,5 mm plus le rayon de la
capsule. Le rebond conserve la vitesse tangentielle (au frottement près) et renvoie la vitesse
normale multipliée par le coefficient de restitution du matériau. Une bille qui ne fait que reposer
contre un obstacle (vitesse d'approche inférieure à 30 mm/s) roule le long de lui sans frottement :
elle ne peut pas rester en équilibre sur le sommet arrondi d'un guide ou d'un poteau.

| Matériau | Restitution |
| --- | --- |
| Rail métallique (murs, guides, couloirs) | 0,45 |
| Caoutchouc (lance-pierres, poteaux) | 0,75 |
| Batteur | 0,55 |
| Cible (port, patch) | 0,5 |
| Pare-feu (avant la poussée) | 0,6 |
| Tête du lanceur | 0,2 |

## Géométrie de la table

### Contour

| Élément | Forme | Rayon de la capsule |
| --- | --- | --- |
| Arche du fond | demi-cercle de centre (260, 260) et de rayon 260, de 180° à 360° en passant par 270°, découpé en 32 segments | 2 |
| Mur gauche | (0, 260) → (0, 1 060) | 2 |
| Mur droit | (520, 260) → (520, 1 060) | 2 |

Le bas de la table est ouvert : une bille dont le centre dépasse `y = 1 074` est **perdue**.

### Couloir du lanceur

| Élément | Forme | Rayon |
| --- | --- | --- |
| Paroi intérieure | (486, 300) → (486, 1 060) | 3 |
| Tête du lanceur au repos | (486, 1 030) → (520, 1 030) | 0 |
| Porte du lanceur (sens unique) | (486, 300) → (519, 262) | 2 |

La bille attend sur la tête du lanceur, son centre en (503, 1 016,5). La porte laisse sortir la
bille du couloir vers la table et bloque une bille qui redescend l'arche par la droite : celle-ci
roule le long de la porte et retombe sur la table, à gauche de la paroi.

### Orbite gauche (le tunnel)

| Élément | Forme | Rayon |
| --- | --- | --- |
| Guide de l'orbite | (46, 460) → (46, 260), puis arc de centre (260, 260) et de rayon 214, de 180° à 235°, découpé en 8 segments | 4 |
| Porte de l'orbite (sens unique) | (137,3, 84,7) → (112,0, 48,7) | 2 |
| Spinner | capteur en travers du couloir, de (0, 420) à (46, 420) | — |

Le couloir de l'orbite, entre le mur gauche et son guide, s'ouvre en bas en `y = 460`. L'entrée
est assez haute pour qu'un tir en biais depuis le batteur droit rebondisse sur le mur gauche, sous
le guide, et remonte dans le couloir. La porte
laisse passer une bille qui monte l'orbite (sens horaire) : elle file le long de l'arche, passe
au-dessus des couloirs du haut et redescend par la droite jusqu'à la porte du lanceur. Une bille qui
fait le tour dans l'autre sens bute sur la porte et retombe vers les couloirs du haut. Passer la
porte dans le sens horaire compte une **orbite**.

### Couloirs du haut (P, W, N)

| Élément | Forme | Rayon |
| --- | --- | --- |
| Guides | quatre segments verticaux de `y = 105` à `y = 150`, en `x` = 175, 225, 275 et 325 | 4 |
| Couloir P | capteur de centre (200, 130), rayon 14 | — |
| Couloir W | capteur de centre (250, 130), rayon 14 | — |
| Couloir N | capteur de centre (300, 130), rayon 14 | — |

### Pare-feu (champignons)

| Pare-feu | Centre | Rayon |
| --- | --- | --- |
| FW-1 | (195, 245) | 24 |
| FW-2 | (305, 245) | 24 |
| FW-3 | (250, 330) | 24 |

Au contact, un pare-feu renvoie la bille puis la **pousse** de 1 100 mm/s supplémentaires le long de
la normale de contact.

### Backdoor (trou éjecteur)

- Centre (98, 340). La bille est **capturée** quand son centre passe à moins de 16 mm du centre à
  moins de 1 200 mm/s. Elle est alors immobilisée au centre du trou.
- La backdoor garde la bille 1,5 s puis l'**éjecte** à 1 400 mm/s dans la direction 60° (vers le
  bas et la droite, face aux batteurs), à ±4° près tirés au sort par le générateur à graine.

### Ports (cibles tombantes)

| Port | Face | Rayon |
| --- | --- | --- |
| 22 | (462, 455) → (462, 485) | 4 |
| 80 | (462, 495) → (462, 525) | 4 |
| 443 | (462, 535) → (462, 565) | 4 |
| Déflecteur au-dessus du banc | (486, 400) → (452, 438) | 4 |

- Un port debout se comporte comme un mur ; touché à au moins 250 mm/s de vitesse normale, il
  **tombe** et ne bloque plus la bille. Derrière le banc, l'espace jusqu'à la paroi du lanceur
  (17 mm) est trop étroit pour la bille.
- Quand les trois ports sont tombés, le banc est **complet** et les trois ports se relèvent 1 s
  plus tard.
- Le déflecteur écarte la bille qui redescend le long de la paroi du lanceur, pour qu'elle ne
  tombe pas sur le haut du banc.

### Patchs (cibles fixes)

| Patch | Face | Rayon |
| --- | --- | --- |
| Patch A | (6, 590) → (6, 620) | 3 |
| Patch B | (6, 640) → (6, 670) | 3 |

Un patch compte un coup quand la bille le touche à au moins 250 mm/s de vitesse normale.

### Serveurs (cibles fixes)

| Serveur | Face | Rayon |
| --- | --- | --- |
| DB | (205, 440) → (227, 450) | 3 |
| WEB | (234, 454) → (256, 464) | 3 |
| DNS | (263, 467) → (285, 477) | 3 |

Les trois serveurs forment un banc au centre de la table, en diagonale descendante vers la droite
(environ 25°), face aux deux batteurs. Un serveur compte un coup quand la bille le touche à au
moins 250 mm/s de vitesse normale. Les 7 à 8 mm entre deux serveurs sont trop étroits pour la bille,
et une bille qui tombe sur le haut du banc glisse jusqu'à son extrémité basse, côté DNS.

### Couloirs du bas

| Élément | Forme | Rayon |
| --- | --- | --- |
| Guide gauche | (44, 700) → (44, 840) → (138, 948) | 4 |
| Guide droit | (442, 700) → (442, 840) → (348, 948) | 4 |
| Couloir de sortie gauche | capteur de centre (22, 820), rayon 14 | — |
| Couloir de retour gauche | capteur de centre (64, 820), rayon 14 | — |
| Couloir de retour droit | capteur de centre (422, 820), rayon 14 | — |
| Couloir de sortie droit | capteur de centre (464, 820), rayon 14 | — |
| Rollback (kickback) | capteur de centre (22, 900), rayon 14, dans le couloir de sortie gauche | — |

Les couloirs de retour ramènent la bille sur le batteur de leur côté ; les couloirs de sortie
mènent au bas de la table, où la bille est perdue.

### Lance-pierres

| Lance-pierres | Sommets | Face active | Rayon |
| --- | --- | --- | --- |
| Gauche | A (84, 740), B (84, 830), C (128, 878) | A → C | 5 |
| Droit | A (402, 740), B (402, 830), C (358, 878) | A → C | 5 |

Les trois côtés sont des capsules de caoutchouc. Touchée à au moins 150 mm/s de vitesse normale, la
face active **pousse** la bille de 1 000 mm/s supplémentaires le long de sa normale, tournée vers le
centre de la table.

### Batteurs

| Réglage | Batteur gauche | Batteur droit |
| --- | --- | --- |
| Pivot | (147, 960) | (339, 960) |
| Angle au repos | 30° | 150° |
| Angle levé | −28° | 208° |

- Longueur du pivot au bout : 76 mm. Rayon 12 mm au pivot, 6 mm au bout, variant linéairement.
- Le batteur monte à 30 rad/s tant que son bouton est enfoncé et redescend à 20 rad/s quand il est
  relâché : la course complète de 58° dure environ 34 ms à la montée et 51 ms à la descente.
- Au repos, 48 mm séparent les bouts des deux batteurs : la bille peut passer entre eux.
- La vitesse de la surface du batteur au point de contact s'ajoute au rebond : c'est elle qui
  propulse la bille.

### Lanceur

- Tant que le bouton du lanceur est enfoncé, le ressort se comprime de 0 à 1 en 1 s, puis reste à 1.
- Au relâchement, si la bille repose sur la tête du lanceur (centre dans le couloir, `y ≥ 990`),
  elle part vers le fond à `800 + 2 600 × compression` mm/s. Sinon le relâchement ne fait rien.
- Il faut une compression d'environ 0,2 pour franchir la porte du lanceur ; à pleine compression
  (3 400 mm/s), la bille fait le tour de l'arche et bute sur la porte de l'orbite.

## Scores

| Élément | Points |
| --- | --- |
| Pare-feu | 1 000 |
| Lance-pierres | 100 |
| Couloir du haut (P, W ou N) | 2 500 |
| Port qui tombe | 5 000 |
| Banc de ports complet | 25 000 |
| Patch | 3 000 |
| Serveur | 3 000 |
| Tour de spinner | 250 |
| Orbite | 10 000 |
| Backdoor | 15 000 |
| Couloir de retour | 1 000 |
| Couloir de sortie | 5 000 |

Le spinner fait `floor(vitesse / 400)` tours, au plus 12, quand la bille le traverse.

## Déroulement d'une partie

- Une partie se joue avec **3 billes**. La bille 1 attend sur le lanceur dès le début.
- Une bille est **perdue** quand elle sort par le bas de la table. Suit une pause de 2 s (décompte du
  bonus), pendant laquelle les batteurs ne répondent plus ; puis la bille suivante est posée sur le
  lanceur.
- Après la perte de la dernière bille, la partie est **terminée**.

## Règles

### Rangs et intrusions

Le joueur commence **Script kiddie**. Chaque intrusion réussie le fait monter d'un rang :

| Rang | Atteint après |
| --- | --- |
| Script kiddie | début de partie |
| Bidouilleur | 1re intrusion |
| Hacker | 2e intrusion |
| Pirate | 3e intrusion |
| Élite | 4e intrusion |
| Root | 5e intrusion |

Les intrusions s'enchaînent dans cet ordre ; une seule est en cours à la fois. Chacune est une
**mission en étapes** : une suite de cibles à atteindre dans l'ordre, une cible par étape. La cible
de l'étape en cours **clignote** sur la table, le panneau latéral la nomme et une **barre de
progression**, au milieu du plateau, suit l'avancée de l'intrusion.

| # | Intrusion | Étapes, dans l'ordre | Récompense |
| --- | --- | --- | --- |
| 1 | Reconnaissance | couloir W, FW-3, serveur WEB, port :80, tunnel | 25 000 |
| 2 | Scan de ports | port :22, serveur DNS, port :80, couloir P, port :443, tunnel | 50 000 |
| 3 | Force brute | FW-1, serveur DB, FW-2, patch A, FW-3, backdoor | 75 000 |
| 4 | Tunnel | patch A, tunnel, couloir N, serveur WEB, patch B, tunnel, port :22 | 100 000 |
| 5 | Backdoor | port :443, serveur DB, patch B, tunnel, couloir W, serveur DNS, FW-2, backdoor | 150 000 |

Les intrusions comptent 5, 6, 6, 7 et 8 étapes, soit 32 étapes par réseau ; deux étapes qui se
suivent ne visent jamais la même cible.

- Une cible est atteinte quand la bille touche ce pare-feu, fait tomber ce port, touche ce patch ou
  ce serveur, traverse ce couloir du haut, fait une orbite (le tunnel) ou se loge dans la backdoor.
  Seule la cible de l'étape en cours fait avancer l'intrusion ; atteindre une autre cible ne fait
  que rapporter ses points habituels.
- Chaque étape réussie avant la dernière rapporte **5 000** points, doublés à chaque nouveau réseau
  comme les récompenses. La dernière étape réussit l'intrusion : récompense, 10 000 de bonus et
  nouveau rang.
- Quand l'étape qui devient courante vise un port déjà tombé, le banc des ports se relève 1 s plus
  tard (sauf si sa remise en place est déjà prévue), pour que la cible redevienne atteignable.

Après la 5e intrusion, le joueur reste Root et un **nouveau réseau** commence : les intrusions
reprennent à la 1re avec des récompenses doublées à chaque nouveau réseau (récompense × 2 à la
puissance du numéro de réseau moins 1). L'étape en cours est conservée d'une bille à l'autre.

### Multiplicateur de bonus

- Passer dans un couloir du haut l'allume. Les trois allumés font monter le multiplicateur de bonus
  d'un cran (au plus ×5) et les éteignent.
- Chaque appui sur un bouton de batteur décale les couloirs allumés d'un cran vers ce côté (le
  couloir N passe en P vers la gauche, et inversement), pour viser le couloir manquant.
- Le multiplicateur revient à ×1 à chaque nouvelle bille ; les couloirs allumés, eux, restent
  allumés.

### Bonus de fin de bille

Pendant la bille, le bonus accumule :

| Action | Bonus |
| --- | --- |
| Pare-feu | 100 |
| Couloir du haut | 500 |
| Port | 1 000 |
| Orbite | 2 000 |
| Backdoor | 5 000 |
| Intrusion réussie | 10 000 |

À la perte de la bille, le score gagne `bonus × multiplicateur`, puis le bonus repart de zéro.
Pendant un tilt, le bonus ne cumule plus et il est perdu à la perte de la bille.

### Tir d'adresse

À chaque nouvelle bille (début de partie, bille suivante ou bille rejouée), un couloir du haut tiré
au sort clignote. Si le premier couloir du haut traversé est celui-là, le tir d'adresse rapporte
50 000. La chance est perdue dès qu'un autre couloir est traversé ou 5 s après la première sortie de
la bille du couloir du lanceur : un lancer trop faible qui retombe sur le lanceur ne consomme rien.
Une bille rendue par le bouclier ne tire pas de nouveau couloir.

### Bouclier (sauvegarde de bille)

Pendant les 10 s qui suivent la première sortie de la bille du couloir du lanceur, une bille perdue
est rendue : elle revient sur le lanceur sans compter comme perdue, avec le même numéro. Le bouclier
ne sert qu'une fois par bille et n'agit pas pendant un tilt.

### Rollback (kickback)

- Le rollback est allumé en début de partie.
- Une bille qui passe sur son capteur pendant qu'il est allumé est renvoyée vers le fond à
  2 600 mm/s, et le rollback s'éteint.
- Toucher les deux patchs le rallume ; les patchs sont alors remis à zéro.
- Le rollback et les patchs touchés restent acquis d'une bille à l'autre. Le rollback n'agit pas
  pendant un tilt.

### Bille supplémentaire

Réussir l'intrusion « Force brute » allume la bille supplémentaire à la backdoor. La prochaine
capture par la backdoor la donne : à la perte de la bille en cours, le joueur rejoue une bille avec
le même numéro au lieu de passer à la suivante. Une seule bille supplémentaire peut être en
réserve.

### Tilt

- Secouer la table pousse la bille de 150 mm/s vers la gauche, la droite ou le fond, selon le
  côté secoué.
- Chaque secousse compte un avertissement, et un avertissement s'efface après 4 s sans secousse.
  Une secousse donnée avec 2 avertissements en cours déclenche le **tilt**.
- Pendant un tilt, les batteurs ne répondent plus, les éléments ne rapportent plus rien, aucune
  règle ne progresse et le bonus de la bille est perdu. Le tilt et les avertissements prennent fin
  avec la perte de la bille.
- Au clavier, les secousses sont sur les touches à la position de X (vers la gauche), du point
  (vers la droite) et de la flèche haut (vers le fond) ; au doigt, le bouton « Secouer » pousse
  vers le fond.

## Apparence

La table est vue en 3D, en plongée depuis le joueur. Tout est construit en géométrie et l'habillage
du plateau est peint à la volée : aucun fichier image.

### Couleurs

| Rôle | Couleur |
| --- | --- |
| Fond de page | `#05080a` |
| Plateau (circuit imprimé) | `#06140f` |
| Pistes de cuivre | `#b87333` |
| Sérigraphie (inscriptions) | `#d8ffe8` |
| Pare-feu, inserts de patchs et des couloirs du bas | vert néon `#39ff88` |
| Couloirs du haut, orbite, spinner | cyan `#19e3ff` |
| Ports | ambre `#ffb000` |
| Serveurs | violet `#b46bff` |
| Couloirs de sortie, rollback | magenta `#ff2bd6` |
| Multiplicateur (×2 à ×5) | cyan `#19e3ff` |
| Barre de progression de l'intrusion | vert néon `#39ff88` |
| Bille supplémentaire | ambre `#ffb000` |
| Bouclier | vert néon `#39ff88` |
| Backdoor | rouge `#ff4b3e` |
| Caoutchoucs (lance-pierres, batteurs) | blanc cassé `#f2f2ea` |
| Rails, guides, anneaux, bille | chrome |
| Caisse | noir `#0b0f0d` bordé de vert néon |

### Hauteurs

| Pièce | Hauteur au-dessus du plateau |
| --- | --- |
| Caisse (de −30 à 550 mm en `x`, de −30 à 1 090 mm en `y`) | 90 mm, 30 mm à l'avant pour laisser voir les batteurs |
| Rails, guides, arche, couloirs | 30 mm |
| Pare-feu (socle 20 mm, anneau, chapeau lumineux) | 50 mm |
| Lance-pierres | 30 mm |
| Ports et patchs | 30 mm (un port tombé s'enfonce sous le plateau) |
| Batteurs | 25 mm |
| Bille | centre à 13,5 mm |

La tête du lanceur recule de 40 mm × la compression ; la bille posée dessus recule avec elle.

### Inscriptions et inserts

| Élément | Inscription | Position |
| --- | --- | --- |
| Logo | PWNBALL | centré en (243, 640) |
| Couloirs du haut | P, W, N | sous chaque couloir, en (200, 175), (250, 175), (300, 175) |
| Ports | `:22`, `:80`, `:443` | devant chaque port, en (417, 470), (417, 510), (417, 550) |
| Backdoor | BACKDOOR | sous le trou, en (98, 385) |
| Orbite | TUNNEL | sous l'entrée de l'orbite, à la verticale, en (23, 510) |
| Patchs | PATCH | entre les deux patchs, en (36, 630) |
| Serveurs | DB, WEB, DNS | 40 mm devant chaque serveur, dans l'axe de sa face |
| Rollback | ROLLBACK | dans le couloir de sortie gauche, à la verticale, en (22, 950) |
| Pare-feu | FW-1, FW-2, FW-3 | 36 mm sous chaque pare-feu |
| Multiplicateur | ×2, ×3, ×4, ×5 | 18 mm sous leurs inserts en (213, 850), (233, 850), (253, 850), (273, 850) |
| Bille supplémentaire | EXTRA | 18 mm sous son insert en (140, 300) |
| Bouclier | BOUCLIER | 18 mm sous son insert en (243, 905) |
| Barre de progression | INTRUSION | centrée en (243, 555), au-dessus de la barre |

Un insert lumineux est posé sous chaque capteur (disque de 10 mm de rayon) et devant chaque cible
(flèche) ; s'y ajoutent l'anneau de la backdoor, une flèche devant l'entrée de l'orbite, une flèche
dans le couloir du lanceur, et les disques du multiplicateur, de la bille supplémentaire et du
bouclier.

### Mission en cours

- **Cible qui clignote** : l'élément visé par l'étape en cours clignote, 15 ticks allumé puis 15
  éteint (plus lentement que le tir d'adresse) : le capuchon du pare-feu, le bloc du port, le
  patch, le serveur, l'insert du couloir du haut, la flèche de l'orbite et la lame du spinner pour
  le tunnel, l'anneau de la backdoor. La pulsation de la backdoor qui tient la bille, le
  clignotement du banc complet et celui du tir d'adresse passent avant.
- **Barre de progression** : un segment par étape de l'intrusion la plus longue, soit 8 segments de
  18 × 12 mm espacés de 22 mm, centrés en (243, 575), au-dessus du logo. Pour l'intrusion en cours,
  les segments des étapes réussies sont allumés, celui de l'étape en cours clignote au rythme de sa
  cible, ceux des étapes restantes luisent faiblement (20 %) et les segments en trop s'effacent,
  sans lueur et presque transparents sur leur emplacement peint : la barre montre d'un coup d'œil combien d'étapes compte l'intrusion et combien il en
  reste. Quand une intrusion est réussie, ses segments clignotent ensemble 4 fois (8 ticks allumés,
  8 éteints), puis la barre suit l'intrusion suivante.
