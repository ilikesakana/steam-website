import React, { useState, useEffect, useRef } from 'react';
import { 
  Compass, 
  BookOpen, 
  ShoppingBag, 
  User, 
  Sparkles, 
  CheckCircle, 
  Camera, 
  MapPin, 
  FileText, 
  HelpCircle, 
  Info, 
  ArrowRight,
  Droplets,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  Heart,
  Wind
} from 'lucide-react';

// 成長段階の定義
const GROWTH_STAGES = {
  EGG: 0,      // 卵
  BABY: 1,     // 稚魚
  YOUTH: 2,    // 若魚
  ADULT: 3     // 成魚（進化後）
};

// 分岐進化のマスターデータ
const EVOLUTION_MASTER = {
  plain: {
    id: 'plain',
    name: 'プレーン・テール',
    description: 'オレンジ色のおなじみの魚。のんびりした性格で、マイペースに泳ぐのが大好き。日常を愛するあなたにぴったりな相棒。',
    color: 'from-orange-400 to-amber-500',
    svgType: 'fish_orange',
    accentText: '日常の優しさを表す姿'
  },
  coral_guardian: {
    id: 'coral_guardian',
    name: 'コーラル・ガーディアン',
    description: '環境（エコアクション）を重んじる心から生まれた、サンゴを模した美しい魚。彼の周囲には自然とプランクトンが集まり、サンゴ礁を豊かにします。',
    color: 'from-pink-500 to-rose-400',
    svgType: 'fish_coral',
    accentText: '環境保全アクションから進化！'
  },
  deep_thought: {
    id: 'deep_thought',
    name: 'ディープ・ソート',
    description: '知性（クイズ・知識学習）に特化した進化。暗い海でも知恵の光を放って進み、古代の海洋知識を記憶していると言われています。',
    color: 'from-indigo-600 to-cyan-400',
    svgType: 'fish_deep',
    accentText: '海洋知識の探求から進化！'
  },
  cosmo_tang: {
    id: 'cosmo_tang',
    name: 'コスモ・タン',
    description: '行動力（水族館や川へのお出かけ）が生んだ、星空の模様を持つ美しいハギ。広大な大洋を旅することを夢見ており、あなたを外の世界へと誘います。',
    color: 'from-blue-600 to-yellow-400',
    svgType: 'fish_cosmo',
    accentText: 'リアルの大冒険から進化！'
  }
};

// 段階式クエストデータ
const QUESTS_MASTER = [
  // Phase 1 (Lv 1-5): 日常・知識
  {
    id: 'q_news',
    title: '海の最新ニュースを読む',
    desc: '海洋環境や新種の生き物に関するトピックを読み、現在の海のリアルを知ろう。相棒に世界の出来事を教えてあげよう。',
    phase: 1,
    minLevel: 1,
    type: 'daily',
    rewardPoints: 50,
    rewardExp: 30,
    actionType: 'news'
  },
  {
    id: 'q_quiz',
    title: '海洋ものしりクイズに挑戦',
    desc: '海に関する3択クイズに全問正解して、海のメカニズムを学ぼう！相棒の「知性」が高まります。',
    phase: 1,
    minLevel: 1,
    type: 'daily',
    rewardPoints: 70,
    rewardExp: 40,
    actionType: 'quiz'
  },
  {
    id: 'q_photo_fish',
    title: '食卓のお魚を記録しよう',
    desc: 'お魚料理、缶詰、お寿司などの写真を記録しよう。海の資源と私たちの食生活の繋がりを実感するクエスト。',
    phase: 1,
    minLevel: 3,
    type: 'main',
    rewardPoints: 120,
    rewardExp: 60,
    actionType: 'photo',
    photoLabel: 'お魚料理の写真'
  },
  // Phase 2 (Lv 6-15): お出かけ
  {
    id: 'q_aquarium',
    title: 'お近くの水族館へ探検！',
    desc: '近くの水族館や科学館を訪れて、本物の水の息吹を感じよう。現地でチェックインするか、展示の写真を記録しよう。相棒の「冒険心」を刺激します。',
    phase: 2,
    minLevel: 6,
    type: 'main',
    rewardPoints: 300,
    rewardExp: 200,
    actionType: 'gps_photo',
    locationName: '水族館・科学館',
    photoLabel: '水族館のチケットまたは展示の写真'
  },
  {
    id: 'q_water_body',
    title: '身近な水辺（川や海）の観察',
    desc: '近くを流れる川、池、あるいは海岸へ行って、水面の様子や周辺の環境を撮影・記録しよう。すべての水は海へと繋がっています。',
    phase: 2,
    minLevel: 10,
    type: 'main',
    rewardPoints: 250,
    rewardExp: 150,
    actionType: 'photo',
    photoLabel: '川や海の景色写真'
  },
  // Phase 3 (Lv 16+): 課外活動・アクション
  {
    id: 'q_beach_clean',
    title: '10分間の地域クリーンアップ',
    desc: 'お近くの海岸、または川沿いや通学路のゴミを10分間だけ拾ってみよう。プラスチックが海に流れ込むのを防ぐ最高のアクションです！',
    phase: 3,
    minLevel: 16,
    type: 'main',
    rewardPoints: 600,
    rewardExp: 400,
    actionType: 'photo_report',
    photoLabel: '拾ったゴミと風景の写真'
  },
  {
    id: 'q_seminar',
    title: '海洋ボランティア・セミナーを調べる',
    desc: '地域で活動する海洋NGOや、オンラインの海洋セミナーについてWebで検索し、興味のある活動名や学んだ内容をレポートに入力しよう。',
    phase: 3,
    minLevel: 18,
    type: 'main',
    rewardPoints: 500,
    rewardExp: 300,
    actionType: 'report'
  }
];

const QUIZ_LIST = [
  {
    question: "ウミガメが海に漂うプラスチックゴミを食べてしまう最大の理由は？",
    options: [
      "彼らの主食である『クラゲ』に形や動きがそっくりだから",
      "カラフルで美味しそうな匂いがするから",
      "お腹を壊したときに薬として食べる習性があるから"
    ],
    answer: 0,
    explanation: "レジ袋などの透明なプラスチックは、海中を漂うとウミガメの主食であるクラゲに酷似しているため、誤飲しやすく窒息や消化不全を引き起こします。"
  },
  {
    question: "世界の酸素の約何％が、海のプランクトンや海藻の光合成によって作られている？",
    options: [
      "約10％程度",
      "約50％以上",
      "ほぼ100％"
    ],
    answer: 1,
    explanation: "地球上の酸素の半分以上は、アマゾンなどの森林ではなく、実は海の微小な藻類（植物プランクトン）や海藻が光合成によって生み出しています。海が健全でなければ、私たちの呼吸も守れません。"
  },
  {
    question: "現在、海の底に沈んでいる海洋ゴミの約何割が、街や陸地から川を伝って流れ出たもの？",
    options: [
      "約2割（多くは船からの不法投棄）",
      "約5割",
      "約8割（ポイ捨てや風で飛ばされたゴミなど）"
    ],
    answer: 2,
    explanation: "海のプラスチックゴミの約80%は、内陸部や街中で捨てられたものが、風や雨水によって川へ流れ込み、最終的に海へと行き着いたものです。街を綺麗にすることが海を守る第一歩です。"
  }
];

const NEWS_LIST = [
  {
    title: "世界で進む「ブルーカーボン」プロジェクト。アマモなどの海草が温暖化の切り札に？",
    content: "海草藻場や湿地などの海洋生態系に吸収・固定される炭素は「ブルーカーボン」と呼ばれ、森林以上に高効率で炭素を閉じ込めるとして近年世界中で保護活動が加速しています。砂漠化ならぬ「磯焼け」から藻場を守るボランティアが全国の海岸で活躍しています。"
  },
  {
    title: "深海8000メートルに住む魚の体内から「マイクロプラスチック」を検出",
    content: "人間の目が届かない深海底に生息する生き物からも、ポリエステルやポリエチレンの微小粒子が発見されました。プラスチックは分解されずに海中を回り続けるため、私たちが日常生活でプラスチック使用量を減らす、あるいは適切に処分することが何より大切です。"
  },
  {
    title: "全国の水族館で、生物の「野生復帰」や「繁殖」に向けた挑戦が活発化",
    content: "水族館は展示して見せるだけでなく、絶滅危惧種の保護・繁殖・自然への帰還を行う「種の保存のシェルター」としての役割を担い始めています。水族館に行くことは、彼らの保全研究活動を直接支援することに繋がっています。"
  }
];

