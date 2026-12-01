# Spec Delta

## MODIFIED Requirements

### Requirement: Accueil

L'application SHALL s'ouvrir sur l'accueil, qui montre le titre Pwnball, un bouton « Jouer »,
l'aide des commandes au clavier et au doigt, et le tableau des meilleurs scores. « Jouer », Entrée
ou Espace SHALL lancer une nouvelle partie.

#### Scenario: Ouverture

- **WHEN** l'application démarre
- **THEN** l'accueil est affiché avec le titre, le bouton « Jouer », l'aide des commandes et le
  tableau des meilleurs scores

#### Scenario: Lancer une partie

- **WHEN** on clique sur « Jouer » ou qu'on appuie sur Entrée sur l'accueil
- **THEN** l'écran de partie s'affiche avec une partie neuve, bille 1 sur le lanceur et score à 0

### Requirement: Fin de partie

Après la fin de partie, l'écran de fin SHALL montrer le score final et le rang atteint, la saisie
du pseudo si le score entre dans le classement, puis le tableau des meilleurs scores, et proposer
« Rejouer », qui lance une partie neuve, et « Accueil », qui revient à l'accueil. Hors saisie,
Entrée ou Espace SHALL rejouer et Échap SHALL revenir à l'accueil.

#### Scenario: Écran de fin

- **WHEN** l'écran de fin s'affiche après une partie terminée à 123 400 points au rang Hacker
- **THEN** il montre « 123 400 », « Hacker » et les boutons « Rejouer » et « Accueil »

#### Scenario: Rejouer

- **WHEN** on choisit « Rejouer » sur l'écran de fin
- **THEN** l'écran de partie s'affiche avec une partie neuve

#### Scenario: Retour à l'accueil

- **WHEN** on appuie sur Échap sur l'écran de fin, hors du champ du pseudo
- **THEN** l'accueil s'affiche
