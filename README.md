# Pwnball

Flipper original au thème hacker, en 3D, dans l'esprit des flippers sur PC des années 90 : une
seule table vue en plongée depuis le joueur, un panneau latéral pour le score et les missions. Il
se joue au clavier sur ordinateur et au doigt sur téléphone, et s'installe comme une application.

> La V1 est implémentée : les specs sont dans `openspec/specs/`, l'historique des étapes dans
> `openspec/changes/archive/` et ce qu'il reste à régler ou à vérifier sur un vrai appareil dans
> [`TODO.md`](TODO.md).

## Le jeu

Tu pirates un réseau. Les champignons sont des **pare-feu**, les cibles tombantes des **ports**, le
trou éjecteur une **backdoor**, l'orbite un **tunnel**. Chaque mission réussie est une **intrusion**
qui te fait monter de rang, de Script kiddie jusqu'à Root.

- **Une table originale** aux cotes d'un vrai flipper : 520 × 1 060 mm inclinée à 6,5°, bille de
  27 mm. Géométrie, valeurs et règles sont décrites dans [`docs/jeu.md`](docs/jeu.md).
- **Les éléments du genre** : deux batteurs, lanceur à ressort qu'on dose en le maintenant, trois
  pare-feu, deux lance-pierres, un banc de trois ports (`:22`, `:80`, `:443`), deux patchs, un banc
  de trois serveurs (DB, WEB, DNS) au centre, trois couloirs du haut (P, W, N), une orbite avec son
  spinner, une backdoor, des couloirs de retour et de sortie.
- **Une vraie physique** : la bille roule sous la pente, rebondit selon le matériau touché, et les
  batteurs la frappent avec la vitesse de leur surface. On peut garder la bille en berceau sur un
  batteur levé puis la relâcher pour viser.

### Les règles

- **Intrusions en étapes** : chaque intrusion est une mission de 5 à 8 étapes où il faut atteindre
  des cibles dans l'ordre (pare-feu, ports, patchs, serveurs, couloirs du haut, tunnel, backdoor),
  par exemple pour Reconnaissance le couloir W, FW-3, le serveur WEB, le port :80 puis le tunnel.
  La cible de l'étape en cours clignote sur la table et une barre de progression, au milieu du
  plateau, montre un segment par étape : réussies, en cours, restantes. Chaque étape rapporte
  5 000 points, chaque intrusion réussie une récompense et un rang ; après la cinquième
  (Reconnaissance, Scan de ports, Force brute, Tunnel, Backdoor), un nouveau réseau commence, aux
  récompenses doublées.
- **Multiplicateur** : les trois couloirs du haut allumés font monter le multiplicateur de bonus,
  jusqu'à ×5. Chaque appui sur un batteur décale les couloirs allumés de son côté, pour viser celui
  qui manque.
- **Bonus de fin de bille** : cumulé pendant la bille, compté à sa perte, multiplié.
- **Tir d'adresse** : un couloir du haut clignote à chaque bille ; le traverser en premier dans les
  5 s rapporte 50 000 points.
- **Bouclier** : une bille perdue dans les 10 s qui suivent le lancer est rendue, une fois par
  bille.
- **Rollback** : il renvoie la bille depuis le couloir de sortie gauche ; toucher les deux patchs le
  rallume.
- **Bille supplémentaire** : allumée par Force brute, à aller chercher dans la backdoor.
- **Tilt** : secouer la table pousse la bille, mais la troisième secousse rapprochée déclenche le
  tilt : batteurs morts et plus aucun point jusqu'à la perte de la bille.

Table, éléments, noms, missions, rangs, valeurs, sons et visuels sont originaux : le jeu reprend
les mécaniques du flipper, pas un flipper existant.

### Commandes

Au clavier, les touches sont lues par leur position, au même endroit sur un clavier AZERTY ou
QWERTY :

| Action | Touches (AZERTY) | Touches (QWERTY) |
| --- | --- | --- |
| Batteur gauche | Maj gauche, ←, W | Maj gauche, ←, Z |
| Batteur droit | Maj droite, →, ! | Maj droite, →, / |
| Lanceur (maintenir pour comprimer) | Espace, ↓, Entrée | Espace, ↓, Entrée |
| Secouer vers la gauche, la droite, le fond | X, deux-points, ↑ | X, point, ↑ |
| Pause | P, Échap | P, Échap |
| Couper ou rétablir le son | M | M |

Au doigt : la moitié gauche de la table actionne le batteur gauche, la moitié droite le batteur
droit, les deux à la fois si besoin. Les boutons « Lancer » (à maintenir) et « Secouer »
apparaissent quand ils servent ; la pause et le son sont dans le bandeau du haut.

### Panneau

