# Design

## Context

Le moteur émet déjà tout ce dont les règles ont besoin (couloirs, pare-feu, ports, orbite, backdoor,
patchs, sortie du couloir du lanceur, perte de bille), la scène tient un tableau de lampes et le
panneau a des emplacements pour le rang et l'intrusion. Les règles sont décrites dans `docs/jeu.md`
et les exigences dans `specs/`. Ce document dit comment les brancher sans casser le déterminisme ni
la pureté du moteur.

Points laissés ouverts par `docs/jeu.md` et tranchés ici (le document est mis à jour) :

- la bille rejouée garde son numéro ;
- le délai du tir d'adresse et la durée du bouclier partent de la première sortie du couloir du
  lanceur de la bille, pas de l'appui sur le lanceur (un lancer trop faible ne consomme rien) ;
- une bille rendue par le bouclier ne tire pas de nouveau couloir d'adresse ;
- les couloirs allumés, le rollback et les patchs marqués survivent à la perte de la bille ; le
  bonus, le multiplicateur, le tilt, les avertissements, le bouclier et le tir d'adresse non ;
- pendant un tilt, plus rien ne progresse : ni points, ni bonus, ni intrusion, ni couloirs.

## Goals / Non-Goals

**Goals :**

- Des règles pures, sérialisées dans `GameState.rules`, testées en TDD à travers `tick`.
- Un seul point d'entrée par tick pour les règles, après la physique, qui insère ses événements
  juste après l'événement qui les déclenche.
- Les points des règles passent par le même `awardPoints`, ce qui coupe tout pendant un tilt.

**Non-Goals :**

- Pas de multibille, de mode chronométré ni de jackpot.
- Pas de secousse par le mouvement du téléphone.
- Pas de réglage de la physique.

## Decisions

### État des règles

```ts
type RulesState = {
  rank: number                // 0 Script kiddie … 5 Root
  network: number             // 1, 2, …
  intrusion: number           // 0 Reconnaissance … 4 Backdoor
  progress: number
  litLanes: Record<TopLaneId, boolean>
  multiplier: number          // 1 à 5
  bonus: number
  skillLane: TopLaneId | null // null quand la chance est jouée ou perdue
  skillTicksLeft: number | null  // null avant la sortie du couloir du lanceur
  shieldTicksLeft: number | null // null avant la sortie, 0 consommé ou expiré
  rollbackLit: boolean
  patches: Record<PatchId, boolean>
  extraBallLit: boolean
  extraBalls: number          // 0 ou 1
  warnings: number
  warningTicks: number        // ticks depuis la dernière secousse ou le dernier effacement
  tilted: boolean
}
```

Les tables (noms et objectifs des intrusions, récompenses, rangs, valeurs du bonus, délais) sont
dans `src/engine/rules/catalog.ts`, recopiées de `docs/jeu.md`.

### Arborescence

```
src/engine/rules/
  catalog.ts      intrusions, récompenses, rangs, bonus, délais
  state.ts        état initial des règles, remise à neuf pour une bille
  tilt.ts         secousse, avertissements, effacement, tilt
  lanes.ts        couloirs allumés, décalage, multiplicateur
  intrusions.ts   progression, réussite, rang, réseau
  skillShot.ts    tirage, délai, récompense
  ballSave.ts     activation et sauvetage
  rollback.ts     renvoi et rallumage
  extraBall.ts    allumage, gain
  apply.ts        applyRules(state, events) : réaction aux événements d'un tick
```

### Place des règles dans un tick

1. Copie, `tickCount`, `gameOver` figé, remise en place des ports.
2. `ballLost` : fin de bille ; à son terme, bille rejouée (réserve) ou suivante, remise à neuf des
   règles de la bille et tirage du couloir d'adresse.
3. `playing` : effacement des avertissements, puis secousse de l'entrée (poussée, avertissement ou
   tilt). Les boutons des batteurs sont neutralisés pendant un tilt avant d'en tirer les événements.
