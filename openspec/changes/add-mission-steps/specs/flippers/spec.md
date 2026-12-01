# Spec Delta

## MODIFIED Requirements

### Requirement: Frappe

La vitesse de la surface d'un batteur au point de contact SHALL s'ajouter au rebond de la bille, de
sorte qu'un batteur qui monte propulse la bille.

#### Scenario: Frappe d'une bille posée

- **WHEN** la bille repose immobile sur le batteur gauche au repos, à 50 mm du pivot, et qu'on
  enfonce le bouton gauche
- **THEN** dans les 6 ticks, la bille monte vers le fond à plus de 1 500 mm/s et son centre reste
  au-dessus de la surface du batteur

#### Scenario: Tir depuis le berceau

- **WHEN** la bille est en berceau sur le batteur gauche levé, qu'on relâche le bouton pendant
  20, 25 ou 30 ticks (le temps qu'elle descende le batteur) puis qu'on l'enfonce à nouveau
- **THEN** dans chaque cas la bille atteint la moitié haute de la table (`y < 500`) dans les 2 s,
  banc de serveurs compris
