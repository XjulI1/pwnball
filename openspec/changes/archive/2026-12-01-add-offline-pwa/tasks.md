# Tasks

## 1. Manifeste, thème et icônes (`offline-app`)

- [x] 1.1 Dessiner `public/icon.svg` (bille chromée et batteur néon sur le fond de la table), ajouter `pwa-assets.config.ts` (repris de Rootkit 3D) et lancer `pnpm generate-pwa-assets` ; vérifier que les six icônes sont dans `public/`.
- [x] 1.2 Écrire les tests de `src/pwa/manifest.ts` (nom, nom court, `fr`, `standalone`, `any`, adresses relatives, icônes de 64, 192 et 512 pixels dont une « maskable » présentes dans `public/`) et de la cohérence des couleurs entre `src/theme.ts`, `src/style.css` et `index.html`, puis implémenter `manifest.ts` et déclarer les icônes dans `index.html` ; vérifier que les tests passent.

## 2. Service worker et mise à jour (`offline-app`)

- [x] 2.1 Écrire les tests de `src/pwa/updateState.ts` (repris de Rootkit 3D) : sans enregistrement l'état reste faux, nouvelle version prête, « Recharger » active la version en attente, échec d'enregistrement sans erreur ; puis l'implémenter.
- [x] 2.2 Configurer `VitePWA` dans `vite.config.ts`, ajouter les types `vite-plugin-pwa/client` à `tsconfig.json`, enregistrer le service worker dans `main.ts` en production seulement, et afficher le bandeau « Nouvelle version disponible » avec « Recharger » sur l'accueil ; écrire les tests du bandeau (affiché sur l'accueil quand une version est prête, absent sinon, « Recharger » appelle la mise à jour) ; vérifier que `pnpm test` passe.

## 3. Vérification

- [x] 3.1 Vérifier que `pnpm lint`, `pnpm type-check`, `pnpm test` et `pnpm build` passent et que le service worker généré met en cache la page, chaque script et feuille de style, le manifeste et chaque icône, sans fichier externe ; lancer `pnpm preview` et vérifier dans le navigateur intégré qu'un service worker est actif et que le cache contient l'application, puis que `pnpm dev` n'en enregistre aucun. Noter dans `TODO.md` l'essai hors ligne et l'installation à faire sur un vrai téléphone.
