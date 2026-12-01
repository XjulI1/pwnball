# Tasks

## 1. Référence

- [x] 1.1 Mettre à jour `docs/jeu.md` (frottement des appuis, serveurs, points, intrusions en étapes, récompense des étapes, banc relevé pour un port visé, cible qui clignote, barre d'un segment par étape et inscription INTRUSION, entrée de l'orbite) et `README.md` ; vérifier que les valeurs sont celles des specs.

## 2. Banc de serveurs et physique (`playfield-elements`, `scoring`, `table-layout`, `ball-physics`, `flippers`)

- [x] 2.1 Écrire les tests : positions des trois serveurs, serveur WEB touché par en dessous, bille lâchée sur le banc qui glisse par son bout bas, 3 000 points par serveur, bille posée près du sommet d'un guide qui roule.
- [x] 2.2 Ajouter les serveurs à `layout.ts`, `table.ts`, `substep.ts` et `scoring.ts`, et supprimer le frottement des appuis dans `contact.ts` ; déplacer les départs des tests de chute libre et de frottement qui croisent le banc, viser la moitié haute pour le tir depuis le berceau, observer le lancer plein jusqu'au retour sur la table ; vérifier que toute la suite du moteur passe, avec la partie automatique de 10 minutes sur plusieurs suites de graines.

## 3. Intrusions en étapes (`intrusions-and-ranks`)

- [x] 3.1 Écrire les tests : partie neuve sur le couloir W, liste des étapes (5 à 8), jamais deux fois la même cible de suite, Reconnaissance réussie par ses cinq étapes, cible dans le désordre et autre pare-feu sans effet, chaque intrusion réussie par ses étapes, étape conservée d'une bille à l'autre, événement et 5 000 points par étape (10 000 au réseau 2), banc relevé 1 s plus tard pour un port visé déjà tombé et pas pour un port debout, Root et deuxième réseau ; mettre à jour les tests de la bille supplémentaire et du bonus.
- [x] 3.2 Implémenter `MissionTarget` (avec serveurs et couloirs), les étapes du catalogue, `MAX_STEPS`, `hitsTarget`, `missionTarget`, l'avancée par étape et le banc relevé ; vérifier que les tests 3.1 et toute la suite du moteur passent.

## 4. Lampes et habillage (`lamp-effects`, `table-rendering`)

- [x] 4.1 Écrire les tests : partie neuve (couloir W, segment 1 en cours, segments 2 à 5 faibles), port, serveur, couloir, tunnel et backdoor visés qui clignotent 15 ticks sur 15, priorité de la backdoor occupée et du banc complet, segments réussis, en cours, restants et éteints, huit segments pour Backdoor, clignotement des segments de l'intrusion réussie puis intrusion suivante, segments et inscriptions INTRUSION, DB, WEB et DNS dans la mise en page, serveurs en relief.
- [x] 4.2 Implémenter les lampes `server:*` et `progress:1` à `progress:8`, le clignotement de la cible et de la barre, l'insert `segment`, les serveurs en relief et leurs inscriptions ; vérifier que les tests 4.1, ceux des lampes et ceux des pièces passent.

## 5. Panneau et sons (`side-panel`, `sound-effects`)

- [x] 5.1 Écrire les tests : mission avec étape et cible (partie neuve, réseau 2), étapes réussies et totales dans les données du panneau, barre d'un segment par étape dans le panneau latéral, libellés de toutes les cibles, messages « Étape 1 / 3 » et « Serveur DNS piraté », sons de l'étape et du serveur.
- [x] 5.2 Implémenter `mission.ts`, `messages.ts`, `session.ts`, `SidePanel.vue` et `audio/cues.ts` ; vérifier que les tests 5.1 passent.

## 6. Entrée du tunnel (`table-layout`)

- [x] 6.1 Écrire le test : depuis le berceau du batteur droit, au moins 8 durées de relâchement sur 35 (10 à 44 ticks) mènent à une orbite ; vérifier qu'il échoue avec l'entrée en `y = 560`.
- [x] 6.2 Remonter le bas du guide de l'orbite en `y = 460`, placer l'inscription TUNNEL sous l'entrée, mettre à jour `docs/jeu.md` et `TODO.md` ; vérifier que le test 6.1, ceux de la table et la partie automatique de 10 minutes passent.

## 7. Vérification

- [x] 7.1 Lancer `pnpm lint`, `pnpm type-check`, `pnpm test` et `pnpm build`.
- [x] 7.2 Vérifier dans le navigateur intégré : serveurs et leurs inscriptions, cible qui clignote, barre d'un segment par étape au milieu du plateau, mission et barre du panneau, sans erreur dans la console ; noter dans `TODO.md` les réglages à éprouver en jouant.