export default function App() {
  // --- プレイヤーデータ ---
  const [player, setPlayer] = useState(() => {
    const saved = localStorage.getItem('myaqua_player_v2');
    return saved ? JSON.parse(saved) : {
      level: 1,
      exp: 0,
      maxExp: 100,
      coralPoints: 100,
      purity: 30 // 水質 0〜100
    };
  });

  // --- 相棒（魚）のデータ ---
  const [pet, setPet] = useState(() => {
    const saved = localStorage.getItem('myaqua_pet_v2');
    return saved ? JSON.parse(saved) : {
      name: 'アクア',
      stage: GROWTH_STAGES.EGG, // 初期は卵
      eggTaps: 0,               // 卵をタップした回数
      hunger: 50,               // お腹すき具合 0〜100
      affection: 20,            // なつき度 0〜100
      evolveType: 'plain',      // 進化タイプ
      scoreEco: 0,              // エコアビリティ蓄積
      scoreIntel: 0,            // 知性アビリティ蓄積
      scoreAdventure: 0,        // 冒険心アビリティ蓄積
      growthProgress: 0,        // 進化までの成長ゲージ 0〜100
      size: 1.0                 // 魚のサイズスケール
    };
  });

  const [completedQuests, setCompletedQuests] = useState(() => {
    const saved = localStorage.getItem('myaqua_completed_v2');
    return saved ? JSON.parse(saved) : [];
  });

  // 1回のエサ購入・お世話用ショップインベントリ
  const [foodCount, setFoodCount] = useState(() => {
    const saved = localStorage.getItem('myaqua_food_v2');
    return saved ? parseInt(saved, 10) : 3;
  });

  // UI管理
  const [activeTab, setActiveTab] = useState('aquarium'); // aquarium, quests, encyclopedia, mypage
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [petMessage, setPetMessage] = useState("タマゴをなでて温めよう！");
  const [showHeart, setShowHeart] = useState(false);
  const [heartPos, setHeartPos] = useState({ x: 50, y: 50 });

  // エサ落下用ステート
  const [foodsInWater, setFoodsInWater] = useState([]); // [{id, x, y}]
  const [fishPos, setFishPos] = useState({ x: 50, y: 50 }); // 魚の位置（%）
  const [isFlipped, setIsFlipped] = useState(false); // 向き

  // モーダル・一時状態ステート
  const [currentNewsIndex, setCurrentNewsIndex] = useState(0);
  const [showNewsModal, setShowNewsModal] = useState(false);
  const [quizActive, setQuizActive] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [photoUploadQuest, setPhotoUploadQuest] = useState(null);
  const [simulatedPhoto, setSimulatedPhoto] = useState(null);
  const [photoSubmitted, setPhotoSubmitted] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsSuccess, setGpsSuccess] = useState(false);
  const [gpsQuest, setGpsQuest] = useState(null);
  const [textReportQuest, setTextReportQuest] = useState(null);
  const [reportText, setReportText] = useState("");
  const [alertMessage, setAlertMessage] = useState(null);
  const [bubbles, setBubbles] = useState([]);
  const [activeQuestTab, setActiveQuestTab] = useState('all');

  const aquariumRef = useRef(null);

  // 水質の状態(purity: 0〜100)から動的な水槽の背景色（明るさ・色合い）を生成するヘルパー
  const getAquariumBg = () => {
    const p = player.purity / 100;
    
    // 綺麗（purity: 100%）の時は、光の差し込む明るいエメラルドブルー
    // 濁っている（purity: 0%）の時は、暗く淀んだ深緑・黒っぽい青
    const r1 = Math.round(15 * (1 - p) + 70 * p);    // 暗い青緑 -> 非常に明るいシアンブルー
    const g1 = Math.round(45 * (1 - p) + 215 * p);   // 暗い緑 -> 超澄んだライトブルー
    const b1 = Math.round(65 * (1 - p) + 255 * p);

    const r2 = Math.round(8 * (1 - p) + 14 * p);     // 中層: 暗がり -> サンゴが育つ明るいアクアブルー
    const g2 = Math.round(35 * (1 - p) + 140 * p);
    const b2 = Math.round(55 * (1 - p) + 200 * p);

    const r3 = Math.round(2 * (1 - p) + 10 * p);     // 深層: 最深部
    const g3 = Math.round(15 * (1 - p) + 45 * p);
    const b3 = Math.round(35 * (1 - p) + 95 * p);

    return `linear-gradient(to bottom, rgb(${r1}, ${g1}, ${b1}) 0%, rgb(${r2}, ${g2}, ${b2}) 60%, rgb(${r3}, ${g3}, ${b3}) 100%)`;
  };

  // 泡の効果音シミュレーション
  const playBubbleSound = (freqStart = 400, freqEnd = 1200) => {
    if (!soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqStart, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, ctx.currentTime + 0.15);
      
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.15);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {}
  };

  // 自動保存
  useEffect(() => {
    localStorage.setItem('myaqua_player_v2', JSON.stringify(player));
  }, [player]);

  useEffect(() => {
    localStorage.setItem('myaqua_pet_v2', JSON.stringify(pet));
  }, [pet]);

  useEffect(() => {
    localStorage.setItem('myaqua_completed_v2', JSON.stringify(completedQuests));
    localStorage.setItem('myaqua_food_v2', foodCount.toString());
  }, [completedQuests, foodCount]);

  // 泡をランダムに発生させる
  useEffect(() => {
    const interval = setInterval(() => {
      const id = Math.random().toString(36).substring(2, 9);
      const newBubble = {
        id,
        x: Math.random() * 100,
        size: Math.random() * 10 + 4,
        speed: Math.random() * 4 + 4
      };
      setBubbles(prev => [...prev.slice(-20), newBubble]);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  // 動的なトランジションの設定
  // エサがあるときは、JSでの細かな追従に滑らかに合わせるため短い transition
  // エサがないときは、のんびり長めの時間（3.5秒）をかけてゆっくり優雅に泳ぎ回らせる
  const getFishTransition = () => {
    if (foodsInWater.length > 0) {
      return 'left 0.12s linear, top 0.12s linear, transform 0.4s ease';
    }
    return 'left 3.5s cubic-bezier(0.25, 1, 0.5, 1), top 3.5s cubic-bezier(0.25, 1, 0.5, 1), transform 0.8s ease';
  };

  // 魚がランダムに泳ぐ動き (エサがないときのみ作動)
  useEffect(() => {
    if (pet.stage === GROWTH_STAGES.EGG) return; // 卵は泳がない
    if (foodsInWater.length > 0) return; // エサがあるときはエサの追従ループに任せる

    const interval = setInterval(() => {
      setFishPos(prev => {
        const nextX = Math.max(15, Math.min(85, prev.x + (Math.random() * 30 - 15)));
        const nextY = Math.max(20, Math.min(80, prev.y + (Math.random() * 20 - 10)));
        setIsFlipped(nextX < prev.x);
        return { x: nextX, y: nextY };
      });

      // 時々つぶやく
      const words = [
        "ぷくぷく、いいきもち！", 
        "海はひろいなあ。", 
        "おなかがすいたよー！", 
        "いつもそばにいてくれてありがとう！", 
        "もっといろんなこと知りたいな！",
        "外はどんな世界なのかな？"
      ];
      if (Math.random() < 0.25) {
        setPetMessage(words[Math.floor(Math.random() * words.length)]);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [pet.stage, foodsInWater.length]);

  // 1. エサ自体の落下処理 (100ms周期)
  useEffect(() => {
    if (pet.stage === GROWTH_STAGES.EGG) return;

    const interval = setInterval(() => {
      setFoodsInWater(prevFoods => {
        if (prevFoods.length === 0) return [];

        // エサを等速で下に落とす
        let updated = prevFoods.map(f => ({ ...f, y: f.y + 1.8 }));
        
        // 画面底面近く(88%以上)まで落ちて、魚が一定時間食べられなかったものは自動消滅
        updated = updated.filter(f => f.y < 88);
        return updated;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [pet.stage]);

  // 2. 魚がエサに向かって直線的に高速追従するゲームループ (80ms周期)
  useEffect(() => {
    if (pet.stage === GROWTH_STAGES.EGG || foodsInWater.length === 0) return;

    const interval = setInterval(() => {
      // 画面に存在する一番最初（最古）のエサをターゲットに設定
      const targetFood = foodsInWater[0];
      if (!targetFood) return;

      setFishPos(prevFish => {
        const dx = targetFood.x - prevFish.x;
        const dy = targetFood.y - prevFish.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // 追従時の推進スピード
        const speed = 4.5;
        let nextX = prevFish.x;
        let nextY = prevFish.y;

        if (dist > 0) {
          const stepX = (dx / dist) * Math.min(speed, dist);
          const stepY = (dy / dist) * Math.min(speed, dist);
          nextX = prevFish.x + stepX;
          nextY = prevFish.y + stepY;
        }

        setIsFlipped(nextX < prevFish.x);

        // 接触判定（エサと魚の中心距離が5%未満 ＝ 魚の口に完全に触れた瞬間）
        if (dist < 5.0) {
          // 即時エサを食べる処理を呼び出し、魚がエサに触れた瞬間に完全に消し去る
          eatFood(targetFood.id);
        }

        return { x: nextX, y: nextY };
      });

    }, 80);

    return () => clearInterval(interval);
  }, [foodsInWater, pet.stage]);

  // 簡易アラート表示
  const showAlert = (title, message) => {
    setAlertMessage({ title, message });
  };

  // 卵を温めるお世話
  const tapEgg = () => {
    if (pet.stage !== GROWTH_STAGES.EGG) return;
    
    playBubbleSound(300, 600);
    const nextTaps = pet.eggTaps + 1;
    
    // なでなでハートエフェクト
    setHeartPos({ x: 50, y: 50 });
    setShowHeart(true);
    setTimeout(() => setShowHeart(false), 800);

    if (nextTaps >= 10) {
      setPet(prev => ({
        ...prev,
        stage: GROWTH_STAGES.BABY,
        eggTaps: 10,
        affection: 40
      }));
      setPetMessage("わぁい！生まれたよ！よろしくね！");
      playBubbleSound(400, 1500);
      showAlert("🐣 稚魚が生まれました！", `卵から元気な稚魚が生まれました！名前を「${pet.name}」といいます。美味しいゴハンをあげて、たくさんお世話してあげてください！`);
    } else {
      setPet(prev => ({ ...prev, eggTaps: nextTaps }));
      const remaining = 10 - nextTaps;
      setPetMessage(`トントン…あと ${remaining} 回なでると生まれそう！`);
    }
  };

  // 魚をなでる
  const petFish = (e) => {
    if (pet.stage === GROWTH_STAGES.EGG) return;
    
    // なでなでエフェクトの位置決め
    if (aquariumRef.current) {
      const rect = aquariumRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setHeartPos({ x, y });
    }
    
    playBubbleSound(600, 1000);
    setShowHeart(true);
    setTimeout(() => setShowHeart(false), 800);

    setPet(prev => {
      const newAffection = Math.min(100, prev.affection + 5);
      const newSize = Math.min(1.5, prev.size + 0.01);
      return {
        ...prev,
        affection: newAffection,
        size: newSize
      };
    });
    setPetMessage("えへへ、なでなできもちいいな！");
  };

  // エサを水槽に落とす
  const dropFood = () => {
    if (pet.stage === GROWTH_STAGES.EGG) {
      showAlert("まだ卵です", "卵から生まれてからエサをあげられます。");
      return;
    }
    if (foodCount <= 0) {
      showAlert("エサ切れ", "ショップでサンゴポイント(CP)を使ってエサを購入してください。");
      return;
    }

    setFoodCount(prev => prev - 1);
    playBubbleSound(800, 400);

    const newFood = {
      id: Math.random().toString(36).substring(2, 9),
      x: 20 + Math.random() * 60, // 中央付近に落とす
      y: 10
    };
    setFoodsInWater(prev => [...prev, newFood]);
    setPetMessage("あ！ごはんがおちてきた！");
  };

  // 魚がエサを食べた時の処理 (エサの消滅、満腹度の追加など)
  const eatFood = (foodId) => {
    // 魚が触れた対象のエサを水槽から削除し、表示を消す
    setFoodsInWater(prev => prev.filter(f => f.id !== foodId));
    playBubbleSound(400, 800);
    
    setPet(prev => {
      const newHunger = Math.min(100, prev.hunger + 15);
      const newGrowth = prev.growthProgress + 8;
      
      // 成長度が最大になったら進化判定へ
      if (newGrowth >= 100 && prev.stage < GROWTH_STAGES.ADULT) {
        // 次の成長段階へ進化
        setTimeout(() => triggerEvolution(), 100);
      }

      return {
        ...prev,
        hunger: newHunger,
        growthProgress: Math.min(100, newGrowth)
      };
    });
    setPetMessage("もぐもぐ…美味しい！元気がでてきた！");
  };

  // 水槽を掃除する
  const cleanAquarium = () => {
    if (player.purity >= 100) {
      showAlert("ピカピカです", "水槽はすでに最高に綺麗です！");
      return;
    }
    playBubbleSound(200, 600);
    setPlayer(prev => ({
      ...prev,
      purity: Math.min(100, prev.purity + 15)
    }));
    setPetMessage("わぁ、水がキラキラして気持ちいい！");
  };

  // 進化発動ロジック
  const triggerEvolution = () => {
    setPet(prev => {
      let nextStage = prev.stage;
      let evolvedType = prev.evolveType;

      if (prev.stage === GROWTH_STAGES.BABY) {
        // 稚魚 → 若魚
        nextStage = GROWTH_STAGES.YOUTH;
        setTimeout(() => {
          showAlert("✨ 成長しました！", `「${prev.name}」が「若魚」に成長しました！ここからのあなたの行動（クエストの傾向）によって、成魚になった時の姿が変わります。`);
        }, 100);
      } else if (prev.stage === GROWTH_STAGES.YOUTH) {
        // 若魚 → 成魚 (進化分岐！)
        nextStage = GROWTH_STAGES.ADULT;
        
        // 得点傾向の比較
        const scores = {
          coral_guardian: prev.scoreEco,
          deep_thought: prev.scoreIntel,
          cosmo_tang: prev.scoreAdventure
        };

        const maxScore = Math.max(scores.coral_guardian, scores.deep_thought, scores.cosmo_tang);
        
        if (maxScore === 0) {
          evolvedType = 'plain';
        } else if (maxScore === scores.coral_guardian) {
          evolvedType = 'coral_guardian';
        } else if (maxScore === scores.deep_thought) {
          evolvedType = 'deep_thought';
        } else {
          evolvedType = 'cosmo_tang';
        }

        const evoMeta = EVOLUTION_MASTER[evolvedType];
        setTimeout(() => {
          showAlert("🎉 究極進化！", `「${prev.name}」が『${evoMeta.name}』へと神秘の進化を遂げました！\n【特徴】${evoMeta.description}`);
        }, 100);
      }

      return {
        ...prev,
        stage: nextStage,
        evolveType: evolvedType,
        growthProgress: 0 // 次の成長のためにリセット
      };
    });
  };

  // 経験値＆ポイント獲得処理
  const addExpAndPoints = (expAmount, pointsAmount) => {
    setPlayer(prev => {
      let newExp = prev.exp + expAmount;
      let newLevel = prev.level;
      let currentMax = prev.maxExp;
      let leveledUp = false;

      while (newExp >= currentMax) {
        newExp -= currentMax;
        newLevel += 1;
        currentMax = Math.floor(currentMax * 1.3);
        leveledUp = true;
      }

      if (leveledUp) {
        setTimeout(() => {
          showAlert(
            "🎉 レベルアップ！", 
            `プレイヤーレベル ${newLevel} になりました！ 新しいクエストや機能が解放されます。相棒との絆をもっと深めましょう！`
          );
          playBubbleSound();
        }, 100);
      }

      return {
        ...prev,
        level: newLevel,
        exp: newExp,
        maxExp: currentMax,
        coralPoints: prev.coralPoints + pointsAmount
      };
    });
  };

  // クエスト完了処理
  const completeQuest = (questId) => {
    const quest = QUESTS_MASTER.find(q => q.id === questId);
    if (!quest) return;

    if (completedQuests.includes(questId) && quest.type !== 'daily') {
      showAlert("完了済み", "このメインクエストは既にクリアしています。");
      return;
    }

    if (quest.type === 'daily' && completedQuests.includes(`${questId}_today`)) {
      showAlert("本日は完了済み", "このデイリークエストは明日また挑戦できます！");
      return;
    }

    const compId = quest.type === 'daily' ? `${questId}_today` : questId;
    setCompletedQuests(prev => [...prev, compId]);

    // 相棒（魚）の進化スコアに蓄積
    setPet(prev => {
      let addedEco = 0;
      let addedIntel = 0;
      let addedAdv = 0;

      if (quest.actionType === 'news' || quest.actionType === 'quiz') {
        addedIntel = 15;
      } else if (quest.actionType === 'photo_report' || quest.actionType === 'report') {
        addedEco = 25;
      } else {
        addedAdv = 20;
      }

      const nextGrowth = prev.stage < GROWTH_STAGES.ADULT ? prev.growthProgress + 15 : prev.growthProgress;
      if (nextGrowth >= 100 && prev.stage < GROWTH_STAGES.ADULT) {
        setTimeout(() => triggerEvolution(), 100);
      }

      return {
        ...prev,
        scoreEco: prev.scoreEco + addedEco,
        scoreIntel: prev.scoreIntel + addedIntel,
        scoreAdventure: prev.scoreAdventure + addedAdv,
        growthProgress: Math.min(100, nextGrowth),
        affection: Math.min(100, prev.affection + 10)
      };
    });

    addExpAndPoints(quest.rewardExp, quest.rewardPoints);
    setPlayer(prev => ({ ...prev, purity: Math.min(100, prev.purity + 10) }));

    showAlert(
      "⭐ クエストクリア！", 
      `「${quest.title}」を達成しました！\n【報酬】${quest.rewardPoints}CP / 経験値 +${quest.rewardExp}\n相棒のなつき度と水質もアップしました！`
    );
    playBubbleSound();
  };

  // クイズ回答処理
  const startQuiz = (quest) => {
    setQuizActive(true);
    setQuizIndex(0);
    setSelectedAnswer(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  const handleAnswerSubmit = (optionIdx) => {
    setSelectedAnswer(optionIdx);
    if (optionIdx === QUIZ_LIST[quizIndex].answer) {
      setQuizScore(prev => prev + 1);
    }
  };

  const nextQuizQuestion = () => {
    if (quizIndex < QUIZ_LIST.length - 1) {
      setQuizIndex(prev => prev + 1);
      setSelectedAnswer(null);
    } else {
      setQuizFinished(true);
    }
  };

  const finishQuiz = (questId) => {
    setQuizActive(false);
    if (quizScore === QUIZ_LIST.length) {
      completeQuest(questId);
    } else {
      showAlert("おししい！", `全問正解でクリアとなります（正解数: ${quizScore}/${QUIZ_LIST.length}）。海洋コラムを読んで再挑戦してみましょう！`);
    }
  };

  // 疑似写真アップロード
  const triggerPhotoUpload = (quest) => {
    setPhotoUploadQuest(quest);
    setSimulatedPhoto(null);
    setPhotoSubmitted(false);
  };

  const handleSimulatedPhotoSelect = (photoUrl) => {
    setSimulatedPhoto(photoUrl);
  };

  const submitPhotoQuest = () => {
    if (!simulatedPhoto) return;
    setPhotoSubmitted(true);
    setTimeout(() => {
      completeQuest(photoUploadQuest.id);
      setPhotoUploadQuest(null);
    }, 1500);
  };

  // 疑似GPSチェックイン
  const triggerGpsCheckin = (quest) => {
    setGpsQuest(quest);
    setGpsLoading(true);
    setGpsSuccess(false);

    setTimeout(() => {
      setGpsLoading(false);
      setGpsSuccess(true);
    }, 2000);
  };

  const claimGpsReward = () => {
    completeQuest(gpsQuest.id);
    setGpsQuest(null);
  };

  // 自主レポート提出
  const triggerTextReport = (quest) => {
    setTextReportQuest(quest);
    setReportText("");
  };

  const submitReport = () => {
    if (reportText.trim().length < 10) {
      showAlert("入力不足", "学んだことや感じたことを10文字以上で入力してください。");
      return;
    }
    completeQuest(textReportQuest.id);
    setTextReportQuest(null);
  };

  // セーブデータ完全リセット
  const resetAllData = () => {
    if (window.confirm("本当にデータを初期化しますか？あなただけの相棒、これまでの育成記録はすべて消えてしまいます。")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  // 名前変更
  const changePetName = () => {
    const newName = window.prompt("相棒の新しい名前を入力してください（10文字以内）:", pet.name);
    if (newName && newName.trim().length > 0) {
      setPet(prev => ({ ...prev, name: newName.trim().substring(0, 10) }));
    }
  };

  // ショップでエサ購入
  const buyFood = () => {
    if (player.coralPoints < 30) {
      showAlert("ポイント不足", "エサ1個は30CPです。クエストに挑戦してポイントを貯めましょう。");
      return;
    }
    setPlayer(prev => ({ ...prev, coralPoints: prev.coralPoints - 30 }));
    setFoodCount(prev => prev + 1);
    playBubbleSound(500, 1000);
    setPetMessage("わぁ！エサを買ってくれたんだね！");
  };

  // 生物アセットの描画
  const renderSVGPet = () => {
    if (pet.stage === GROWTH_STAGES.EGG) {
      // 卵の描画
      const progressPercent = (pet.eggTaps / 10) * 100;
      return (
        <div className="relative flex flex-col items-center justify-center cursor-pointer select-none group" onClick={tapEgg}>
          <svg viewBox="0 0 100 120" className="w-24 h-28 drop-shadow-2xl animate-bounce">
            {/* 卵の体 */}
            <ellipse cx="50" cy="60" rx="35" ry="48" fill="url(#eggGrad)" stroke="#a5f3fc" strokeWidth="3" />
            
            {/* 卵の斑点やハイライト */}
            <circle cx="38" cy="40" r="8" fill="#38bdf8" opacity="0.6" />
            <circle cx="62" cy="75" r="10" fill="#f472b6" opacity="0.4" />
            <ellipse cx="50" cy="80" rx="18" ry="12" fill="#e0f2fe" opacity="0.2" />
            
            {/* 孵化間近のヒビ */}
            {pet.eggTaps >= 5 && (
              <path d="M 50 20 L 48 35 L 55 45 L 45 60 L 52 75" stroke="#0891b2" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            )}
            {pet.eggTaps >= 8 && (
              <path d="M 35 50 L 45 60 L 38 72 L 48 85" stroke="#0891b2" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            )}

            <defs>
              <radialGradient id="eggGrad" cx="40%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#ecfeff" />
                <stop offset="60%" stopColor="#cffafe" />
                <stop offset="100%" stopColor="#22d3ee" />
              </radialGradient>
            </defs>
          </svg>
          <div className="absolute -bottom-8 bg-slate-950/80 border border-slate-800 rounded-full py-1 px-4 text-xs font-bold text-cyan-300 shadow-xl flex items-center gap-1.5 whitespace-nowrap">
            <span>トントン温める ({progressPercent}%)</span>
          </div>
        </div>
      );
    }

    // 稚魚、若魚、成魚の描画
    let svgType = 'fish_baby';
    let currentMeta = { color: 'from-cyan-300 to-sky-400' };

    if (pet.stage === GROWTH_STAGES.BABY) {
      svgType = 'fish_baby';
    } else if (pet.stage === GROWTH_STAGES.YOUTH) {
      svgType = 'fish_youth';
      currentMeta = { color: 'from-amber-400 to-orange-500' };
    } else {
      const evo = EVOLUTION_MASTER[pet.evolveType] || EVOLUTION_MASTER.plain;
      svgType = evo.svgType;
      currentMeta = evo;
    }

    return (
      <div 
        className="w-full h-full relative" 
        style={{ transform: `scaleX(${isFlipped ? -1 : 1})` }}
      >
        {svgType === 'fish_baby' && (
          <svg viewBox="0 0 100 60" className="w-full h-full drop-shadow-md">
            <ellipse cx="50" cy="30" rx="22" ry="14" fill="#67e8f9" />
            <circle cx="65" cy="24" r="3" fill="white" />
            <circle cx="66" cy="24" r="1.5" fill="black" />
            <path d="M 28 30 L 12 18 L 16 30 L 12 42 Z" fill="#22d3ee" />
            {/* 小さなひれ */}
            <path d="M 45 40 Q 40 48 36 42" stroke="#22d3ee" strokeWidth="4" fill="none" strokeLinecap="round" />
          </svg>
        )}

        {svgType === 'fish_youth' && (
          <svg viewBox="0 0 100 60" className="w-full h-full drop-shadow-lg">
            <ellipse cx="50" cy="30" rx="28" ry="18" fill="#fbbf24" />
            <circle cx="68" cy="22" r="3.5" fill="white" />
            <circle cx="69" cy="22" r="1.5" fill="black" />
            {/* 縞模様 */}
            <path d="M 42 13 Q 46 30 42 47" stroke="#f59e0b" strokeWidth="5" fill="none" />
            <path d="M 22 30 L 5 15 L 10 30 L 5 45 Z" fill="#f59e0b" stroke="#d97706" strokeWidth="1" />
          </svg>
        )}

        {svgType === 'fish_orange' && (
          <svg viewBox="0 0 100 60" className="w-full h-full drop-shadow-xl">
            <ellipse cx="50" cy="30" rx="33" ry="21" fill="#f97316" />
            <path d="M 35 10 Q 40 30 35 50 M 55 9 Q 60 30 55 51" stroke="white" strokeWidth="7" fill="none" />
            <circle cx="70" cy="23" r="4" fill="white" />
            <circle cx="71" cy="23" r="2" fill="black" />
            <path d="M 17 30 L 2 13 L 6 30 L 2 47 Z" fill="#ea580c" />
          </svg>
        )}

        {svgType === 'fish_coral' && (
          <svg viewBox="0 0 100 60" className="w-full h-full drop-shadow-xl">
            <ellipse cx="50" cy="30" rx="32" ry="22" fill="#ec4899" />
            {/* サンゴ模様 */}
            <path d="M 30 18 Q 20 10 25 5 M 45 10 Q 40 2 43 -4 M 60 14 Q 65 5 70 8" stroke="#f472b6" strokeWidth="4" fill="none" strokeLinecap="round" />
            <circle cx="70" cy="25" r="4.5" fill="white" />
            <circle cx="71" cy="25" r="2" fill="black" />
            <path d="M 18 30 L 3 10 L 8 30 L 3 50 Z" fill="#db2777" />
          </svg>
        )}

        {svgType === 'fish_deep' && (
          <svg viewBox="0 0 100 60" className="w-full h-full drop-shadow-xl">
            <ellipse cx="50" cy="30" rx="34" ry="20" fill="#312e81" stroke="#38bdf8" strokeWidth="1" />
            {/* 発光するアンテナ */}
            <path d="M 70 15 Q 85 -5 95 -2" stroke="#38bdf8" strokeWidth="2.5" fill="none" />
            <circle cx="95" cy="-2" r="4" fill="#38bdf8" className="animate-pulse" />
            <circle cx="68" cy="24" r="4" fill="#38bdf8" />
            <circle cx="68" cy="24" r="1.5" fill="#e0f2fe" />
            {/* 知的な模様 */}
            <path d="M 28 30 Q 45 25 60 30" stroke="rgba(56, 189, 248, 0.4)" strokeWidth="3" fill="none" />
            <path d="M 16 30 L 1 15 L 5 30 L 1 45 Z" fill="#1e1b4b" stroke="#38bdf8" strokeWidth="1" />
          </svg>
        )}

        {svgType === 'fish_cosmo' && (
          <svg viewBox="0 0 100 60" className="w-full h-full drop-shadow-xl">
            <ellipse cx="50" cy="30" rx="32" ry="22" fill="#1e3a8a" />
            {/* 星屑模様 */}
            <circle cx="38" cy="20" r="1.5" fill="#fbbf24" />
            <circle cx="45" cy="40" r="1" fill="#fff" />
            <circle cx="58" cy="22" r="2" fill="#f59e0b" className="animate-ping" style={{ animationDuration: '3s' }} />
            <circle cx="32" cy="35" r="1.5" fill="#38bdf8" />
            {/* 黄色いアクセント */}
            <path d="M 28 12 Q 50 10 65 24 L 28 12" fill="#fbbf24" />
            <circle cx="72" cy="26" r="3.5" fill="#fbbf24" />
            <circle cx="73" cy="26" r="1.5" fill="black" />
            <path d="M 18 30 L 3 12 L 8 30 L 3 48 Z" fill="#f59e0b" />
          </svg>
        )}
      </div>
    );
  };

  const availableQuests = QUESTS_MASTER.filter(q => q.minLevel <= player.level);
  const isQuestCompleted = (qId) => completedQuests.includes(qId) || completedQuests.includes(`${qId}_today`);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none overflow-x-hidden">
      
      {/* --- ヘッダー --- */}
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 py-3 px-4 md:px-8 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <Wind className="w-8 h-8 text-cyan-400 animate-pulse" />
          <div>
            <h1 className="text-base md:text-lg font-bold bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent flex items-center gap-1.5">
              秘密のマイアクア
            </h1>
            <p className="text-[10px] text-slate-400 hidden sm:block">私と相棒だけの、誰にも見せない静かな海</p>
          </div>
        </div>

        {/* ユーザー簡易ステータス */}
        <div className="flex items-center gap-3 md:gap-5 text-sm">
          {/* レベル・経験値 */}
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-1 font-bold">
              <span className="text-cyan-400 text-[10px] tracking-wider">プレイヤー Lv.</span>
              <span className="text-sm text-white">{player.level}</span>
            </div>
            <div className="w-16 md:w-24 bg-slate-800 h-1 rounded-full overflow-hidden mt-0.5">
              <div 
                className="bg-gradient-to-r from-cyan-400 to-emerald-400 h-full transition-all duration-500"
                style={{ width: `${(player.exp / player.maxExp) * 100}%` }}
              />
            </div>
          </div>

          {/* サンゴポイント */}
          <div className="flex items-center gap-1.5 bg-slate-800/80 border border-slate-700/60 px-2.5 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-extrabold text-amber-300 text-xs">{player.coralPoints}</span>
            <span className="text-[9px] text-amber-500/80 font-bold">CP</span>
          </div>

          {/* サウンドオンオフ */}
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)} 
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>
        </div>
      </header>

      {/* --- メインレイアウト --- */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        
        {/* 左側：水槽（アクアリウム表示） */}
        <div 
          className={`flex-1 relative transition-all duration-1000 overflow-hidden flex flex-col ${activeTab === 'aquarium' ? 'h-[65vh] md:h-auto' : 'h-24 md:w-72 md:h-auto border-r border-slate-800'}`}
          style={{ background: getAquariumBg() }}
        >
          
          {/* 水質フィルタ */}
          <div 
            className="absolute inset-0 transition-all duration-1000 pointer-events-none z-10"
            style={{
              backgroundColor: `rgba(${Math.round(200 * (1 - player.purity / 100))}, ${Math.round(180 * (player.purity / 100))}, 255, ${0.04 * (1 - player.purity / 100)})`,
              backdropFilter: `blur(${(1 - player.purity / 100) * 1.5}px)`,
              backgroundImage: player.purity > 50 
                ? 'radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0) 70%)'
                : 'none',
              boxShadow: 'inset 0 0 100px rgba(0, 0, 0, 0.15)'
            }}
          />

          {/* 泡 */}
          {bubbles.map(bubble => (
            <div
              key={bubble.id}
              className="absolute bottom-0 bg-white/20 rounded-full animate-bubble pointer-events-none"
              style={{
                left: `${bubble.x}%`,
                width: `${bubble.size}px`,
                height: `${bubble.size}px`,
                animationDuration: `${bubble.speed}s`,
                filter: 'blur(0.5px)'
              }}
            />
          ))}

          {/* 落ちてくるエサ */}
          {foodsInWater.map(f => (
            <div
              key={f.id}
              className="absolute w-3.5 h-3.5 bg-gradient-to-br from-green-300 to-emerald-600 rounded-full border border-emerald-200 shadow-md z-20 pointer-events-none"
              style={{ left: `${f.x}%`, top: `${f.y}%` }}
            />
          ))}

          {/* ハートエフェクト */}
          {showHeart && (
            <div 
              className="absolute z-30 pointer-events-none animate-heart-float"
              style={{ left: `${heartPos.x}%`, top: `${heartPos.y}%` }}
            >
              <Heart className="w-8 h-8 text-rose-500 fill-rose-500" />
            </div>
          )}

          {/* 完全ソロ保障表示 */}
          <div className="absolute top-3 left-3 z-20 bg-slate-900/70 backdrop-blur px-2.5 py-1 rounded-lg border border-slate-800/40 text-[9px] text-slate-400">
            完全ソロ / 自動保存中 🔒
          </div>

          {/* 水質の簡易インジケータ */}
          <div className="absolute top-3 right-3 z-20 bg-slate-900/70 backdrop-blur px-2.5 py-1 rounded-lg border border-slate-800/40 flex items-center gap-1.5 text-[9px]">
            <Droplets className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">水質:</span>
            <span className="font-bold text-cyan-300">{player.purity}%</span>
          </div>

          {/* 水槽のメイン空間 */}
          <div 
            ref={aquariumRef}
            className="flex-1 relative min-h-[220px] w-full"
            onClick={petFish}
          >
            {/* 相棒（魚 or 卵）のレンダリング */}
            {pet.stage === GROWTH_STAGES.EGG ? (
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                {renderSVGPet()}
              </div>
            ) : (
              <div 
                className="absolute z-20 cursor-pointer select-none"
                style={{
                  left: `${fishPos.x}%`,
                  top: `${fishPos.y}%`,
                  transform: `translate(-50%, -50%) scale(${pet.size})`,
                  transition: getFishTransition(),
                  width: '64px',
                  height: '42px'
                }}
              >
                {renderSVGPet()}
                
                {/* 魚の名前タグ */}
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-950/80 border border-slate-800 rounded-full px-2 py-0.5 text-[9px] font-bold text-white shadow whitespace-nowrap opacity-75">
                  {pet.name}
                </div>
              </div>
            )}

            {/* 水草などの静的背景デコレーション */}
            <div className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none opacity-40 z-10 flex justify-between px-10">
              <svg viewBox="0 0 60 120" className="w-8 h-16 fill-emerald-600">
                <path d="M 30 110 Q 15 80 30 50 Q 45 20 30 5 L 35 5 Q 50 25 35 50 Q 20 80 35 110 Z" />
              </svg>
              <svg viewBox="0 0 60 120" className="w-10 h-20 fill-emerald-500">
                <path d="M 30 110 Q 45 80 30 50 Q 15 20 30 5 L 35 5 Q 20 25 35 50 Q 50 80 35 110 Z" />
              </svg>
            </div>
          </div>

          {/* 相棒のつぶやきバルーン */}
          <div className="absolute bottom-16 left-4 right-4 z-20 flex justify-center pointer-events-none">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl py-2 px-4 text-xs font-medium text-slate-200 shadow-xl max-w-xs text-center relative animate-pulse pointer-events-auto">
              {petMessage}
              <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-900 border-r border-b border-slate-800 rotate-45" />
            </div>
          </div>

          {/* お世話クイックメニュー */}
          {activeTab === 'aquarium' && (
            <div className="bg-slate-900/80 backdrop-blur-md border-t border-slate-800/80 p-3 flex gap-2 justify-center items-center z-20">
              <button
                disabled={pet.stage === GROWTH_STAGES.EGG}
                onClick={dropFood}
                className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition"
              >
                🍙 エサをあげる (所持: {foodCount})
              </button>
              <button
                onClick={cleanAquarium}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition"
              >
                🧹 水槽の掃除
              </button>
            </div>
          )}
        </div>

        {/* 右側：コンテンツタブ */}
        <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden border-t md:border-t-0 border-slate-800">
          
          {/* ナビゲーション */}
          <div className="flex bg-slate-900/60 backdrop-blur border-b border-slate-800 p-1">
            <button 
              onClick={() => { setActiveTab('aquarium'); playBubbleSound(); }} 
              className={`flex-1 py-3 text-xs font-bold flex flex-col items-center gap-1 rounded-lg transition-all ${activeTab === 'aquarium' ? 'bg-cyan-950/60 text-cyan-400 border border-cyan-800/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Wind className="w-4 h-4" />
              <span>マイ・アクア</span>
            </button>

            <button 
              onClick={() => { setActiveTab('quests'); playBubbleSound(); }} 
              className={`flex-1 py-3 text-xs font-bold flex flex-col items-center gap-1 rounded-lg transition-all ${activeTab === 'quests' ? 'bg-cyan-950/60 text-cyan-400 border border-cyan-800/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Compass className="w-4 h-4" />
              <span>クエスト</span>
            </button>

            <button 
              onClick={() => { setActiveTab('encyclopedia'); playBubbleSound(); }} 
              className={`flex-1 py-3 text-xs font-bold flex flex-col items-center gap-1 rounded-lg transition-all ${activeTab === 'encyclopedia' ? 'bg-cyan-950/60 text-cyan-400 border border-cyan-800/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <BookOpen className="w-4 h-4" />
              <span>海洋図鑑コラム</span>
            </button>

            <button 
              onClick={() => { setActiveTab('mypage'); playBubbleSound(); }} 
              className={`flex-1 py-3 text-xs font-bold flex flex-col items-center gap-1 rounded-lg transition-all ${activeTab === 'mypage' ? 'bg-cyan-950/60 text-cyan-400 border border-cyan-800/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <User className="w-4 h-4" />
              <span>マイページ</span>
            </button>
          </div>

          {/* タブコンテンツ */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-24">
            
            {/* 1. お世話・ステータス */}
            {activeTab === 'aquarium' && (
              <div className="space-y-4">
                
                {/* 相棒の現在の詳細ステータス */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block">相棒の名前</span>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-base text-slate-100">{pet.name}</h3>
                        <button 
                          onClick={changePetName} 
                          className="text-[10px] text-cyan-400 hover:underline"
                        >
                          [名前変更]
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">成長段階</span>
                      <span className="text-xs font-bold text-cyan-300">
                        {pet.stage === GROWTH_STAGES.EGG && '🥚 卵'}
                        {pet.stage === GROWTH_STAGES.BABY && '🐟 稚魚'}
                        {pet.stage === GROWTH_STAGES.YOUTH && '🐬 若魚'}
                        {pet.stage === GROWTH_STAGES.ADULT && `🌟 成魚(${EVOLUTION_MASTER[pet.evolveType].name})`}
                      </span>
                    </div>
                  </div>

                  {/* 育成パラメータ */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="bg-slate-950/60 border border-slate-850 p-2.5 rounded-xl text-xs space-y-1">
                      <span className="text-slate-500 block text-[10px]">お腹の満たされ度</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-amber-400">{pet.stage === GROWTH_STAGES.EGG ? '-' : `${pet.hunger}%`}</span>
                        <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className="bg-amber-400 h-full transition-all" style={{ width: pet.stage === GROWTH_STAGES.EGG ? '0%' : `${pet.hunger}%` }} />
                        </div>
                      </div>
                    </div>
                    <div className="bg-slate-950/60 border border-slate-850 p-2.5 rounded-xl text-xs space-y-1">
                      <span className="text-slate-500 block text-[10px]">なつき度 (絆)</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-rose-400">{pet.affection}%</span>
                        <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className="bg-rose-400 h-full transition-all" style={{ width: `${pet.affection}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 成長進化ゲージ */}
                  {pet.stage < GROWTH_STAGES.ADULT && (
                    <div className="bg-slate-950/40 p-3 rounded-xl space-y-1 text-xs">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>次の進化までの成長度</span>
                        <span>{pet.growthProgress}%</span>
                      </div>
                      <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden p-0.5">
                        <div 
                          className="bg-gradient-to-r from-cyan-400 to-purple-500 h-full rounded-full transition-all duration-500"
                          style={{ width: `${pet.growthProgress}%` }}
                        />
                      </div>
                      <p className="text-[9px] text-slate-500 leading-relaxed pt-1">
                        ※エサやりやクエストクリアで成長します。100%になると次の形態へ変化します。
                      </p>
                    </div>
                  )}

                  {/* アビリティ傾向 */}
                  {pet.stage === GROWTH_STAGES.YOUTH && (
                    <div className="bg-slate-950/50 p-3 rounded-xl space-y-2">
                      <span className="text-[10px] text-slate-400 block font-bold">現在の進化傾向（アクションで蓄積）</span>
                      <div className="space-y-1.5 text-[10px]">
                        <div className="flex justify-between items-center">
                          <span className="text-pink-400 font-medium">🌿 環境保全(エコ)</span>
                          <span className="font-bold">{pet.scoreEco} pt</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-indigo-400 font-medium">🧠 海洋知識(クイズ)</span>
                          <span className="font-bold">{pet.scoreIntel} pt</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-blue-400 font-medium">🗺️ リアル冒険(チェックイン)</span>
                          <span className="font-bold">{pet.scoreAdventure} pt</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* エサ購入ショップ */}
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 flex justify-between items-center">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-slate-200">ショップ: エサの補給</h4>
                    <p className="text-[10px] text-slate-500">エサ1個 ＝ 30 CP（サンゴポイント）</p>
                  </div>
                  <button
                    onClick={buyFood}
                    className="bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold px-4 py-1.5 rounded-xl text-xs border border-slate-700/60 flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    エサを購入 (+1)
                  </button>
                </div>

                {/* ガイドコラム */}
                <div className="bg-cyan-950/10 border border-cyan-900/30 rounded-2xl p-4 flex gap-3 items-center">
                  <Info className="w-6 h-6 text-cyan-400 flex-shrink-0" />
                  <p className="text-xs text-slate-400 leading-relaxed">
                    <strong>遊び方：</strong> 相棒を育てるにはエサと環境（水質）が必要です。クイズやお魚料理の撮影、水族館への外出など「クエスト」をこなすことで相棒が進化し、地球の海を美しく保つ意識が自然と身につきます。
                  </p>
                </div>
              </div>
            )}

            {/* 2. 段階式クエストシステム */}
            {activeTab === 'quests' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-1">
                  <div>
                    <h2 className="text-base font-bold text-white">クエスト・任務</h2>
                    <p className="text-xs text-slate-400">レベルが上がると、実際の海の活動に近い本格的なエコ任務が解放されます。</p>
                  </div>
                  <div className="flex bg-slate-900 rounded-lg p-0.5 border border-slate-800 text-xs">
                    <button 
                      onClick={() => setActiveQuestTab('all')} 
                      className={`px-2.5 py-1 rounded-md transition ${activeQuestTab === 'all' ? 'bg-cyan-950 text-cyan-300 font-bold' : 'text-slate-400'}`}
                    >
                      すべて
                    </button>
                    <button 
                      onClick={() => setActiveQuestTab('daily')} 
                      className={`px-2.5 py-1 rounded-md transition ${activeQuestTab === 'daily' ? 'bg-cyan-950 text-cyan-300 font-bold' : 'text-slate-400'}`}
                    >
                      日常
                    </button>
                    <button 
                      onClick={() => setActiveQuestTab('main')} 
                      className={`px-2.5 py-1 rounded-md transition ${activeQuestTab === 'main' ? 'bg-cyan-950 text-cyan-300 font-bold' : 'text-slate-400'}`}
                    >
                      課外活動
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {availableQuests
                    .filter(q => activeQuestTab === 'all' || q.type === activeQuestTab)
                    .map((quest) => {
                      const completed = isQuestCompleted(quest.id);

                      return (
                        <div 
                          key={quest.id} 
                          className={`bg-slate-900/60 border rounded-2xl p-4 transition duration-300 ${completed ? 'border-emerald-900/60 bg-emerald-950/10 opacity-75' : 'border-slate-800 hover:border-slate-700/80'}`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${quest.type === 'daily' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'}`}>
                                  {quest.type === 'daily' ? '毎日' : `Phase ${quest.phase}`}
                                </span>
                                <span className="text-[10px] text-slate-500">解放Lv.{quest.minLevel}</span>
                              </div>
                              <h3 className="font-bold text-slate-100 text-sm md:text-base mt-1">{quest.title}</h3>
                              <p className="text-xs text-slate-400 leading-relaxed mt-1">{quest.desc}</p>
                            </div>

                            {completed ? (
                              <div className="flex items-center gap-1 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full text-xs font-bold">
                                <CheckCircle className="w-3.5 h-3.5" />
                                クリア
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  playBubbleSound();
                                  if (quest.actionType === 'news') {
                                    setShowNewsModal(true);
                                  } else if (quest.actionType === 'quiz') {
                                    startQuiz(quest);
                                  } else if (quest.actionType === 'photo' || quest.actionType === 'photo_report') {
                                    triggerPhotoUpload(quest);
                                  } else if (quest.actionType === 'gps_photo') {
                                    triggerGpsCheckin(quest);
                                  } else if (quest.actionType === 'report') {
                                    triggerTextReport(quest);
                                  }
                                }}
                                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold px-3 py-1.5 rounded-full text-xs transition shadow-lg flex items-center gap-1 flex-shrink-0"
                              >
                                挑戦する
                              </button>
                            )}
                          </div>

                          {/* 報酬プレビュー */}
                          <div className="flex items-center gap-3 mt-3 pt-2.5 border-t border-slate-800/60 text-[10px] text-slate-400">
                            <span>クリア報酬:</span>
                            <span className="flex items-center gap-1 text-amber-400 font-bold">
                              <Sparkles className="w-3 h-3" />
                              {quest.rewardPoints}CP
                            </span>
                            <span className="flex items-center gap-1 text-cyan-300">
                              +{quest.rewardExp} EXP
                            </span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* 3. 海洋図鑑コラム */}
            {activeTab === 'encyclopedia' && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-base font-bold text-white">海洋図鑑コラム</h2>
                  <p className="text-xs text-slate-400">相棒となる可能性を秘めた姿の紹介と、現実の海で起きていることを学びましょう。</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {Object.values(EVOLUTION_MASTER).map((item) => (
                    <div key={item.id} className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 flex flex-col sm:flex-row gap-4">
                      {/* 図鑑アセットグラフィック */}
                      <div className="w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center p-2 mx-auto sm:mx-0">
                        {item.id === 'plain' && (
                          <svg viewBox="0 0 100 60" className="w-full h-full drop-shadow-md">
                            <ellipse cx="50" cy="30" rx="30" ry="18" fill="#f97316" />
                            <path d="M 17 30 L 2 13 L 6 30 L 2 47 Z" fill="#ea580c" />
                            <circle cx="70" cy="23" r="3" fill="white" />
                          </svg>
                        )}
                        {item.id === 'coral_guardian' && (
                          <svg viewBox="0 0 100 60" className="w-full h-full">
                            <ellipse cx="50" cy="30" rx="30" ry="20" fill="#ec4899" />
                            <path d="M 18 30 L 3 10 L 8 30 L 3 50 Z" fill="#db2777" />
                            <circle cx="70" cy="25" r="4" fill="white" />
                          </svg>
                        )}
                        {item.id === 'deep_thought' && (
                          <svg viewBox="0 0 100 60" className="w-full h-full">
                            <ellipse cx="50" cy="30" rx="30" ry="18" fill="#312e81" stroke="#38bdf8" />
                            <circle cx="90" cy="10" r="3" fill="#38bdf8" />
                            <path d="M 70 20 Q 80 5 90 10" stroke="#38bdf8" fill="none" />
                            <circle cx="68" cy="24" r="3" fill="#38bdf8" />
                          </svg>
                        )}
                        {item.id === 'cosmo_tang' && (
                          <svg viewBox="0 0 100 60" className="w-full h-full">
                            <ellipse cx="50" cy="30" rx="30" ry="20" fill="#1e3a8a" />
                            <circle cx="40" cy="20" r="1.5" fill="#fbbf24" />
                            <circle cx="72" cy="26" r="3.5" fill="#fbbf24" />
                            <path d="M 18 30 L 3 12 L 8 30 L 3 48 Z" fill="#f59e0b" />
                          </svg>
                        )}
                      </div>

                      <div className="flex-1 space-y-1.5 text-center sm:text-left">
                        <div className="flex items-center gap-2 justify-center sm:justify-start">
                          <h3 className="font-extrabold text-slate-100 text-sm">{item.name}</h3>
                          <span className="text-[9px] bg-cyan-950 text-cyan-400 font-bold px-2 py-0.5 rounded-full">
                            {item.accentText}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {item.description}
                        </p>
                        
                        {/* 知的好奇心を刺激する豆知識 */}
                        <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-850 text-[10px] text-slate-400 text-left">
                          <strong className="text-cyan-400 block mb-0.5">💡 海洋エコ豆知識:</strong>
                          {item.id === 'coral_guardian' && 'サンゴ礁は「海のオアシス」と呼ばれ、全海洋生物の25%が暮らしています。私たちが生活排水を抑えることやプラスチックごみを減らすことが、海の生態系の中心を守ることに直結します。'}
                          {item.id === 'deep_thought' && '地球上の酸素の半分以上は、熱帯雨林ではなく海洋の微細藻類や植物プランクトンが作り出しています。海の知識を学び、実態を知るだけで、自然を守る最初の一歩を踏み出せています。'}
                          {item.id === 'cosmo_tang' && '街中のポイ捨てゴミは、雨風により川へと運ばれ、世界中の大洋を巡って海の生物に牙を剥きます。お散歩ついでに身の回りのゴミを一つ拾うだけでも、遠い星空のような青い海を守る大いなる旅路に繋がっています。'}
                          {item.id === 'plain' && '身近に食べるお魚にも生態系のストーリーがあります。「サステナブル・シーフード」と呼ばれる、適切な管理のもと捕獲された魚を選ぶなど、毎日の食卓にもやさしい選択が溢れています。'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. マイページ */}
            {activeTab === 'mypage' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-base font-bold text-white">マイページ</h2>
                  <p className="text-xs text-slate-400">成長記録の確認、及びローカルデータのバックアップ・管理。</p>
                </div>

                {/* 統計パラメータ */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 text-center">
                    <span className="text-[11px] text-slate-400 block">完了したミッション</span>
                    <span className="text-xl font-extrabold text-cyan-400 block mt-1">
                      {completedQuests.length} <span className="text-xs font-normal text-slate-400">個</span>
                    </span>
                  </div>
                  <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 text-center">
                    <span className="text-[11px] text-slate-400 block">相棒との絆 (なつき度)</span>
                    <span className="text-xl font-extrabold text-rose-400 block mt-1">
                      {pet.affection} <span className="text-xs font-normal text-slate-400">%</span>
                    </span>
                  </div>
                </div>

                {/* 設計の理由 */}
                <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-5 space-y-2.5">
                  <h3 className="font-bold text-xs text-slate-200 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-cyan-400" />
                    本サイトが完全ソロ・匿名設計である理由
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    他人のSNSの動向や、「いいね」の数を気にして疲れてしまう中高生が増えています。この「秘密のマイアクア」は、あえてチャットやフレンドといった他者交流機能を一切排除しています。
                    自分の純粋な興味関心と、愛おしい相棒とのつながりだけを見つめ、安心してリアルでの一歩を踏み出してもらうための、完全に保護された秘密基地（シェルター）です。
                  </p>
                </div>

                {/* データ消去・設定 */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-4">
                  <h3 className="font-bold text-xs text-slate-300 uppercase tracking-wider">セーブデータ管理</h3>
                  <button
                    onClick={resetAllData}
                    className="w-full bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/60 text-rose-300 font-bold py-2 rounded-xl text-xs transition flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" />
                    データを初期化する
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </main>

      {/* --- クエスト用モーダル群 --- */}

      {/* A) ニュース閲覧クエストモーダル */}
      {showNewsModal && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 space-y-4 relative shadow-2xl">
            <button 
              onClick={() => { setShowNewsModal(false); playBubbleSound(); }} 
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-full hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-cyan-400 bg-cyan-900/20 px-2.5 py-0.5 rounded-full">
                ニュースを読む任務
              </span>
              <h3 className="font-bold text-base text-slate-100">{NEWS_LIST[currentNewsIndex].title}</h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/80 p-4 rounded-2xl border border-slate-800/80">
              {NEWS_LIST[currentNewsIndex].content}
            </p>

            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={() => {
                  setCurrentNewsIndex((prev) => (prev + 1) % NEWS_LIST.length);
                  playBubbleSound();
                }}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-4 py-2 rounded-full text-xs transition"
              >
                次のコラムを読む
              </button>
              <button
                onClick={() => {
                  completeQuest('q_news');
                  setShowNewsModal(false);
                }}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold px-5 py-2 rounded-full text-xs transition shadow-lg"
              >
                読んだことを相棒に教える
              </button>
            </div>
          </div>
        </div>
      )}

      {/* B) クイズクエストモーダル */}
      {quizActive && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 space-y-4 relative shadow-2xl">
            <button 
              onClick={() => { setQuizActive(false); playBubbleSound(); }} 
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-full hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {!quizFinished ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-amber-400 bg-amber-950/50 border border-amber-800/30 px-2.5 py-0.5 rounded-full">
                    海洋知識クイズ 第 {quizIndex + 1} 問 / 全 {QUIZ_LIST.length} 問
                  </span>
                  <span className="text-xs text-slate-400">正解: {quizScore}</span>
                </div>

                <h4 className="font-bold text-slate-100 text-sm leading-relaxed">
                  {QUIZ_LIST[quizIndex].question}
                </h4>

                <div className="space-y-2.5">
                  {QUIZ_LIST[quizIndex].options.map((option, idx) => {
                    const isSelected = selectedAnswer === idx;
                    const isCorrect = QUIZ_LIST[quizIndex].answer === idx;
                    let btnColor = "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700/60";
                    
                    if (selectedAnswer !== null) {
                      if (isCorrect) {
                        btnColor = "bg-emerald-950/40 text-emerald-300 border-emerald-500";
                      } else if (isSelected) {
                        btnColor = "bg-rose-950/40 text-rose-300 border-rose-500";
                      } else {
                        btnColor = "bg-slate-800/40 text-slate-500 border-slate-800 opacity-60";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={selectedAnswer !== null}
                        onClick={() => handleAnswerSubmit(idx)}
                        className={`w-full text-left p-3 rounded-2xl border text-xs leading-relaxed transition ${btnColor}`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>

                {selectedAnswer !== null && (
                  <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800/60 text-[10px] leading-relaxed text-slate-300">
                    <strong className="text-amber-400 block mb-0.5">💡 解説:</strong>
                    {QUIZ_LIST[quizIndex].explanation}
                  </div>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    disabled={selectedAnswer === null}
                    onClick={nextQuizQuestion}
                    className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold px-4 py-2 rounded-full text-xs transition flex items-center gap-1.5 shadow-lg"
                  >
                    {quizIndex === QUIZ_LIST.length - 1 ? '最終判定へ' : '次の問題へ'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-center">
                <div className="w-14 h-14 bg-cyan-950/60 rounded-full flex items-center justify-center mx-auto text-cyan-400">
                  <HelpCircle className="w-8 h-8" />
                </div>
                <h3 className="font-extrabold text-base text-slate-100">クイズ完了</h3>
                <p className="text-xs text-slate-300">
                  あなたの正解数: <span className="text-base font-bold text-amber-400">{quizScore} / {QUIZ_LIST.length}</span>
                </p>
                
                {quizScore === QUIZ_LIST.length ? (
                  <p className="text-[11px] text-emerald-400 bg-emerald-950/40 border border-emerald-800/30 p-3 rounded-2xl">
                    全問正解！素晴らしい海洋知性です。相棒も喜んでいます！
                  </p>
                ) : (
                  <p className="text-[11px] text-rose-300 bg-rose-950/30 border border-rose-900/30 p-3 rounded-2xl">
                    全問正解で相棒との絆・CPが解放されます。図鑑をよく読んで再チャレンジしましょう。
                  </p>
                )}

                <div className="flex justify-center pt-2">
                  <button
                    onClick={() => finishQuiz('q_quiz')}
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold px-6 py-2 rounded-full text-xs transition shadow-lg"
                  >
                    閉じる
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* C) 写真記録クエストモーダル */}
      {photoUploadQuest && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 space-y-4 relative shadow-2xl">
            <button 
              onClick={() => { setPhotoUploadQuest(null); playBubbleSound(); }} 
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-full hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-cyan-400 bg-cyan-900/20 px-2.5 py-0.5 rounded-full">
                リアル写真任務
              </span>
              <h3 className="font-bold text-base text-slate-100">{photoUploadQuest.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{photoUploadQuest.desc}</p>
            </div>

            <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-850 space-y-3">
              <label className="block text-xs font-bold text-slate-300">活動写真を記録（ダミー選択）</label>
              
              {!simulatedPhoto ? (
                <div className="grid grid-cols-2 gap-2">
                  {photoUploadQuest.id === 'q_photo_fish' && (
                    <>
                      <button 
                        onClick={() => handleSimulatedPhotoSelect('🍣 お寿司屋さんの記録')}
                        className="bg-slate-850 hover:bg-slate-800 border border-slate-750 rounded-xl p-3 text-[10px] text-slate-300"
                      >
                        🍣 美味しいお寿司
                      </button>
                      <button 
                        onClick={() => handleSimulatedPhotoSelect('🐟 サバの味噌煮の記録')}
                        className="bg-slate-850 hover:bg-slate-800 border border-slate-750 rounded-xl p-3 text-[10px] text-slate-300"
                      >
                        🐟 焼き魚のお弁当
                      </button>
                    </>
                  )}
                  {photoUploadQuest.id === 'q_water_body' && (
                    <>
                      <button 
                        onClick={() => handleSimulatedPhotoSelect('🌊 近所のきれいな海岸風景の記録')}
                        className="bg-slate-850 hover:bg-slate-800 border border-slate-750 rounded-xl p-3 text-[10px] text-slate-300"
                      >
                        🌊 近所の海岸・浜辺
                      </button>
                      <button 
                        onClick={() => handleSimulatedPhotoSelect('🏞️ 川のせせらぎと緑の風景の記録')}
                        className="bg-slate-850 hover:bg-slate-800 border border-slate-750 rounded-xl p-3 text-[10px] text-slate-300"
                      >
                        🏞️ 近くの川の様子
                      </button>
                    </>
                  )}
                  {photoUploadQuest.id === 'q_beach_clean' && (
                    <>
                      <button 
                        onClick={() => handleSimulatedPhotoSelect('🗑️ 10分間のゴミ拾いの記録')}
                        className="bg-slate-850 hover:bg-slate-800 border border-slate-750 rounded-xl p-3 text-[10px] text-slate-300"
                      >
                        🚮 拾ったプラゴミ袋
                      </button>
                      <button 
                        onClick={() => handleSimulatedPhotoSelect('🧹 地域のビーチクリーンの記録')}
                        className="bg-slate-850 hover:bg-slate-800 border border-slate-750 rounded-xl p-3 text-[10px] text-slate-300"
                      >
                        🧹 海岸ゴミ拾い活動
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-between bg-emerald-950/20 border border-emerald-800/30 rounded-xl p-3 text-xs text-emerald-300">
                  <span className="truncate">✔ 選択中: {simulatedPhoto}</span>
                  <button onClick={() => setSimulatedPhoto(null)} className="text-slate-400 hover:text-white underline text-[10px]">
                    変更
                  </button>
                </div>
              )}

              <p className="text-[9px] text-slate-500 leading-relaxed">
                ※アップロードされた写真は完全に中高生ユーザーのブラウザ内だけで処理され、外部への送信はされません。
              </p>
            </div>

            <div className="flex justify-end">
              <button
                disabled={photoSubmitted || !simulatedPhoto}
                onClick={submitPhotoQuest}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:from-slate-800 disabled:to-slate-800 text-white font-bold py-2 rounded-full text-xs transition"
              >
                {photoSubmitted ? "画像をローカル検証中..." : "証拠写真を提出して任務完了"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* D) GPSお出かけチェックインモーダル */}
      {gpsQuest && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 space-y-4 relative shadow-2xl">
            <button 
              onClick={() => { setGpsQuest(null); playBubbleSound(); }} 
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-full hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-cyan-400 bg-cyan-900/20 px-2.5 py-0.5 rounded-full">
                お出かけリアル測定
              </span>
              <h3 className="font-bold text-base text-slate-100">{gpsQuest.title}</h3>
              <p className="text-xs text-slate-400">{gpsQuest.desc}</p>
            </div>

            <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-850 flex flex-col items-center justify-center py-8 text-center space-y-3">
              {gpsLoading && (
                <div className="space-y-3">
                  <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs text-slate-400">現在地付近の {gpsQuest.locationName} をGPS測位中...</p>
                </div>
              )}

              {gpsSuccess && (
                <div className="space-y-3">
                  <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-emerald-400 text-sm">位置測定完了！</h4>
                    <p className="text-xs text-slate-500">{gpsQuest.locationName}に近接しています。</p>
                  </div>
                </div>
              )}
            </div>

            <button
              disabled={gpsLoading}
              onClick={claimGpsReward}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold py-2.5 rounded-full text-xs transition"
            >
              特別な冒険CPを受け取る！
            </button>
          </div>
        </div>
      )}

      {/* E) セミナーレポートモーダル */}
      {textReportQuest && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 space-y-4 relative shadow-2xl">
            <button 
              onClick={() => { setTextReportQuest(null); playBubbleSound(); }} 
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-full hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-cyan-400 bg-cyan-900/20 px-2.5 py-0.5 rounded-full">
                海洋セミナー自主レポート
              </span>
              <h3 className="font-bold text-base text-slate-100">{textReportQuest.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{textReportQuest.desc}</p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300">学んだこと（10文字以上）</label>
              <textarea
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="例：ビーチクリーンの活動団体についてWEBで調べました。街中にポイ捨てされたプラスチックが雨で川に流され、海を汚すという一連の流れを知りました。"
                rows="4"
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-600 leading-relaxed"
              />
            </div>

            <button
              onClick={submitReport}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold py-2.5 rounded-full text-xs transition shadow-lg"
            >
              レポートを記録して完了
            </button>
          </div>
        </div>
      )}

      {/* 簡易アラート */}
      {alertMessage && (
        <div className="fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-sm p-5 space-y-4 shadow-2xl text-center">
            <h4 className="font-extrabold text-base text-slate-100">{alertMessage.title}</h4>
            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{alertMessage.message}</p>
            <button
              onClick={() => { setAlertMessage(null); playBubbleSound(); }}
              className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold w-full py-2.5 rounded-full text-xs transition"
            >
              わかった！
            </button>
          </div>
        </div>
      )}

    </div>
  );
}