4. Décalage des couloirs sur chaque événement de montée d'un batteur.
5. Lanceur, tenue de la backdoor, sous-pas. À la perte de la bille, `checkBallLost` consulte le
   bouclier : actif et sans tilt, il remet la bille sur le lanceur avec `ballSaved` au lieu de
   `ballLost`.
6. `applyRules` parcourt les événements du tick et renvoie la liste enrichie, chaque événement de
   règle juste après son déclencheur : progression et réussite des intrusions (`intrusionCompleted`,
   `rankReached`, `networkStarted`), couloirs et multiplicateur (`laneLit`, `multiplierRaised`),
   bonus, tir d'adresse (`skillShotMade`), bouclier (activation à `shooterLaneExited`), rollback
   (`rollbackFired`, qui fixe la vitesse de la bille à (0, −2 600), `rollbackLit`), bille
   supplémentaire (`extraBallLit`, `extraBallWon`), décompte (`bonusCounted` à `ballLost`).
   Pendant un tilt, seul `ballLost` est traité, sans décompte.
7. Décompte des délais du tir d'adresse et du bouclier.
8. `awardPoints` : les événements de règle portent leurs points (`intrusionCompleted.reward`,
   `skillShotMade.points`, `bonusCounted.points`) et sont convertis en `pointsAwarded` comme les
   autres ; pendant un tilt, aucun point.

Le renvoi du rollback agit à la fin du tick où la bille entre dans le capteur : la bille a parcouru
au plus un tick de plus (moins de 30 mm à la vitesse d'un couloir de sortie), loin de la ligne de
perte, 174 mm plus bas.

Alternative écartée : **règles dans les sous-pas**. Elles se mêleraient à la physique, multiplieraient
les points d'entrée et rendraient l'ordre des événements plus difficile à garantir.

### Entrée et secousse

`GameInput` gagne `nudge?: 'left' | 'right' | 'up' | null`, facultatif pour ne rien changer aux
appels existants. La poussée est de 150 mm/s ; la bille tenue par la backdoor n'est pas poussée,
mais la secousse compte. Côté interface, `controls.nudge(direction)` mémorise une secousse que
`input()` rend une seule fois.

### Lampes et habillage

`LampId` gagne `multiplier:2` à `multiplier:5`, `extraBall` et `shield`. `lampLevel` prend le plus
grand du flash d'événement et du niveau des règles (lu dans `state.rules`), sauf le couloir du tir
d'adresse qui clignote. `artLayout` ajoute les inserts ×2 à ×5 en (213, 850), (233, 850),
(253, 850), (273, 850), EXTRA en (140, 300) et BOUCLIER en (243, 905), avec leurs inscriptions.

### Interface

- `messages.ts` reçoit les textes des événements de règle.
- `hint.ts` ajoute « TILT » et « Bouclier actif ».
- La session calcule `rank` et `mission` dans `PanelData` ; `GameScreen` les passe au panneau.
- `keyboard.ts` distingue les touches de secousse (`nudgeFor(code)`), traitées au premier appui
  seulement.
- `TouchLayer` ajoute le bouton « Secouer », à gauche, visible quand la bille roule.

## Risks / Trade-offs

- [Tests existants] L'état initial et l'entrée du tick changent → mise à jour des tests qui
  comparent l'état complet ; la partie automatique, le déterminisme et la performance doivent
  passer sans autre changement.
- [Bouclier trop généreux] 10 s rendent la première bille facile → valeur dans `catalog.ts`, à
  revoir avec le réglage de la physique.
- [Décalage involontaire des couloirs] Chaque battement décale les couloirs, ce qui peut agacer →
  conforme au genre ; à revoir au jeu.
- [Tilt au doigt] Un seul bouton (vers le fond) au doigt → suffisant pour sauver une bille ; les
  secousses latérales restent au clavier.
