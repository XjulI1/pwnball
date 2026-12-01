# Spec Delta

## ADDED Requirements

### Requirement: Touche du son

Pendant la partie, la touche M SHALL couper ou rétablir le son, sans répétition automatique et sans
toucher à la partie. Elle SHALL être lue par son caractère (`KeyboardEvent.key`) et non par sa
position, pour que la lettre M imprimée sur un clavier AZERTY comme QWERTY fonctionne.

#### Scenario: Touche M

- **WHEN** on appuie sur M, puis encore sur M
- **THEN** le son est coupé, puis rétabli, et la partie a continué sans pause
