# Spec Delta

## MODIFIED Requirements

### Requirement: Emplacements réservés

Le panneau SHALL montrer le rang du joueur et l'intrusion en cours avec sa progression (précédée du
numéro de réseau à partir du deuxième), le bouton du son, qui indique « Son » ou « Muet », et un
bouton de pause ; il SHALL réserver un emplacement au record, caché tant que son change n'a rien à
y montrer.

#### Scenario: Panneau d'une partie neuve

- **WHEN** une partie neuve commence avec le son actif
- **THEN** le panneau montre le score, la bille, le rang « Script kiddie », l'intrusion
  « Reconnaissance · 0 / 3 », la consigne, le bouton « Son » et le bouton de pause, sans record

#### Scenario: Deuxième réseau

- **WHEN** l'intrusion Tunnel est en cours à 1 sur 2 dans le réseau 2
- **THEN** l'intrusion affichée est « Réseau 2 · Tunnel · 1 / 2 »
