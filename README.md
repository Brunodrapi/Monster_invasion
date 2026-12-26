# Monster Invasion

Compagnon de jeu en français pour suivre l’expérience collective et tirer les apparitions, les fouilles et les trésors. Cette version reprend le Compagnon de quête v6 et conserve les 49 figurines. Les apparitions suivent les schémas des cartes d’invasion ([apparitions.json](apparitions.json)).

## Jouer en ligne

Ouvre [Monster Invasion](https://brunodrapi.github.io/Monster_invasion/) sur ton téléphone, ta tablette ou ton ordinateur. La progression reste dans le navigateur.

## Bestiaire

Ouvrir **Paramètres → Bestiaire** et sélectionner une illustration pour la voir en grand. Les 12 illustrations des 10 familles sont dans [assets](assets). Le fichier [game-data.js](game-data.js) associe chaque variante à sa famille. L’hydre occupe la deuxième place des dragons. Les chevaliers squelettes font partie des guerriers du chaos.

## Vérification

Exécuter `node --test tests/*.test.cjs` avec Node.js 18 ou plus récent.
