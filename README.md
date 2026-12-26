# Monster Invasion

Compagnon de jeu en français pour suivre l’expérience collective et tirer les apparitions, les fouilles et les trésors. Cette version reprend le Compagnon de quête v6 et conserve les 49 figurines. Les apparitions suivent les schémas des cartes d’invasion ([apparitions.json](apparitions.json)).

## Jouer en ligne

Ouvre [Monster Invasion](https://brunodrapi.github.io/Monster_invasion/) sur ton téléphone, ta tablette ou ton ordinateur. La progression reste dans le navigateur.

## Bestiaire

Ouvrir **Paramètres → Bestiaire** et sélectionner une illustration pour la voir en grand. Les 12 illustrations des 10 familles sont dans [assets](assets). Le fichier [game-data.js](game-data.js) associe chaque variante à sa famille. L’hydre occupe la deuxième place des dragons. Les chevaliers squelettes font partie des guerriers du chaos.

## Scénarios

Les 26 scénarios se passent à Hautebrume, au royaume de Valdorme. Ils adaptent les missions M0 à M25 de Zombicide 2e édition aux neuf dalles recto verso de Black Plague. Textes et plans sont dans [scenarios-data.js](scenarios-data.js).

## Fiches des héros

La page **Héros** permet de choisir parmi les 10 fiches et de les imprimer, deux par page A4.

## Vérification

Exécuter `node --test tests/*.test.cjs` avec Node.js 18 ou plus récent.
