# Tasks

## 1. Stockage protégé (`browser-storage`)

- [x] 1.1 Écrire les tests de `src/storage/localStore.ts` : aller-retour JSON, clé absente, valeur illisible, stockage bloqué (lecture absente, écriture en échec sans erreur), stockage plein, préfixe `pwnball:` ; puis ceux de `soundPreference.ts` (son actif par défaut, choix conservé, valeur corrompue).
- [x] 1.2 Implémenter `localStore.ts` et `soundPreference.ts` ; vérifier que les tests 1.1 passent.

## 2. Catalogue et programmation (`sound-effects`)

- [x] 2.1 Écrire les tests de `notes.ts`, `schedule.ts` et `catalog.ts` : fréquences de référence, placement des notes et des salves dans le temps, durée d'une séquence, un son pour chaque `SoundId`, sons de table de moins de 0,4 s, jingles de moins de 2 s, multiplicateur de plus en plus aigu, cliquetis du spinner et du bonus selon le cran.
- [x] 2.2 Implémenter `notes.ts`, `schedule.ts` et `catalog.ts` avec des sons originaux ; vérifier que les tests 2.1 passent.

## 3. Correspondance des événements (`sound-effects`)

- [x] 3.1 Écrire les tests de `cues.ts` : un son par événement sonore, événements silencieux, ordre des sons, crans du multiplicateur, du spinner (au plus 12) et du bonus (au plus 20), volume des chocs entre plancher et plafond, un seul clic de choc tous les 3 ticks, mémoire remise à zéro.
- [x] 3.2 Implémenter `src/audio/cues.ts` ; vérifier que les tests 3.1 passent.

## 4. Moteur Web Audio

- [x] 4.1 Écrire les tests de `soundEngine.ts` avec un faux contexte : rien avant `unlock`, oscillateurs et salves créés pour un son, sourdine par le gain principal, suspension et reprise, absence de Web Audio sans erreur.
- [x] 4.2 Implémenter `src/audio/soundEngine.ts` ; vérifier que les tests 4.1 passent.

## 5. Branchement (`sound-settings`, `side-panel`, `keyboard-controls`)

- [x] 5.1 Écrire les tests de `useSound` avec un faux moteur et une fausse session : déverrouillage au premier geste, touche M par caractère (et pas les autres touches ni les répétitions), préférence lue et écrite, sons joués pour les événements publiés, jingle au montage, suspension en pause et reprise, arrêt au démontage.
- [x] 5.2 Implémenter `useSound.ts`, créer le moteur une fois dans `App.vue`, le passer à `GameScreen`, et afficher le bouton du son dans le panneau ; mettre à jour les tests du panneau et des écrans ; vérifier que `pnpm test` passe.

## 6. Vérification

- [x] 6.1 Vérifier que `pnpm lint`, `pnpm type-check`, `pnpm test` et `pnpm build` passent et que `dist/` ne contient aucun fichier audio ; contrôler dans le navigateur intégré que le contexte audio démarre au premier geste, que M et le bouton du son basculent « Son » et « Muet », que le choix survit à un rechargement et qu'aucune erreur n'apparaît dans la console. Noter dans `TODO.md` l'écoute à faire sur un vrai appareil.
