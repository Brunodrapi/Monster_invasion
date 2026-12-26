# Monster Invasion

Compagnon de jeu en français pour suivre l’expérience collective et tirer les apparitions, les fouilles et les trésors. Cette version reprend le Compagnon de quête v6 et conserve les règles de tirage et les 49 figurines.

## Lancement local

Depuis la racine du dépôt, exécuter `python3 -m http.server 8000 --directory dist` puis ouvrir [l’application](http://localhost:8000). Les pioches sont chargées en HTTP. La progression reste dans le navigateur.

## Bestiaire

Ouvrir **Paramètres → Bestiaire** et sélectionner une illustration pour la voir en grand. Les 12 illustrations des 10 familles sont dans [dist/assets](dist/assets). Le fichier [game-data.js](dist/game-data.js) associe chaque variante à sa famille. L’hydre occupe la deuxième place des dragons. Les chevaliers squelettes font partie des guerriers du chaos.

## Vérification

Exécuter `node --test tests/*.test.cjs` avec Node.js 18 ou plus récent.
