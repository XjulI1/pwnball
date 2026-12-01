## Why

Pwnball se joue dans le navigateur, mais seulement en ligne et sans icône sur l'écran d'accueil. Un
flipper se lance pour une partie rapide, dans le métro comme sur le canapé : il doit s'installer
comme une application et se jouer sans réseau, comme PacMac et Rootkit 3D. Il faut aussi passer à
une nouvelle version sans jamais interrompre une partie.

## What Changes

- **Service worker** généré par `vite-plugin-pwa` (déjà déclaré) en version de production : mise
  en cache de toute l'application dès la première visite, y compris le gros fichier de Three.js
  (limite de taille relevée comme dans Rootkit 3D).
- **Jeu hors ligne** : partie complète, sons synthétisés, préférence de son et meilleurs scores sans
  connexion, aucun fichier chargé depuis un autre domaine.
- **Manifeste** : nom « Pwnball », langue française, affichage autonome, orientation libre,
  couleurs du thème, adresses relatives, icônes 64, 192 et 512 pixels dont une « maskable », icône
  iOS et favicon.
- **Icône originale** en SVG (bille chromée et batteur néon sur le fond de la table), déclinée en
  PNG par `pwa-assets-generator`.
- **Mise à jour** téléchargée en arrière-plan, annoncée par un bandeau « Nouvelle version
  disponible » avec « Recharger » sur l'accueil seulement, jamais pendant une partie ; appliquée au
  lancement suivant si le joueur n'agit pas.
- **Aucun service worker** en développement, ni d'erreur quand le navigateur n'en gère pas.

## Capabilities

### New Capabilities

- `offline-app` : mise en cache, jeu hors ligne, application installable, mise à jour annoncée,
  absence de service worker.

### Modified Capabilities

(aucune : le bandeau de mise à jour s'ajoute à l'accueil sans changer ses exigences)

## Hors périmètre

- Publication et hébergement (choix de l'hébergeur, domaine) : à décider avec l'utilisateur.
- Réglage de la physique (`TODO.md`).
- Après la V1 : notifications, synchronisation des scores entre appareils.

## Impact

- `vite.config.ts` : plugin `VitePWA` (inscription manuelle, mise à jour sur demande, limite de
  taille du cache).
- Nouveaux `src/pwa/manifest.ts` et `src/pwa/updateState.ts` (repris de Rootkit 3D) avec tests ;
  `src/main.ts` enregistre le service worker en production ; `App.vue` et `HomeScreen.vue` affichent
  le bandeau.
- Nouveau `pwa-assets.config.ts`, `public/icon.svg` et icônes générées dans `public/` ;
  `index.html` déclare les icônes ; `tsconfig.json` reçoit les types `vite-plugin-pwa/client`.
- Aucune dépendance à installer ; `pnpm generate-pwa-assets` génère les icônes.
