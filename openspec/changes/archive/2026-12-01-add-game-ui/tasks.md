# Tasks

## 1. Mise en place

- [x] 1.1 Ajouter le plugin `@tailwindcss/vite` à `vite.config.ts`, écrire `src/style.css` (Tailwind, `@theme` de la palette, composants `.btn`, `.btn-primary`, `.btn-ghost`, `.panel-card`, `.overlay`, base plein écran) et `src/theme.ts`, mettre la couleur de `theme-color` dans `index.html`, et ajouter le projet Vitest `ui` (happy-dom, `src/game/**/*.test.ts` et `src/ui/**/*.test.ts`) ; vérifier que `pnpm build`, `pnpm type-check` et `pnpm test` passent.

## 2. Contrôles (`keyboard-controls`, `touch-controls`)

- [x] 2.1 Déplacer `src/preview/keyboard.ts` et ses tests vers `src/game/`, ajouter `Escape` à la pause et un test pour chaque touche de jeu, la touche inconnue, deux touches pour un même batteur et le relâchement général.
- [x] 2.2 Écrire les tests de `touch.ts` : deux pouces, doigt levé, doigt annulé, côté gardé par un doigt qui glisse, deux doigts du même côté.
- [x] 2.3 Implémenter `src/game/touch.ts` ; vérifier que les tests 2.2 passent.
- [x] 2.4 Écrire les tests de `controls.ts` : clavier et doigt réunis, mode de la dernière commande, relâchement général.
- [x] 2.5 Implémenter `src/game/controls.ts` ; vérifier que les tests 2.4 passent.

## 3. Messages, consigne et placement (`side-panel`)

- [x] 3.1 Écrire les tests de `messages.ts` : texte de chaque événement marquant, absence de message pour les pare-feu, lance-pierres, chocs et couloirs du bas, points rattachés (port fermé +5 000, banc complet +25 000 après « Port 443 fermé »), quatre messages au plus, le plus récent en premier.
- [x] 3.2 Implémenter `src/game/messages.ts` ; vérifier que les tests 3.1 passent.
- [x] 3.3 Écrire les tests de `hint.ts` (bille sur le lanceur au clavier et au doigt, fin de bille, bille qui roule) et de `layout.ts` (1 280 × 800, 390 × 844, 844 × 390).
- [x] 3.4 Implémenter `src/game/hint.ts` et `src/game/layout.ts` ; vérifier que les tests 3.3 passent.

## 4. Session de jeu (`game-session`, `pause`)

- [x] 4.1 Ajouter à `createTableFeed` le rappel facultatif `onFrame` avec un test dans `src/scene/feed.test.ts`.
- [x] 4.2 Écrire les tests de la session avec une horloge et une minuterie simulées : graines différentes et tick 0, boutons réunis transmis au tick suivant, mode de la dernière commande, abonnés et désinscription, panneau publié seulement quand il change, pause sans tick, compte à rebours 3-2-1 de 0,5 s puis reprise au même tick, P pendant le compte à rebours, abandon, fin de partie 1,5 s après l'événement avec le score final.
- [x] 4.3 Implémenter `src/game/seed.ts` et `src/game/session.ts` ; vérifier que les tests 4.2 passent.
- [x] 4.4 Écrire les tests de `useAutoPause` (page masquée, perte du focus) et de `useScreenKeys` (Entrée, Espace, Échap, répétitions ignorées), puis les implémenter avec `useWindowSize` ; vérifier que les tests passent.

## 5. Composants

- [x] 5.1 Écrire les tests de `SidePanel` et `MessageFeed` : score formaté, bille, consigne, quatre messages avec leurs points, bouton pause, emplacements réservés cachés par défaut et visibles quand on leur passe une donnée.
- [x] 5.2 Implémenter `src/ui/panel/SidePanel.vue` et `MessageFeed.vue` ; vérifier que les tests 5.1 passent.
- [x] 5.3 Écrire les tests de `TouchLayer` (zones des batteurs avec `pointerdown`, `pointerup` et `pointercancel`, bouton « Lancer » visible seulement bille sur le lanceur et sans effet sur le batteur droit, `touch-action: none`, menu contextuel neutralisé), puis l'implémenter ; vérifier que les tests passent.
- [x] 5.4 Écrire les tests de `PauseOverlay` et `ResumeCountdown` (boutons, Entrée, chiffre affiché), puis les implémenter ; vérifier que les tests passent.
- [x] 5.5 Écrire les tests des écrans avec une scène factice : accueil (titre, « Jouer », aide, Entrée), écran de partie (panneau à droite ou en haut selon la fenêtre, pause par P et par le bouton, abandon vers l'accueil, fin vers l'écran de fin), écran de fin (score, « Rejouer », Échap vers l'accueil), deux parties de suite repartant de zéro.
- [x] 5.6 Implémenter `HomeScreen.vue`, `GameScreen.vue`, `GameOverScreen.vue` et la bascule d'écrans dans `App.vue` ; vérifier que les tests 5.5 passent.

## 6. Nettoyage et vérification

- [x] 6.1 Supprimer `src/preview/` et son entrée dans la configuration Vitest ; vérifier que `pnpm lint`, `pnpm type-check`, `pnpm test` et `pnpm build` passent.
- [x] 6.2 Lancer `pnpm dev` et vérifier dans le navigateur intégré, sur ordinateur, au format téléphone en portrait (390 × 844) et en paysage (844 × 390) : accueil, partie au clavier, panneau et messages, consigne du lanceur, pause manuelle et automatique, compte à rebours, abandon, fin de partie, rejouer, zones tactiles et bouton « Lancer » (contacts simulés), aucune erreur dans la console. Mettre à jour `TODO.md` avec ce qui reste à vérifier sur un vrai téléphone.
