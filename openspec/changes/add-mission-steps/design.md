# Design

## Context

Voir `proposal.md`. Avant ce change, une intrusion était `{ name, goal, reward, advancedBy(event) }`
et `RulesState.progress` comptait les événements qui correspondaient. Les lampes de la scène se
calculent à partir de l'état et d'un tableau d'événements récents (`LampBoard`) ; chaque élément
visible (capuchon de pare-feu, bloc de port, patch, insert de couloir, flèche de l'orbite, lame du
spinner, anneau de la backdoor) porte le matériau de sa lampe, donc faire clignoter une lampe fait
clignoter l'objet.

## Goals / Non-Goals

**Goals:**

- Garder la forme de l'état (`intrusion`, `progress` qui compte désormais les étapes réussies) :
  l'état reste sérialisable et les règles communes ne changent pas.
- Une seule source de vérité pour la cible de l'étape : le catalogue du moteur, lu par la scène et
  par l'interface.
- Assez de cibles différentes pour des missions de 5 à 8 étapes sans répéter la même cible deux
  fois de suite.

**Non-Goals:**

- Plusieurs cibles possibles pour une même étape.

## Decisions

### Une étape est une cible typée

`MissionTarget = { kind: 'bumper' | 'port' | 'patch' | 'server' | 'lane'; id } | { kind: 'orbit' } |
{ kind: 'backdoor' }`, et une intrusion devient `{ name, reward, steps: MissionTarget[] }`. Une
fonction pure `hitsTarget(event, target)` dit si un événement atteint la cible (`bumperHit`,
`portDropped`, `patchHit`, `serverHit`, `laneEntered`, `orbitCompleted`, `saucerCaptured`).
`missionTarget(rules)` renvoie la cible en cours et `MAX_STEPS` le nombre d'étapes de l'intrusion
la plus longue. Les libellés (« Port :80 », « Serveur DNS », « Tunnel »…) restent dans l'interface.

Alternative écartée : garder `advancedBy` par étape. Le moteur, la scène et l'interface ont besoin
de savoir *quoi* est visé, pas seulement si un événement compte.

### Un banc de serveurs au centre

Avec les seules cibles existantes, des missions de 5 à 8 étapes répéteraient sans cesse les mêmes
tirs. Trois cibles fixes, DB, WEB et DNS, forment un banc au centre, là où arrive le tir le plus
naturel depuis les batteurs. Le banc est en diagonale (environ 25°, descendant vers la droite) :
une bille qui tombe dessus glisse jusqu'à son bout bas au lieu de s'y poser, ce qui arriverait sur
un banc horizontal, que la pente pousse droit dedans. Les 7 à 8 mm entre deux serveurs sont trop
étroits pour la bille. Les trajectoires des tirs vers le tunnel, la backdoor, les ports et les
patchs passent à côté du banc, et l'éjection de la backdoor le contourne.

Les couloirs du haut deviennent aussi des cibles d'étape : ce sont des tirs différents (par
l'orbite ou le lanceur) et leurs lampes existent déjà.

### Étapes intermédiaires et dernière étape

Une étape intermédiaire émet `missionStep { intrusion, step, steps, reward }` (`step` = étapes
réussies) et rapporte 5 000 × 2^(réseau − 1) points, source `step:<n° d'intrusion>`. La dernière
étape n'émet pas `missionStep` mais `intrusionCompleted`, comme avant : le fil n'annonce pas deux
fois la même réussite.

### Port tombé visé par l'étape

Quand une étape devient courante (étape suivante, intrusion suivante, nouveau réseau) et vise un
port tombé sans remise en place déjà prévue, le moteur programme la remise en place du banc dans
1 s (`portsResetTicks`), par le même mécanisme qu'un banc complet. Relever le banc tout de suite
risquerait de faire apparaître un port sous la bille, qui vient justement de toucher le banc.

### Clignotement de la cible

`lampLevel` fait clignoter (15 ticks allumé, 15 éteint) les lampes de la cible en cours : un
pare-feu, un port, un patch, un serveur, un couloir du haut, `orbit` et `spinner` pour le tunnel,
`backdoor`. La pulsation de la backdoor qui tient la bille, le clignotement du banc complet et celui
du tir d'adresse gardent la priorité. Plus lent que le tir d'adresse (10 ticks), le clignotement de
la cible ne se confond pas avec lui.

### Une barre d'un segment par étape

Une barre à 12 segments remplie au prorata (4 segments par étape sur 3, 3 sur 4) ne disait pas
combien d'étapes compte une mission. La barre a désormais un segment par étape de l'intrusion la
plus longue (`MAX_STEPS` = 8, lampes `progress:1` à `progress:8`). Pour l'intrusion en cours, le
segment `i` vaut 1 si `i ≤ étapes réussies`, clignote au rythme de la cible si c'est l'étape en
cours, vaut 0,2 s'il reste à faire et 0 au-delà du nombre d'étapes. Pour qu'un segment à 0 se
distingue d'une étape restante, les segments n'ont pas la lueur au repos des autres lampes, leur
couleur de base est presque noire et un segment à 0 devient presque transparent sur son emplacement
peint. Sur `intrusionCompleted`, le
tableau des lampes retient le tick et le nombre d'étapes de l'intrusion réussie : ses segments
clignotent ensemble (4 fois 8 ticks), puis la barre montre l'intrusion suivante. Le type d'insert
`segment` (18 × 12 mm, espacés de 22 mm) est centré au-dessus du logo à `y = 575` ; l'inscription
INTRUSION est peinte au-dessus.

### Une bille qui repose roule

`resolveContact` applique le frottement de Coulomb (0,1) à chaque contact, y compris quand la bille
ne fait que reposer contre un obstacle (approche sous 30 mm/s). Sans rotation de la bille dans le
modèle, ce frottement de glissement la retenait en équilibre sur un sommet arrondi tant que la pente
locale restait sous 5,7°, alors qu'une vraie bille roule. Le frottement ne s'applique plus qu'aux
chocs ; un appui laisse la bille rouler. Les rebonds, la frappe des batteurs, le berceau (tenu par
la géométrie) et les réglages éprouvés (tunnel, partie automatique) restent valables.

### Panneau

`missionOf` ajoute la cible : « Réseau 2 · Scan de ports · 1 / 6 · Serveur DNS ». `PanelData`
reçoit `missionSteps` (`{ done, total }`), affiché sous la mission dans le panneau latéral en autant
de segments que d'étapes : réussies, en cours (qui pulse), restantes. Le bandeau du téléphone, déjà
serré, ne la montre pas : la barre du plateau suffit.

## Risks / Trade-offs

- [Missions plus longues : une partie de 3 billes peut ne pas finir le premier réseau] → c'est
  voulu, les intrusions sont des objectifs sur plusieurs billes ; la difficulté est à éprouver en
  jouant (`TODO.md`).
- [Le banc de serveurs bloque le tir droit vers FW-3] → FW-3 reste atteignable par les couloirs du
  haut et les rebonds entre pare-feu, comme FW-1 et FW-2.
- [Le frottement des appuis change toute la physique] → toute la suite du moteur passe sans
  changement de valeur attendue, et la partie automatique de 10 minutes passe sur cinq suites de
  graines.
