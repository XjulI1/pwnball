# Tasks

## 1. Cadrage de la caméra (`camera-view`)

- [x] 1.1 Écrire les tests : inclinaison de 50° dès le format 1 et de 66° à partir de 0,46, croissante entre les deux ; caméra sur l'axe de la table à l'inclinaison de son format ; perspective ; plateau et rails cadrés avec 2 % de marge, au-dessus de la bande réservée et serrés à moins de 4 % ; bande nulle en paysage et de 11 % à 0,46 ; au format 0,556, bord avant sur plus de 95 % de la largeur et plateau sur plus de 80 % de la hauteur ; caméra plus proche en paysage ; vérifier qu'ils échouent.
- [x] 1.2 Faire varier l'inclinaison et la bande réservée avec le format, cadrer le plateau et ses rails dans `camera.ts` ; vérifier que les tests 1.1 et ceux de la scène passent.
- [x] 1.3 Vérifier dans le navigateur intégré à 430 × 932 (table sur toute la largeur, sous le bandeau, au-dessus du bouton « Lancer ») et à 1 280 × 800 ; noter dans `TODO.md` le cadrage à juger sur un vrai téléphone.
