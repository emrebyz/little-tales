window.LITTLE_TALES_BUNDLE = {
  index: {
  "stories": [
    {
      "id": "the-tortoise-and-the-hare",
      "title": {
        "en": "The Tortoise and the Hare",
        "tr": "Kaplumbağa ile Tavşan"
      },
      "level": "Pre-A1",
      "duration": "3 dk",
      "wordCount": 13,
      "coverImage": "assets/images/tortoise-hare/cover.svg",
      "badge": {
        "id": "steady-explorer",
        "titleTr": "Sabırlı Kaşif",
        "icon": "🐢"
      },
      "status": "ready",
      "dataPath": "data/stories/the-tortoise-and-the-hare.json"
    },
    {
      "id": "the-lion-and-the-mouse",
      "title": {
        "en": "The Lion and the Mouse",
        "tr": "Aslan ile Fare"
      },
      "level": "Pre-A1",
      "duration": "3 dk",
      "wordCount": 12,
      "coverImage": "",
      "emoji": "🦁",
      "badge": {
        "id": "kind-helper",
        "titleTr": "İyilik Dostu",
        "icon": "🐭"
      },
      "status": "coming-soon"
    },
    {
      "id": "little-red-riding-hood",
      "title": {
        "en": "Little Red Riding Hood",
        "tr": "Kırmızı Başlıklı Kız"
      },
      "level": "Pre-A1",
      "duration": "4 dk",
      "wordCount": 14,
      "coverImage": "",
      "emoji": "🧣",
      "badge": {
        "id": "forest-reader",
        "titleTr": "Orman Kaşifi",
        "icon": "🌲"
      },
      "status": "coming-soon"
    }
  ]
}
,
  stories: {
    'the-tortoise-and-the-hare': {
  "id": "the-tortoise-and-the-hare",
  "title": {
    "en": "The Tortoise and the Hare",
    "tr": "Kaplumbağa ile Tavşan"
  },
  "level": "Pre-A1",
  "characters": ["Hare", "Tortoise"],
  "repeatedPatterns": [
    "The Hare is fast.",
    "The Tortoise is slow."
  ],
  "coverImage": "assets/images/tortoise-hare/cover.svg",
  "hasAudioFiles": true,
  "badge": {
    "id": "steady-explorer",
    "titleTr": "Sabırlı Kaşif",
    "icon": "🐢"
  },
  "pages": [
    {
      "pageNumber": 1,
      "sceneSummaryTr": "Tavşan ve Kaplumbağa ormanda yarış çizgisinde buluşur.",
      "image": "assets/images/tortoise-hare/page1.svg",
      "imageAlt": "A fast hare and a slow tortoise at the start line in a sunny forest",
      "sentences": [
        {
          "id": "p1-s1",
          "en": "Look! It is the Hare. The Hare is fast.",
          "audio": "assets/audio/tortoise-hare/p1-s1.mp3"
        },
        {
          "id": "p1-s2",
          "en": "Look! It is the Tortoise. The Tortoise is slow.",
          "audio": "assets/audio/tortoise-hare/p1-s2.mp3"
        }
      ],
      "words": [
        {
          "word": "hare",
          "tr": "tavşan",
          "image": "assets/images/words/hare.svg",
          "audio": "assets/audio/tortoise-hare/w-hare.mp3"
        },
        {
          "word": "tortoise",
          "tr": "kaplumbağa",
          "image": "assets/images/words/tortoise.svg",
          "audio": "assets/audio/tortoise-hare/w-tortoise.mp3"
        },
        {
          "word": "fast",
          "tr": "hızlı",
          "image": "assets/images/words/fast.svg",
          "audio": "assets/audio/tortoise-hare/w-fast.mp3"
        },
        {
          "word": "slow",
          "tr": "yavaş",
          "image": "assets/images/words/slow.svg",
          "audio": "assets/audio/tortoise-hare/w-slow.mp3"
        }
      ],
      "parentTipTr": "Tavşanı ve kaplumbağayı gösterip 'Hangisi hızlı, hangisi yavaş?' diye Türkçe sorun; ardından 'fast' ve 'slow' kelimelerine tıklayıp sesini dinletin."
    },
    {
      "pageNumber": 2,
      "sceneSummaryTr": "Yarış başlar. Tavşan hızla koşar, kaplumbağa yavaş yavaş yürür.",
      "image": "assets/images/tortoise-hare/page2.svg",
      "imageAlt": "The hare runs ahead past a big green tree while the tortoise walks slowly",
      "sentences": [
        {
          "id": "p2-s1",
          "en": "The Hare can run past a tree. Run, Hare, run!",
          "audio": "assets/audio/tortoise-hare/p2-s1.mp3"
        },
        {
          "id": "p2-s2",
          "en": "The Tortoise can walk. The Tortoise is slow.",
          "audio": "assets/audio/tortoise-hare/p2-s2.mp3"
        }
      ],
      "words": [
        {
          "word": "run",
          "tr": "koşmak",
          "image": "assets/images/words/run.svg",
          "audio": "assets/audio/tortoise-hare/w-run.mp3"
        },
        {
          "word": "walk",
          "tr": "yürümek",
          "image": "assets/images/words/walk.svg",
          "audio": "assets/audio/tortoise-hare/w-walk.mp3"
        },
        {
          "word": "tree",
          "tr": "ağaç",
          "image": "assets/images/words/tree.svg",
          "audio": "assets/audio/tortoise-hare/w-tree.mp3"
        }
      ],
      "parentTipTr": "Çocuğunuzla birlikte ellerinizi hızlı sallayıp 'run', yavaş yürüyormuş gibi yapıp 'walk' diyerek hareketi canlandırabilirsiniz."
    },
    {
      "pageNumber": 3,
      "sceneSummaryTr": "Tavşan bir ağacın altında uyur. Kaplumbağa durmadan yoluna devam eder.",
      "image": "assets/images/tortoise-hare/page3.svg",
      "imageAlt": "The hare sleeps under a tree while the tortoise keeps going on the path",
      "sentences": [
        {
          "id": "p3-s1",
          "en": "The Hare is tired. Shh! Sleep, Hare, sleep.",
          "audio": "assets/audio/tortoise-hare/p3-s1.mp3"
        },
        {
          "id": "p3-s2",
          "en": "Go, Tortoise, go! The Tortoise is happy.",
          "audio": "assets/audio/tortoise-hare/p3-s2.mp3"
        }
      ],
      "words": [
        {
          "word": "sleep",
          "tr": "uyumak",
          "image": "assets/images/words/sleep.svg",
          "audio": "assets/audio/tortoise-hare/w-sleep.mp3"
        },
        {
          "word": "go",
          "tr": "gitmek / devam etmek",
          "image": "assets/images/words/go.svg",
          "audio": "assets/audio/tortoise-hare/w-go.mp3"
        },
        {
          "word": "happy",
          "tr": "mutlu",
          "image": "assets/images/words/happy.svg",
          "audio": "assets/audio/tortoise-hare/w-happy.mp3"
        }
      ],
      "parentTipTr": "'Shh!' sesiyle uyuma taklidi yapın. 'Sence kaplumbağa şimdi ne yapıyor?' diye sorup 'Go, Tortoise, go!' cümlesini tekrar dinletin."
    },
    {
      "pageNumber": 4,
      "sceneSummaryTr": "Kaplumbağa bitiş çizgisine ulaşır ve yarışı kazanır. İkisi gülümser.",
      "image": "assets/images/tortoise-hare/page4.svg",
      "imageAlt": "The tortoise crosses the finish line and wins, and both animals smile as friends",
      "sentences": [
        {
          "id": "p4-s1",
          "en": "Look! The finish line! The Tortoise wins!",
          "audio": "assets/audio/tortoise-hare/p4-s1.mp3"
        },
        {
          "id": "p4-s2",
          "en": "The Hare and the Tortoise are friends.",
          "audio": "assets/audio/tortoise-hare/p4-s2.mp3"
        }
      ],
      "words": [
        {
          "word": "finish",
          "tr": "bitiş",
          "image": "assets/images/words/finish.svg",
          "audio": "assets/audio/tortoise-hare/w-finish.mp3"
        },
        {
          "word": "win",
          "tr": "kazanmak",
          "image": "assets/images/words/win.svg",
          "audio": "assets/audio/tortoise-hare/w-win.mp3"
        },
        {
          "word": "friend",
          "tr": "arkadaş",
          "image": "assets/images/words/friend.svg",
          "audio": "assets/audio/tortoise-hare/w-friend.mp3"
        }
      ],
      "parentTipTr": "Kaplumbağayı alkışlayın! 'Yavaş ama sabırlı olduğu için başardı, peki sonunda ne oldular?' diye sorarak 'friend' kelimesine dikkat çekin."
    }
  ],
  "endActivity": {
    "type": "listen-and-match",
    "promptTr": "Sesi dinle ve doğru resmi seç! (Süre veya puan yok, dilediğin kadar deneyebilirsin.)",
    "items": [
      {
        "word": "hare",
        "tr": "tavşan",
        "image": "assets/images/words/hare.svg",
        "audio": "assets/audio/tortoise-hare/w-hare.mp3"
      },
      {
        "word": "tortoise",
        "tr": "kaplumbağa",
        "image": "assets/images/words/tortoise.svg",
        "audio": "assets/audio/tortoise-hare/w-tortoise.mp3"
      },
      {
        "word": "sleep",
        "tr": "uyumak",
        "image": "assets/images/words/sleep.svg",
        "audio": "assets/audio/tortoise-hare/w-sleep.mp3"
      },
      {
        "word": "happy",
        "tr": "mutlu",
        "image": "assets/images/words/happy.svg",
        "audio": "assets/audio/tortoise-hare/w-happy.mp3"
      }
    ]
  }
}

  }
};