À droite de la table sur ordinateur et en paysage, en bandeau au-dessus en portrait : score, bille
en cours, record à battre, rang, intrusion en cours avec son étape et la cible à viser
(« Scan de ports · 1 / 3 · Port :80 ») et sa barre de progression, consigne du moment
(« Maintiens Espace pour lancer », « Bouclier actif », « TILT »…) et les derniers messages de la
table avec leurs points (« Port 80 fermé +5 000 », « Étape 1 / 3 +5 000 », « Intrusion réussie :
Tunnel »…).

### Pause

P, Échap ou le bouton du panneau mettent la partie en pause, et elle s'y met d'elle-même quand tu
changes d'onglet ou d'application. La reprise passe par un compte à rebours 3, 2, 1, sans rattraper
le temps passé. On peut aussi abandonner la partie.

### Son

- Tous les sons sont synthétisés à la volée en Web Audio, sans fichier audio : claquement des
  batteurs, « pop » des pare-feu, chocs dosés selon la vitesse de la bille, bips de modem de la
  backdoor, fanfare d'intrusion, buzzer du tilt, jingles de début et de fin de partie.
- Le son démarre au premier geste, comme l'exigent les navigateurs. **M** ou le bouton du panneau
  le coupent et le rétablissent ; le choix est conservé dans le navigateur. La pause suspend le son.
- Sur iPhone, le mode silencieux coupe aussi le son du jeu.

### Meilleurs scores

- Les 10 meilleurs scores (pseudo, score, rang atteint, date) sont conservés dans le navigateur et
  affichés sur l'accueil ; le record à battre s'affiche dans le panneau et suit ton score dès que tu
  le dépasses.
- En fin de partie, un score qui entre dans le classement demande un pseudo (10 caractères au
  plus), prérempli avec le dernier saisi. « Effacer les scores », sur l'accueil, vide le classement
  après confirmation.
- Si le navigateur bloque l'enregistrement, un avertissement s'affiche et les scores ne durent que
  le temps de la session. Sur iPhone, les scores de Safari et ceux de l'application installée sont
  séparés.

### Hors ligne et installation

- Après une première visite en ligne, l'application se lance et se joue **sans réseau** : partie,
  sons, préférence de son et meilleurs scores compris.
- Elle s'**installe** depuis le navigateur (« Sur l'écran d'accueil » sur iPhone, « Installer
  l'application » sur Android ou dans Chrome sur ordinateur) et s'ouvre alors en plein écran, sans
  barre d'adresse.
- Une **nouvelle version** se télécharge en arrière-plan. Un bandeau « Nouvelle version
  disponible » propose de recharger, sur l'accueil seulement, jamais en pleine partie. Sans action,
  la nouvelle version s'applique au lancement suivant.
- En développement (`pnpm dev`), aucun service worker n'est enregistré : le mode hors ligne se
  teste avec `pnpm build` puis `pnpm preview`.

## Stack technique

- [Vue 3](https://vuejs.org/) (Composition API, `<script setup lang="ts">`) et [Vite](https://vite.dev/)
- TypeScript strict
- [Three.js](https://threejs.org/) via [TresJS](https://tresjs.org/) pour la scène 3D
- Web Audio pour les sons
- [Tailwind CSS](https://tailwindcss.com/) pour l'interface
- [Vitest](https://vitest.dev/) pour les tests
- [pnpm](https://pnpm.io/) comme gestionnaire de paquets

Le moteur de jeu (`src/engine/`) est écrit en TypeScript pur, sans dépendance à Vue, à Three.js ni
au navigateur. C'est une physique 2D dans le plan de la table, en millimètres : il avance par pas
fixes de 1/60 de seconde découpés en 10 sous-pas, il est déterministe (même graine et mêmes
commandes donnent la même partie) et son état se sérialise directement en JSON. La scène 3D
(`src/scene/`), le son (`src/audio/`) et l'interface (`src/ui/`, `src/game/`) ne font que lire son
état et ses événements. Une partie automatique de 10 minutes, dans les tests, vérifie que la bille
ne sort jamais de la table, n'entre dans aucun obstacle et ne reste jamais coincée.

## Méthode

Le projet suit [OpenSpec](https://github.com/Fission-AI/OpenSpec) : chaque étape est un *change*
avec sa proposition, ses specs, son design et ses tâches, implémenté en TDD avec `/opsx:apply`
puis archivé avec `/opsx:archive`. Les sept étapes de la V1 sont le moteur, la scène 3D,
l'interface, les règles, le son, les meilleurs scores et le mode hors ligne.

## Démarrage

```bash
pnpm install              # installer les dépendances
pnpm dev                  # lancer l'application en développement (pnpm dev --host pour un téléphone)
pnpm test                 # lancer les tests
pnpm lint                 # analyser le code
pnpm type-check           # vérifier les types
pnpm build                # construire la version de production
pnpm preview              # servir la version construite (service worker et mode hors ligne actifs)
pnpm generate-pwa-assets  # régénérer les icônes PNG de public/ depuis public/icon.svg
```

## Licence

[MIT](LICENSE.md).
