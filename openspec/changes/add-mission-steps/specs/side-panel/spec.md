# Spec Delta

## MODIFIED Requirements

### Requirement: Fil des messages

Les événements marquants du moteur SHALL produire un message court, accompagné des points qu'ils
ont rapportés : port fermé, scan de ports terminé, patch appliqué, serveur piraté, couloir du haut,
tours de proxy (spinner), tunnel traversé, backdoor ouverte, bille perdue, bille prête, fin de partie, étape
réussie, intrusion réussie, nouveau rang, nouveau réseau, multiplicateur, tir d'adresse, bille
rendue par le bouclier, rollback déclenché ou rallumé, bille supplémentaire allumée ou gagnée,
bille rejouée, avertissement, tilt et décompte du bonus. Les pare-feu, les lance-pierres, les chocs
et les couloirs du bas SHALL ne pas produire de message. Le panneau SHALL montrer les 4 derniers
messages, le plus récent en premier.

#### Scenario: Port fermé

- **WHEN** le port 80 tombe en rapportant 5 000 points
- **THEN** le message le plus récent est « Port 80 fermé » avec « +5 000 »

#### Scenario: Banc complet

- **WHEN** le port 443 tombe et complète le banc
- **THEN** les deux messages les plus récents sont « Scan de ports terminé » (+25 000) puis
  « Port 443 fermé » (+5 000)

#### Scenario: Pare-feu silencieux

- **WHEN** la bille touche FW-1 hors de l'étape en cours
- **THEN** le score augmente mais aucun message n'est ajouté

#### Scenario: Étape réussie

- **WHEN** la bille traverse le couloir W pendant la première étape de Reconnaissance
- **THEN** le fil montre « Couloir W » puis « Étape 1 / 5 » avec « +5 000 »

#### Scenario: Serveur touché

- **WHEN** la bille touche le serveur DNS en rapportant 3 000 points
- **THEN** le message le plus récent est « Serveur DNS piraté » avec « +3 000 »

#### Scenario: Quatre messages au plus

- **WHEN** six messages ont été produits
- **THEN** le panneau montre les quatre derniers, le plus récent en premier

#### Scenario: Intrusion réussie

- **WHEN** Reconnaissance est réussie dans le premier réseau
- **THEN** le fil montre « Intrusion réussie : Reconnaissance » avec « +25 000 » et « Rang :
  Bidouilleur »

#### Scenario: Décompte du bonus

- **WHEN** la bille est perdue avec un bonus de 12 500 et un multiplicateur ×3
- **THEN** le fil montre « Bonus 12 500 × 3 » avec « +37 500 »

### Requirement: Emplacements réservés

Le panneau SHALL montrer le rang du joueur et l'intrusion en cours avec son étape et la cible à
viser (précédée du numéro de réseau à partir du deuxième), sous la mission dans le panneau latéral
une barre d'un segment par étape de l'intrusion en cours (réussie, en cours ou restante), le record
à battre, le bouton du son, qui indique « Son » ou « Muet », et un bouton de pause.

#### Scenario: Panneau d'une partie neuve

- **WHEN** une partie neuve commence avec le son actif et un meilleur score enregistré de 200 000
- **THEN** le panneau montre le score, la bille, le record 200 000, le rang « Script kiddie »,
  l'intrusion « Reconnaissance · 0 / 5 · Couloir W », une barre de 5 segments dont le premier est
  en cours, la consigne, le bouton « Son » et le bouton de pause

#### Scenario: Deuxième réseau

- **WHEN** l'intrusion Tunnel est en cours à l'étape 1 sur 7 dans le réseau 2
- **THEN** l'intrusion affichée est « Réseau 2 · Tunnel · 1 / 7 · Tunnel » et la barre a 7
  segments : 1 réussi, 1 en cours et 5 restants
