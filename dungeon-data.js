const dungeonData={
  "dungeons": [
    {
      "id": "forest",
      "name": "森",
      "title": "木漏れ日の森",
      "rounds": 3,
      "level": 2,
      "prereq": null,
      "normal": [
        0,
        1,
        2
      ],
      "rare": [
        6
      ],
      "bosses": [
        9
      ],
      "text": "獣道の奥に、山へ続く古い道を守る巨樹が立っている。",
      "rareRate": 0.25
    },
    {
      "id": "cave",
      "name": "洞窟",
      "title": "晶石の洞窟",
      "rounds": 5,
      "level": 5,
      "prereq": "forest",
      "normal": [
        3,
        5,
        10,
        11
      ],
      "rare": [
        19
      ],
      "bosses": [
        7,
        12
      ],
      "text": "森の先の旧採掘場。晶石が残る坑道の奥から、今も石を運ぶ音が響く。",
      "rareRate": 0.22
    },
    {
      "id": "underworld",
      "name": "冥界",
      "title": "灯りのない冥界",
      "rounds": 10,
      "level": 8,
      "prereq": "cave",
      "normal": [
        4,
        13,
        14,
        15,
        16
      ],
      "rare": [
        20
      ],
      "bosses": [
        8,
        17,
        18
      ],
      "text": "亡者の渡し場には、ときおり生きた人の荷が流れ着く。",
      "rareRate": 0.18
    }
  ],
  "additions": [
    [
      {
        "name": "森哭きの巨樹",
        "symbol": "樹",
        "hp": 20,
        "style": "枝がきしむと大振り",
        "script": [
          "wall",
          "heavy",
          "jab",
          "wall",
          "jab"
        ],
        "xp": 6,
        "rank": "boss"
      },
      "weeping-tree",
      [
        "巨樹の心材",
        "hp",
        4,
        "最大HP＋4"
      ]
    ],
    [
      {
        "name": "晶翼コウモリ",
        "symbol": "晶",
        "hp": 17,
        "style": "速い連続攻撃",
        "script": [
          "jab",
          "jab",
          "wall",
          "jab"
        ],
        "xp": 4,
        "rank": "common"
      },
      "crystal-bat",
      [
        "晶翼の欠片",
        "start",
        1,
        "開始時の気力＋1"
      ]
    ],
    [
      {
        "name": "鉱箱ミミック",
        "symbol": "箱",
        "hp": 21,
        "style": "守りから大振り",
        "script": [
          "wall",
          "heavy",
          "wall",
          "jab"
        ],
        "xp": 4,
        "rank": "uncommon"
      },
      "ore-mimic",
      [
        "鉱箱の金具",
        "def",
        1,
        "受けるダメージ−1"
      ]
    ],
    [
      {
        "name": "晶洞の大百足",
        "symbol": "晶",
        "hp": 29,
        "style": "毎ターン行動を抽選",
        "randomMoves": true,
        "script": [
          "jab"
        ],
        "xp": 8,
        "rank": "boss"
      },
      "crystal-centipede",
      [
        "大百足の鎧片",
        "atk",
        2,
        "通常攻撃＋2"
      ]
    ],
    [
      {
        "name": "骸骨衛兵",
        "symbol": "骨",
        "hp": 20,
        "style": "構えと小技を交互に",
        "script": [
          "wall",
          "jab",
          "wall",
          "jab"
        ],
        "xp": 5,
        "rank": "common"
      },
      "skeletal-sentry",
      [
        "骸骨の肋骨",
        "guard",
        1,
        "まもり時の被ダメージ−1"
      ]
    ],
    [
      {
        "name": "骨羽の鴉",
        "symbol": "羽",
        "hp": 17,
        "style": "素早い連続攻撃",
        "script": [
          "jab",
          "wall",
          "jab",
          "jab"
        ],
        "xp": 4,
        "rank": "common"
      },
      "bone-raven",
      [
        "骨羽",
        "risk",
        1,
        "ため中の追加ダメージ−1"
      ]
    ],
    [
      {
        "name": "火車の亡霊",
        "symbol": "火",
        "hp": 22,
        "style": "大振りと予告不能",
        "masked": true,
        "script": [
          "heavy",
          "jab",
          "wall",
          "jab",
          "wall"
        ],
        "xp": 5,
        "rank": "uncommon"
      },
      "spectral-wheels",
      [
        "冥火の煤",
        "spell",
        2,
        "必殺ダメージ＋2"
      ]
    ],
    [
      {
        "name": "墓守の冥犬",
        "symbol": "牙",
        "hp": 23,
        "style": "大振りのあとは息を整える",
        "script": [
          "heavy",
          "wall",
          "jab",
          "wall"
        ],
        "xp": 5,
        "rank": "uncommon"
      },
      "grave-hound",
      [
        "冥犬の黒牙",
        "heal",
        2,
        "必殺時にHPを2回復"
      ]
    ],
    [
      {
        "name": "冥府の渡し守",
        "symbol": "渡",
        "hp": 32,
        "style": "ためを連続すると反撃",
        "reactive": true,
        "script": [
          "wall",
          "jab",
          "wall",
          "heavy"
        ],
        "xp": 9,
        "rank": "boss"
      },
      "ferryman",
      [
        "渡し守の古銭",
        "guardKi",
        1,
        "まもりで気力＋1"
      ]
    ],
    [
      {
        "name": "骸冠の竜",
        "symbol": "竜",
        "hp": 36,
        "style": "ときどき予告不能",
        "masked": true,
        "script": [
          "jab",
          "wall",
          "heavy",
          "jab",
          "wall"
        ],
        "xp": 10,
        "rank": "boss"
      },
      "bone-crown-dragon",
      [
        "骸冠竜の角",
        "spell",
        4,
        "必殺ダメージ＋4"
      ]
    ],
    [
      {
        "name": "晶角モグラ",
        "symbol": "晶",
        "hp": 31,
        "style": "ためを連続すると掘り返して反撃",
        "script": [
          "jab",
          "wall",
          "heavy",
          "jab",
          "heavy"
        ],
        "reactive": true,
        "loot": "b9",
        "lootRate": 0.28,
        "jabBonus": 1,
        "heavyBonus": 2,
        "pressure": 10,
        "xp": 10,
        "rank": "rare"
      },
      "prism-mole",
      [
        "晶角の原石",
        "risk",
        2,
        "ため中の追加ダメージ−2"
      ]
    ],
    [
      {
        "name": "虚ろ灯",
        "symbol": "灯",
        "hp": 41,
        "style": "ときどき予告不能",
        "script": [
          "wall",
          "heavy",
          "jab",
          "jab",
          "heavy"
        ],
        "masked": true,
        "loot": "a14",
        "lootRate": 0.25,
        "jabBonus": 2,
        "heavyBonus": 4,
        "pressure": 8,
        "xp": 15,
        "rank": "rare"
      },
      "hollow-lantern",
      [
        "虚ろ灯の残り火",
        "heal",
        3,
        "必殺時にHPを3回復"
      ]
    ]
  ],
  "recipes": {
    "b": [
      [
        "巨樹の枝剣",
        2,
        10,
        3,
        [
          [
            17,
            2
          ],
          [
            8,
            2
          ]
        ]
      ],
      [
        "晶洞の穿槍",
        4,
        13,
        4,
        [
          [
            20,
            2
          ],
          [
            18,
            3
          ]
        ]
      ],
      [
        "骸冠の大剣",
        6,
        16,
        5,
        [
          [
            26,
            2
          ],
          [
            23,
            3
          ]
        ]
      ]
    ],
    "a": [
      [
        "森守の外套",
        3,
        1,
        2,
        [
          [
            17,
            2
          ],
          [
            10,
            2
          ]
        ]
      ],
      [
        "晶殻の鎧",
        6,
        1,
        2,
        [
          [
            20,
            2
          ],
          [
            19,
            3
          ]
        ]
      ],
      [
        "冥府の祭衣",
        8,
        2,
        1,
        [
          [
            25,
            2
          ],
          [
            24,
            3
          ]
        ]
      ]
    ]
  }
};
