# Design

## Context

`vite-plugin-pwa`, `workbox-window` et `@vite-pwa/assets-generator` sont déclarés depuis le socle.
Rootkit 3D a la même pile (Vue, TresJS, Three.js) et une configuration éprouvée : `VitePWA` en
`registerType: 'prompt'`, inscription manuelle, `createUpdateState`, limite de taille du cache
relevée pour Three.js. Ce change la reprend. La motivation est dans `proposal.md`, les exigences
dans `specs/`.

## Goals / Non-Goals

**Goals :**

- Toute l'application en cache dès la première visite, jouable hors ligne.
- Une mise à jour qui n'interrompt jamais une partie.

**Non-Goals :**

- Pas de stratégie de cache pour des ressources externes : il n'y en a aucune (polices système,
  sons synthétisés, textures peintes).
- Pas d'hébergement ni de domaine.

## Decisions

### Service worker

`VitePWA({ registerType: 'prompt', injectRegister: false, manifest, includeManifestIcons: false,
workbox: { globPatterns: ['**/*.{js,css,html,svg,png,ico}'], maximumFileSizeToCacheInBytes: 4 Mo },
devOptions: { enabled: false } })`. `main.ts` passe `registerSW` à `createUpdateState` seulement
en production et quand `navigator.serviceWorker` existe ; sinon l'état reste « pas de mise à
jour ».

### Manifeste et thème

`src/pwa/manifest.ts` reprend celui de Rootkit 3D avec le nom Pwnball, `orientation: 'any'` (le
paysage reste jouable) et les couleurs de `src/theme.ts`. Un test vérifie l'égalité des couleurs
entre `theme.ts`, `style.css` et `index.html`, et la présence de chaque icône dans `public/`.

### Icône

`public/icon.svg`, original : fond de la table (`#05080a`), bille chromée en dégradé radial, un
batteur blanc à bord vert néon en biais, halo vert. `pwa-assets.config.ts` (repris de Rootkit 3D)
génère `favicon.ico`, `pwa-64x64.png`, `pwa-192x192.png`, `pwa-512x512.png`,
`maskable-icon-512x512.png` et `apple-touch-icon-180x180.png` avec un fond plein.

### Bandeau de mise à jour

`App.vue` reçoit l'état de mise à jour ; `HomeScreen.vue` affiche le bandeau quand
`updateReady` est vrai. Comme seul l'accueil le montre, une version prête pendant une partie
n'apparaît qu'au retour à l'accueil, sans logique supplémentaire.

## Risks / Trade-offs

- [Taille du premier téléchargement] Three.js pèse près d'un mégaoctet → mis en cache une fois ; les
  versions suivantes ne téléchargent que ce qui change.
- [Vérification hors ligne] Le navigateur intégré ne coupe pas le réseau → vérification du service
  worker actif et du contenu du cache sur `pnpm preview`, puis essai hors ligne sur un vrai appareil
  noté dans `TODO.md`.
