# Spec Delta

## Purpose

Donner au joueur, dans un panneau à l'esprit des flippers sur PC des années 90, son score, sa bille,
ce qu'il doit faire et ce qui vient de se passer sur la table.

## ADDED Requirements

### Requirement: Placement du panneau

Le panneau SHALL se placer à droite de la table quand la fenêtre fait au moins 720 px de large et
est au moins aussi large que haute, et en bandeau au-dessus de la table sinon. La table SHALL
occuper toute la place restante.

#### Scenario: Ordinateur

- **WHEN** la fenêtre mesure 1 280 × 800 px
- **THEN** le panneau est à droite de la table

#### Scenario: Téléphone en portrait

- **WHEN** la fenêtre mesure 390 × 844 px
- **THEN** le panneau est un bandeau au-dessus de la table

#### Scenario: Téléphone en paysage

- **WHEN** la fenêtre mesure 844 × 390 px
- **THEN** le panneau est à droite de la table

### Requirement: Score et bille

Le panneau SHALL afficher le score avec des espaces entre les milliers et la bille en cours sous la
forme « Bille 2 / 3 », mis à jour à chaque changement.

#### Scenario: Score qui monte

- **WHEN** le score passe à 1 234 500
- **THEN** le panneau affiche « 1 234 500 »

#### Scenario: Bille suivante

- **WHEN** la bille 2 est posée sur le lanceur
- **THEN** le panneau affiche « Bille 2 / 3 »

### Requirement: Consigne du moment

Le panneau SHALL afficher une consigne selon l'état de la partie : quand la bille attend sur le
lanceur, « Maintiens Espace pour lancer » si le joueur utilise le clavier et « Maintiens Lancer »
s'il joue au doigt ; « Bille perdue » pendant la pause de fin de bille ; rien pendant que la bille
roule.

#### Scenario: Bille sur le lanceur au clavier

- **WHEN** la bille attend sur le lanceur et que la dernière commande venait du clavier
- **THEN** la consigne est « Maintiens Espace pour lancer »

#### Scenario: Bille sur le lanceur au doigt

- **WHEN** la bille attend sur le lanceur et que la dernière commande venait du doigt
- **THEN** la consigne est « Maintiens Lancer »

### Requirement: Fil des messages

Les événements marquants du moteur SHALL produire un message court, accompagné des points qu'ils
ont rapportés : port fermé, scan de ports terminé, patch appliqué, couloir du haut, tours de proxy
(spinner), tunnel traversé, backdoor ouverte, bille perdue, bille prête, fin de partie. Les
pare-feu, les lance-pierres, les chocs et les couloirs du bas SHALL ne pas produire de message. Le
panneau SHALL montrer les 4 derniers messages, le plus récent en premier.

#### Scenario: Port fermé

- **WHEN** le port 80 tombe en rapportant 5 000 points
- **THEN** le message le plus récent est « Port 80 fermé » avec « +5 000 »

#### Scenario: Banc complet

- **WHEN** le port 443 tombe et complète le banc
- **THEN** les deux messages les plus récents sont « Scan de ports terminé » (+25 000) puis
  « Port 443 fermé » (+5 000)

#### Scenario: Pare-feu silencieux

- **WHEN** la bille touche FW-1
- **THEN** le score augmente mais aucun message n'est ajouté

#### Scenario: Quatre messages au plus

- **WHEN** six messages ont été produits
- **THEN** le panneau montre les quatre derniers, le plus récent en premier

### Requirement: Emplacements réservés

Le panneau SHALL réserver des emplacements au rang, à l'intrusion en cours, au record et au bouton
du son, cachés tant que leur change n'a rien à y montrer, et SHALL toujours montrer un bouton de
pause.

#### Scenario: Panneau d'une partie neuve

- **WHEN** une partie neuve commence
- **THEN** le panneau montre le score, la bille, la consigne et le bouton de pause, et aucun
  emplacement réservé n'est visible
