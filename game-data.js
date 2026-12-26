// Bestiaire et stock réel de 49 figurines. PV et seuils de défense ajustables.
window.QUEST_DATA = {
  "levels": [
    {
      "name": "bleu",
      "threshold": 0,
      "color": "#62b0ff",
      "theme": "#183c60"
    },
    {
      "name": "jaune",
      "threshold": 7,
      "color": "#efc947",
      "theme": "#73550e"
    },
    {
      "name": "orange",
      "threshold": 19,
      "color": "#f38a4a",
      "theme": "#853d20"
    },
    {
      "name": "rouge",
      "threshold": 43,
      "color": "#f16b76",
      "theme": "#832d32"
    }
  ],
  "monsters": {
    "gobelin": {
      "name": "Gobelin",
      "plural": "Gobelins",
      "arts": [
        "assets/gobelin-1.webp"
      ],
      "pv": 1,
      "defense": 1,
      "xp": 1,
      "actions": 2,
      "stock": 10
    },
    "orc": {
      "name": "Orc",
      "plural": "Orcs",
      "arts": [
        "assets/orc-1.webp"
      ],
      "pv": 3,
      "defense": 1,
      "xp": 3,
      "actions": 1,
      "stock": 12
    },
    "squelette": {
      "name": "Squelette",
      "plural": "Squelettes",
      "arts": [
        "assets/squelette-1.webp"
      ],
      "pv": 1,
      "defense": 1,
      "xp": 1,
      "actions": 1,
      "stock": 2
    },
    "fimir": {
      "name": "Fimir",
      "plural": "Fimirs",
      "arts": [
        "assets/fimir-1.webp"
      ],
      "pv": 3,
      "defense": 2,
      "xp": 3,
      "actions": 2,
      "stock": 7
    },
    "chevalier": {
      "name": "Guerrier du chaos",
      "plural": "Guerriers du chaos",
      "arts": [
        "assets/chevalier-1.webp",
        "assets/chevalier-squelette-1.webp"
      ],
      "pv": 3,
      "defense": 2,
      "xp": 3,
      "actions": 1,
      "stock": 8,
      "variants": [
        {"name": "Guerrier du chaos", "plural": "Guerriers du chaos", "stock": 6},
        {"name": "Chevalier squelette", "plural": "Chevaliers squelettes", "stock": 2}
      ]
    },
    "troll": {
      "name": "Troll",
      "plural": "Trolls",
      "arts": [
        "assets/troll-1.webp"
      ],
      "pv": 1,
      "defense": 3,
      "xp": 5,
      "treasure": 1,
      "actions": 1,
      "stock": 2
    },
    "momie": {
      "name": "Momie",
      "plural": "Momies",
      "arts": [
        "assets/momie-1.webp"
      ],
      "pv": 2,
      "defense": 1,
      "xp": 2,
      "actions": 1,
      "stock": 3
    },
    "zombie": {
      "name": "Zombie",
      "plural": "Zombies",
      "arts": [
        "assets/zombie-1.webp"
      ],
      "pv": 1,
      "defense": 1,
      "xp": 1,
      "actions": 1,
      "stock": 2
    },
    "dragon": {
      "name": "Dragon",
      "plural": "Dragons",
      "arts": [
        "assets/dragon-1.webp",
        "assets/dragon-2.webp"
      ],
      "pv": 1,
      "defense": 3,
      "xp": 5,
      "treasure": 1,
      "actions": 1,
      "stock": 2,
      "variants": [
        {"name": "Dragon", "plural": "Dragons", "stock": 1},
        {"name": "Hydre", "plural": "Hydres", "stock": 1}
      ]
    },
    "gargouille": {
      "name": "Gargouille",
      "plural": "Gargouilles",
      "arts": [
        "assets/gargouille-1.webp"
      ],
      "pv": 1,
      "defense": 3,
      "xp": 5,
      "treasure": 1,
      "actions": 1,
      "stock": 1
    }
  },
  // Familles des cartes d’invasion : le monstre est choisi au tirage selon son stock.
  "spawnGroups": {
    "ordinary": ["orc", "squelette", "momie", "zombie"],
    "heavy": ["fimir", "chevalier"],
    "fast": ["gobelin"]
  },
  "activationGroups": {
    "ordinary": {
      "name": "Monstres ordinaires",
      "monsters": [
        "orc",
        "squelette",
        "momie",
        "zombie"
      ],
      "detail": "Tous les orcs, squelettes ordinaires, momies et zombies s’activent immédiatement."
    },
    "heavy": {
      "name": "Monstres lourds",
      "monsters": [
        "fimir",
        "chevalier"
      ],
      "detail": "Tous les Fimirs et guerriers du chaos (y compris les chevaliers squelettes) s’activent immédiatement."
    }
  },
  "monsterOrder": [
    "squelette",
    "momie",
    "zombie",
    "gobelin",
    "orc",
    "fimir",
    "chevalier",
    "troll",
    "dragon",
    "gargouille"
  ],
  "abominations": [
    "troll",
    "dragon",
    "gargouille"
  ]
};
