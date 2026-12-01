## Why

Pwnball se joue en silence. Sur un flipper, le son porte une grande part de l'information et du
plaisir : le claquement des batteurs, le « pop » des champignons, le choc sec d'une cible qui tombe,
la fanfare d'une intrusion réussie ou le buzzer du tilt s'entendent avant de se voir, surtout sur un
téléphone où l'œil suit la bille. Il faut des sons, sans fichier audio ni dépendance, et un moyen
simple de les couper.

## What Changes

- **Sons synthétisés** en Web Audio, sans aucun fichier audio, sur le modèle du moteur de son de
  PacMac : oscillateurs, enveloppes, glissements de fréquence, plus des salves de bruit filtré pour
  les bruits mécaniques (batteurs, lanceur, chocs). Tous les sons et jingles sont des compositions
  originales au ton « terminal de pirate ».
- **Sons de la table** pilotés par les événements du moteur : batteurs qui montent et descendent,
  lancer, chocs sur les rails et les batteurs (dosés selon la vitesse, et limités pour ne pas
  saturer), pare-feu, lance-pierres, ports (chute, banc complet, remise en place), patchs, couloirs
  du haut, couloirs de sortie, spinner (un cliquetis par tour), orbite, backdoor (capture et
  éjection), bille perdue, bille prête, fin de partie.
- **Sons des règles** : intrusion réussie, nouveau rang, nouveau réseau, multiplicateur (de plus en
  plus aigu), tir d'adresse, bouclier, rollback, bille supplémentaire, bille rejouée, avertissement
  et tilt, décompte du bonus.
- **Jingle de début de partie**, joué au lancement d'une partie.
- **Couper le son** avec la touche M ou le bouton du son du panneau ; la préférence est conservée
  dans le navigateur et s'applique dès le lancement suivant.
- **Déverrouillage audio** au premier geste du joueur (exigence d'iOS et des navigateurs récents) ;
  la pause suspend le son.
- **Stockage local protégé** : lecture et écriture JSON dans `localStorage` qui ne plantent jamais,
  même quand le navigateur bloque le stockage ou que les données sont illisibles. Il sert ici à la
  préférence de son et resservira aux meilleurs scores.

## Capabilities

### New Capabilities

- `sound-effects` : catalogue des sons, correspondance événements → sons, chocs dosés et limités,
  jingle de début de partie.
- `sound-settings` : couper et rétablir le son, préférence conservée, déverrouillage au premier
  geste, son suspendu pendant la pause.
- `browser-storage` : lecture et écriture JSON protégées dans le stockage du navigateur.

### Modified Capabilities

- `side-panel` : le bouton du son apparaît dans le panneau.
- `keyboard-controls` : touche M pour couper ou rétablir le son.

## Hors périmètre

- Bruit de roulement continu de la bille et musique de fond : à envisager après la V1.
- Réglage du volume (curseur) : le son est actif ou coupé.
- Vibrations.
- Meilleurs scores : `add-high-scores`, qui réutilisera `browser-storage`.
- Mise en cache hors ligne : `add-offline-pwa` (les sons synthétisés n'ajoutent aucun fichier).

## Impact

- Nouveau module `src/audio/` (notes, catalogue, programmation, correspondance des événements,
  moteur Web Audio, composable) avec tests colocalisés.
- Nouveau module `src/storage/` (stockage protégé, préférence de son) avec tests.
- Écran de partie et panneau : bouton du son, touche M, branchement sur les abonnés aux événements
  de la session, jingle au lancement, suspension pendant la pause.
- Aucune dépendance à installer : Web Audio est une API du navigateur.
