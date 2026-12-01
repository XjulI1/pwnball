# playfield-elements Specification

## Purpose
Donner leur comportement aux éléments de la table : pare-feu et lance-pierres qui poussent la
bille, ports qui tombent et se relèvent, patchs, capteurs des couloirs, spinner, orbite et
backdoor, chacun signalé par un événement.

## Requirements

### Requirement: Pare-feu

Au contact d'un pare-feu, la bille SHALL rebondir puis être poussée de 1 100 mm/s supplémentaires le
long de la normale de contact, et un événement SHALL nommer le pare-feu touché.

#### Scenario: Bille lente sur un pare-feu

- **WHEN** la bille monte à 300 mm/s droit sur FW-3 depuis (250, 380)
- **THEN** un événement signale FW-3 et la bille repart vers le joueur à au moins 1 200 mm/s

#### Scenario: Un seul événement par contact

- **WHEN** la bille touche FW-1 une fois et s'en éloigne
- **THEN** un seul événement signale FW-1

### Requirement: Lance-pierres

La face active d'un lance-pierres touchée à au moins 150 mm/s de vitesse normale SHALL pousser la
bille de 1 000 mm/s supplémentaires le long de sa normale et SHALL émettre un événement avec son
côté. En dessous de ce seuil, ou sur un côté passif, la bille SHALL seulement rebondir, sans
événement de lance-pierres.

#### Scenario: Face active

- **WHEN** la bille arrive à 500 mm/s perpendiculairement sur la face active du lance-pierres
  gauche
- **THEN** un événement signale le lance-pierres gauche et la bille repart à au moins 1 300 mm/s
  le long de la normale

#### Scenario: Contact trop doux

- **WHEN** la bille arrive à 100 mm/s perpendiculairement sur la face active du lance-pierres droit
- **THEN** aucun événement de lance-pierres n'est émis et la bille repart à moins de 100 mm/s

### Requirement: Ports

Un port debout SHALL se comporter comme un mur. Touché à au moins 250 mm/s de vitesse normale, il
SHALL tomber, émettre un événement avec son numéro et ne plus toucher la bille. Quand les trois
ports sont tombés, un événement SHALL signaler le banc complet et les trois ports SHALL se relever
60 ticks plus tard, avec un événement de remise en place.

#### Scenario: Port touché franchement

- **WHEN** la bille arrive à 800 mm/s vers la droite sur le port 80
- **THEN** le port 80 tombe, un événement le signale et la bille continue sans rebondir sur lui

#### Scenario: Port effleuré

- **WHEN** la bille arrive à 200 mm/s vers la droite sur le port 22
- **THEN** le port 22 reste debout et la bille rebondit

#### Scenario: Banc complet

- **WHEN** les ports 22 et 80 sont tombés et que le port 443 tombe à son tour
- **THEN** un événement signale le banc complet, les trois ports restent tombés pendant 59 ticks
  et sont debout au 60e tick, avec un événement de remise en place

### Requirement: Patchs

Un patch touché à au moins 250 mm/s de vitesse normale SHALL émettre un événement avec son nom. Un
patch ne tombe jamais.

#### Scenario: Patch touché

- **WHEN** la bille arrive à 600 mm/s vers la gauche sur le patch B
- **THEN** un événement signale le patch B et la bille rebondit

### Requirement: Couloirs

Une bille dont le centre entre dans le cercle d'un capteur de couloir SHALL émettre un événement
nommant ce couloir (P, W, N, retour gauche ou droit, sortie gauche ou droite, rollback). Rester
dans le capteur SHALL ne rien émettre de plus ; il faut en sortir puis y revenir pour un nouvel
événement.

#### Scenario: Passage dans le couloir W

- **WHEN** la bille descend le couloir W à 500 mm/s depuis (250, 90)
- **THEN** un seul événement signale le couloir W

### Requirement: Spinner

Une bille qui traverse la ligne du spinner, dans un sens ou dans l'autre, SHALL le faire tourner de
`floor(vitesse / 400)` tours, au plus 12, et émettre un événement avec ce nombre de tours s'il est
d'au moins 1.

#### Scenario: Passage rapide

- **WHEN** la bille monte l'orbite à 2 500 mm/s au moment de franchir le spinner
- **THEN** un événement annonce 6 tours

#### Scenario: Passage lent

- **WHEN** la bille franchit le spinner à 300 mm/s
- **THEN** aucun événement de spinner n'est émis

### Requirement: Orbite

Une bille qui franchit la porte de l'orbite dans le sens horaire SHALL émettre un événement
d'orbite. Une bille qui arrive en sens inverse SHALL rebondir sur la porte sans événement d'orbite.

#### Scenario: Tir dans l'orbite

- **WHEN** la bille monte l'orbite depuis (22, 540) à 3 000 mm/s
- **THEN** un événement d'orbite est émis, la bille redescend par la droite et se retrouve sur la
  table à `x < 486` dans les 3 s

#### Scenario: Orbite prise à l'envers

- **WHEN** la bille suit l'arche de droite à gauche et arrive sur la porte de l'orbite
- **THEN** elle rebondit, aucun événement d'orbite n'est émis et elle retombe sous l'arche à
  `x > 110`

### Requirement: Backdoor

Une bille dont le centre passe à moins de 16 mm du centre de la backdoor à moins de 1 200 mm/s
SHALL être capturée : immobilisée au centre du trou, avec un événement de capture. Après 90 ticks,
elle SHALL être éjectée à 1 400 mm/s dans la direction 60°, à ±4° près selon le générateur à
graine, avec un événement d'éjection. Une bille éjectée SHALL ne pas être recapturée avant d'être
sortie de la zone de capture.

#### Scenario: Capture puis éjection

- **WHEN** la bille roule à 500 mm/s vers le centre de la backdoor
- **THEN** elle est capturée, reste immobile en (98, 340) pendant 89 ticks, puis est éjectée au
  90e tick à 1 400 mm/s dans une direction comprise entre 56° et 64°

#### Scenario: Bille trop rapide

- **WHEN** la bille passe sur le centre de la backdoor à 2 000 mm/s
- **THEN** elle n'est pas capturée

#### Scenario: Éjection reproductible

- **WHEN** deux parties de même graine capturent la bille de la même façon
- **THEN** elles l'éjectent exactement dans la même direction

### Requirement: Serveurs

Un serveur (DB, WEB ou DNS) touché à au moins 250 mm/s de vitesse normale SHALL émettre un
événement avec son nom. Un serveur ne tombe jamais.

#### Scenario: Serveur touché

- **WHEN** la bille monte à 900 mm/s sous le serveur WEB
- **THEN** un événement signale le serveur WEB et la bille rebondit vers le joueur
