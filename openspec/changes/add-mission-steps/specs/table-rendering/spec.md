# Spec Delta

## MODIFIED Requirements

### Requirement: Habillage du plateau

Le plateau SHALL porter un habillage original peint à la volée, sans fichier image : circuit
imprimé sombre, logo Pwnball, inscriptions du thème placées près de leur élément (P, W et N dans
leurs couloirs, `:22`, `:80` et `:443` devant les ports, BACKDOOR près de la backdoor, TUNNEL à
l'entrée de l'orbite, PATCH près des patchs, DB, WEB et DNS devant les serveurs, ROLLBACK dans le
couloir de sortie gauche, FW-1 à FW-3 près des pare-feu) et un insert lumineux sous chaque capteur
et devant chaque cible.

#### Scenario: Inscriptions placées

- **WHEN** on calcule la mise en page de l'habillage
- **THEN** chaque inscription du thème est présente une fois et se trouve à moins de 60 mm de
  l'élément qu'elle désigne, à l'intérieur du plateau

## ADDED Requirements

### Requirement: Serveurs en relief

Chaque serveur SHALL être un bloc lumineux de 30 mm de haut le long de sa face dans le moteur,
portant le matériau de sa lampe, violet.

#### Scenario: Serveurs construits

- **WHEN** on construit les pièces de la table
- **THEN** il y a trois serveurs, chacun couvrant le début de sa face dans le moteur et haut de
  30 mm
