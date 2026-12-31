// ===== ヤマハ FAZER R AP のデータ（機種の判定は model.js） =====
// 実寸(m)で作り、縮尺 FZ_K で縮める（ローター径 3.1 m・全長 3.7 m を、ほかの機種と同じ画に収めるため）。
// 形は公式の図面・写真・技報のCAD図から（docs/reference/2026-12-31-fazerrap-shape.md）。事実は docs/reference/2026-12-31-fazerrap-facts.md。
const FZ_K = 0.2;
const FZ_DATE = '2026年12月時点';
const FZ_SRC = {
  ap: { name: 'ヤマハ発動機 FAZER R AP 製品ページ', url: 'https://www.yamaha-motor.co.jp/ums/heli/fazer_r_ap.html' },
  r: { name: 'ヤマハ発動機 FAZER R 製品ページ（土台の機種）', url: 'https://www.yamaha-motor.co.jp/ums/heli/fazer_r.html' },
  news22: { name: 'ヤマハ発動機 ニュースリリース（2022年10月6日・FAZER R AP の開発の発表）', url: 'https://global.yamaha-motor.com/jp/news/2022/1006/fazer.html' },
  news25: { name: 'ヤマハ発動機 ニュースリリース（2025年9月25日・第二種型式認証）', url: 'https://global.yamaha-motor.com/jp/news/2025/0925/fazer.html' },
  ts49: { name: 'ヤマハ発動機技報 No.49「産業用無人ヘリコプター FAZER」（前の機種 FAZER の技術解説）', url: 'https://global.yamaha-motor.com/jp/profile/technical/feature/pdf/browse/49ts03.pdf' },
  tr28: { name: 'ヤマハ発動機技報「産業用無人ヘリコプター RMAX」（操縦のしくみの解説）', url: 'https://global.yamaha-motor.com/jp/design_technology/technical/pdf/chapters/YMC-TR28_Product_06.pdf' },
  blade: { name: 'ヤマハ発動機 技術紹介（無人ヘリのブレード。840回転/分・左右の重さの差5 g未満）', url: 'https://global.yamaha-motor.com/design_technology/technology/electronic/008/' },
  certList: { name: '国土交通省「型式認証を取得している無人航空機一覧」（令和8年11月18日現在）', url: 'https://www.mlit.go.jp/koku/content/002048407.pdf' },
  ridList: { name: '国土交通省「適合しているとして届出があったリモートID機器等の一覧」', url: 'https://www.mlit.go.jp/koku/content/001484158.pdf' },
  kyosoku: { name: '国土交通省「無人航空機の飛行の安全に関する教則」第5版（令和8年7月7日公布）', url: 'https://www.mlit.go.jp/common/002010810.pdf' },
  motorfan: { name: 'MotorFan「FAZER R の型式認証」（報道）', url: 'https://motor-fan.jp/article/1294723/' },
  dronejp: { name: 'DRONE.jp 2024年11月25日（型式認証の申請の報道）', url: 'https://www.drone.jp/news/20241125124248104337.html' },
};
// 「公式」=FAZER R AP の製品ページ、「FAZER R」=土台の機種のページ（AP のページには書かれていないもの）、「技報」=前の機種 FAZER の技報、「写真」「図面」=読み取り、「推定」「例」=それ以外
const FZ_PARTS = {
  cowl: { name: 'カウル（機体カバー）', en: 'Cowling', group: 'frame', count: 1,
    role: 'エンジン・燃料タンク・ミッションを包む外側のカバー。前から取り入れた空気でラジエーターを冷やし、後ろの上の格子や下の三角の口から逃がす（技報の冷却風の図）。',
    structure: ['上面は赤、その下に青の帯、側面は白（写真）', '前のパネルの後ろに段があり、そこから後ろへ散布用のタンクが収まる（図面・写真）', 'この図では、中を見せるために左右の2つに分けて動かす。実機の分かれ方とは違う'],
    spec: [['機体長（機首〜尾）', '2,823 mm（公式の図面）'], ['全長（ローターを含む）', '3,665 mm（公式）'], ['全高', '1,078 mm（公式）']],
    check: ['ひび・割れ', '留めねじの締め忘れ', '吸気口・排気口のふさがり'], tip: 'ローターを除いた機体の長さは約2.8 m。人の背の高さに近い長さの羽根が2枚付いている、と考えると大きさが分かる。', view: null },
  grille: { name: '吸気グリルとフラップ', en: 'Air intake grille', group: 'frame', count: 1,
    role: '機首の上の黒い口。飛行中の風とローターの吹き下ろしをここから取り込み、すぐ下のラジエーターへ流す。機首の先で立ち上がる板は、風をグリルへ導く形をしている（写真・役割は推定）。',
    structure: ['縦の桟の下にラジエーターが斜めに寝ている（技報のCAD図）', '後ろの盛り上がりの前面にも口がある（写真）'], spec: [['冷やし方', '水冷（技報）']], check: ['草・虫・泥の詰まり', '桟の割れ'] },
  frame: { name: 'メインフレーム', en: 'Main frame', group: 'frame', count: 1,
    role: 'エンジン・ミッション・脚・テールをつなぐ骨組み。腹の下の細長い箱に、制御装置などの電装を収める。',
    structure: ['技報（FAZER）では、軽さと強さを両立させるためカーボン（CFRP）のフレームを使う', '散布装置は、この下のレールに付ける（写真）'], spec: [['機体系の重さ', '12.9 kg（技報・FAZER の重さの内訳のうち「機体系」の合計）']], check: ['ボルトのゆるみ', 'ひび・変形'] },
  guard: { name: '保護板', en: 'Side guard', group: 'frame', count: 2,
    role: 'マフラーと排気管の両脇に立つ、窓のあいた黒い板。熱くなる部分に手や物が触れにくいようにする位置にある（役割は形と位置からの推定）。', structure: ['窓あきの平行四辺形（図面）'], spec: [], check: ['割れ・ゆるみ'] },
  tailBoom: { name: 'テールボディ', en: 'Tail boom', group: 'frame', count: 1,
    role: 'テールローターを、マストから遠く離れたところで支える筒。遠いほど、小さな力でも機体の向きを変えられる（てこの原理）。中をドライブシャフトが通る。',
    structure: ['マストの軸からテールローターの軸まで約1.77 m（図面からの読み取り）', '背中に GNSS アンテナが2つ並ぶ（公式・写真）'], spec: [], check: ['へこみ・曲がり', '付け根のボルト'] },
  tailFin: { name: '尾翼', en: 'Tail fin', group: 'frame', count: 1,
    role: '前へ飛んでいるとき、風見鶏のように機首を進む向きへ保つ板。先端の青いカバーの中にテールのギアケースがある（写真）。', structure: ['赤い尾翼と、下の青いカバー（写真）'], spec: [], check: ['割れ・ゆるみ'] },
  regMark: { name: '登録記号', en: 'Registration ID', group: 'safety', count: 1,
    role: '国に登録した機体の記号。この機体は25 kg以上なので、文字の高さは25 mm以上で表示する。', structure: ['表示位置と記号は例'], spec: [['文字の高さ', '25 mm以上（25 kg以上の機体）']], check: ['かすれ・はがれがないか'] },

  leaf: { name: 'リーフ（板ばねの脚）', en: 'Leaf-spring leg', group: 'gear', count: 2,
    role: '左右のランナーをつなぐ弓形の板。着地のとき、しなって衝撃を吸収する。', structure: ['カーボン（CFRP）製（技報）', '前後に2枚（図面）'], spec: [], check: ['ひび・毛羽立ち', '取り付けボルト'] },
  skid: { name: 'ランナー', en: 'Skid', group: 'gear', count: 2,
    role: '地面に着く金色の管。前後に長く、重い機体を安定して支える。', structure: ['金色の管を輪のように曲げた形（写真）'], spec: [['長さ', '872 mm（公式の図面）'], ['左右の幅', '770 mm（公式の図面の全幅）']], check: ['曲がり・へこみ', '左右の高さのちがい'] },
  wheel: { name: '前輪', en: 'Ground wheel', group: 'gear', count: 2, role: 'ランナーの前の端の小さな車輪。後ろを持ち上げ、手押し車のように転がして動かすためのもの（使い方は位置からの推定）。', structure: ['6本スポークの黒い車輪（写真）'], spec: [], check: ['回り・割れ'] },
  tailSkid: { name: 'テールスキッド', en: 'Tail skid', group: 'gear', count: 1, role: '尾の下に伸びる棒。機首が上がりすぎたとき、テールローターより先に地面に触れて羽根を守る。', structure: ['先が後ろへ曲がった黒い棒（写真）'], spec: [], check: ['曲がり・ゆるみ'] },

  engine: { name: 'エンジン（水平対向2気筒）', en: 'Boxer-twin engine', group: 'prop', count: 1,
    role: 'ガソリンを燃やして回転の力を生む、この機体の動力。メインローターもテールローターも、この1台が歯車と軸で回す。モーターで1枚ずつ回すドローンとは、しくみがまったく違う。',
    structure: ['シリンダーが左右に寝て向かい合う「水平対向」。2つのピストンが同時に外へ、同時に内へ動くので、揺れを打ち消し合う', '4サイクル・水冷・OHV（技報）', '「切って見る」で中のピストンが見える'], spec: [['排気量', '390 cc（公式）'], ['最高出力', '20.6 kW（公式）'], ['始動', 'セルスターター（公式）'], ['燃料', 'レギュラーガソリン（公式）']],
    check: ['オイル量・もれ', '冷却水', '異音・白煙'], tip: '20.6 kW は約28馬力。軽自動車の自然吸気エンジンの半分ほどの力で、約75 kgの機体と農薬を持ち上げる。' },
  cylinder: { name: 'シリンダー', en: 'Cylinder', group: 'prop', count: 2, role: 'ピストンが往復する筒。混ざったガソリンと空気がこの中で燃え、ピストンを押す。', structure: ['左右に1本ずつ、水平に寝ている', '内部の寸法は例'], spec: [['1本あたり', '195 cc（390 cc を2で割った値）']], check: ['ガスもれ・オイルのにじみ'], view: null },
  piston: { name: 'ピストン', en: 'Piston', group: 'prop', count: 2, role: '燃えたガスに押されて動く円い栓。棒（コンロッド）でクランク軸につながり、往復の動きを回転に変える。', structure: ['左右が鏡のように同時に動く（水平対向の特徴）'], spec: [], check: ['分解整備で確認'] },
  crank: { name: 'クランク軸', en: 'Crankshaft', group: 'prop', count: 1, role: '2つのピストンの往復を、1本の軸の回転にまとめる。', structure: ['軸は機体の前後の向き（技報のCAD図）', '形は例'], spec: [], check: ['分解整備で確認'] },
  radiator: { name: 'ラジエーター', en: 'Radiator', group: 'prop', count: 1, role: 'エンジンで熱くなった水を風で冷やす。グリルのすぐ下に斜めに寝ている（技報）。', structure: ['冷却水のホースがエンジンと結ぶ'], spec: [], check: ['フィンのつぶれ・詰まり', '水もれ'] },
  muffler: { name: 'マフラー', en: 'Muffler', group: 'prop', count: 1, role: '排気の音を小さくする筒。左右のシリンダーから来た排気管が、機首の下の横向きの筒に集まる。', structure: ['チタン製（FAZER R の記載）', '排気管が両側から回り込んで入る（写真）'], spec: [['騒音', '70 dB（50 m・FAZER R の記載）']], check: ['ひび・ゆるみ', '停止直後は熱いので触れない'] },
  airbox: { name: '吸気箱（エアクリーナー）', en: 'Air cleaner box', group: 'prop', count: 1, role: 'エンジンが吸う空気から、ほこりや水滴を取り除く箱。', structure: ['マストのすぐ前（技報のCAD図の並びから。役割は推定）'], spec: [], check: ['エレメントの汚れ'] },
  fuelTank: { name: '燃料タンク', en: 'Fuel tank', group: 'prop', count: 1, role: 'ガソリンを入れる樹脂のタンク。重心から離れすぎない、マストのすぐ後ろにある。減っていっても機体の釣り合いが崩れにくい。', structure: ['灰色の樹脂製（写真）', '「切って見る」で中の燃料が見える'], spec: [['容量', '5.8 L（FAZER R の記載）']], check: ['残量', 'もれ・キャップの閉まり', '混ざった水やごみ'], tip: '電池と違い、給油すればすぐにまた飛べる。' },
  fuelCap: { name: '燃料キャップ', en: 'Fuel cap', group: 'prop', count: 1, role: '赤い上面から出ている黒いふた。ここから給油する。', structure: ['マストの後ろ（写真）'], spec: [], check: ['確実に閉まっているか', '給油のときはエンジンを止め、火気を近づけない'] },
  transmission: { name: 'ミッション（減速機）', en: 'Main gearbox', group: 'prop', count: 1, role: 'エンジンの速い回転を歯車でゆっくりにして、大きな力でマストを回す。テールローターへ行く軸もここから取り出す。', structure: ['RMAX の技報では2段で減速し、テールローターの出力軸も備える'], spec: [['出ていく回転', 'メインローターで 840 回転/分（技術紹介）']], check: ['オイル', '異音・金属粉'] },
  driveShaft: { name: 'ドライブシャフト', en: 'Tail drive shaft', group: 'prop', count: 1, role: 'テールボディの中を通り、尾のギアケースまで回転を運ぶ長い軸。メインローターと歯車でつながっているので、2つはいつも同じ割合で回る。', structure: ['カーボン（CFRP）製の軸（技報）', 'ねじれの振動を抑えるダンパーを備える（技報）'], spec: [], check: ['継ぎ手のがた', '軸の傷'] },
  tailGear: { name: 'テールギアケース', en: 'Tail gearbox', group: 'prop', count: 1, role: '前後の向きの回転を、かさ歯車で左右の向きに変えてテールローターを回す。', structure: ['尾翼の下の銀色の箱（写真）'], spec: [], check: ['オイルもれ', 'がた'] },
  tailRotor: { name: 'テールローター', en: 'Tail rotor', group: 'prop', count: 1, role: 'メインローターを回す反動で、機体は逆向きに回ろうとする。それを横向きの推力で止めるのが第一の役目。迎え角を変えて推力を増減すると、機首の向きも変えられる。', structure: ['機体の右側・2枚羽根・金色の根元（写真）', '推力は左向き。回る向きは資料に記載がなく、図は例'], spec: [['直径', '550 mm（公式）']], check: ['欠け・ひび', '根元のがた', '回転中は絶対に近づかない'], tip: 'マルチローターは、右回りと左回りの羽根を同じ数だけ持って反動を打ち消す。ヘリは大きな1つのローターなので、テールローターが要る。', view: null },

  blade: { name: 'メインローターブレード', en: 'Main rotor blade', group: 'prop', count: 2, role: '回る翼。風を切って揚力を生み、機体の重さをすべて支える。回転数はほぼ一定のまま、羽根の角度（ピッチ）を変えて揚力を増減する。',
    structure: ['2枚・繊維強化プラスチック製（技術紹介）', '根元は細く、途中で後ろへ幅が広がる（図面）', '上から見て時計回り（写真の羽根の向き・テールローターの位置・マストの傾きからの読み取り。資料に明記なし）'],
    spec: [['ローターの直径', '3,115 mm（公式）'], ['回転数', '840回転/分（技術紹介・FAZER / FAZER R の通常の運用）'], ['1枚の重さ', '約1,700 g・左右の差は5 g未満（技術紹介）'], ['先端の速さ', '約137 m/s（計算）']],
    check: ['前縁の傷・はがれ', '左右の高さ（トラッキング）', '回転中・惰性で回っている間は近づかない'], tip: '先端の速さは時速約490 km（直径と回転数からの計算）。', view: null },
  grip: { name: 'ブレードグリップ', en: 'Blade grip', group: 'ctrl', count: 2, role: 'ブレードの根元をつかむ部品。軸のまわりに少しだけ回って、ブレードの角度を変える。', structure: ['上下からはさみ、2本のボルトで留める（図面）'], spec: [], check: ['ボルトのゆるみ', '動きの渋さ・がた'] },
  head: { name: 'ローターヘッド', en: 'Rotor head', group: 'ctrl', count: 1, role: 'マストの頂上で2枚のブレードを束ね、遠心力と揚力を受け止める。', structure: ['ブレードとスタビライザーが直角に付く（図面・写真）'], spec: [], check: ['ボルト・割りピン', 'がた・グリス'] },
  mast: { name: 'メインマスト', en: 'Main mast', group: 'ctrl', count: 1, role: 'ローターを回す軸。右へ2.5度傾けてあるので、左へ押すテールローターの推力と釣り合い、機体を水平に保ったまま真上へ離陸できる。', structure: ['黒いじゃばらが、軸と動く部品をほこりから守る（写真）'], spec: [['傾き', '右へ2.5度（FAZER R の記載）']], check: ['曲がり・がた', 'じゃばらの破れ'], tip: '傾いていないと、浮いた瞬間に左へ流される。操縦する人が毎回打ち消さなくてよいように、軸のほうを傾けた。', view: null },
  stabilizer: { name: 'スタビライザー', en: 'Stabilizer bar', group: 'ctrl', count: 1, role: 'ブレードと直角に付いた棒と小さな羽根。先にこれが傾き、その動きがリンクを通ってブレードの角度に混ざる。操縦の力を軽くし、急な傾きをやわらげる。', structure: ['シーソーのように動き、その動きがサイクリックに混ざる「ベル・ヒラー方式」（技報・RMAX）'], spec: [['左右の長さ', '約1.28 m（図面からの読み取り）']], check: ['左右の羽根の角度のそろい', '棒の曲がり'] },
  link: { name: 'リンク（ミキシングアーム）', en: 'Control links', group: 'ctrl', count: 1, role: 'スワッシュプレートの上下と傾き、スタビライザーの傾きを混ぜて、ブレードグリップへ伝える細い棒と腕。', structure: ['形は図面と写真からの読み取り。つながり方は簡略'], spec: [], check: ['ボールの抜け・がた', '棒の曲がり'] },
  swash: { name: 'スワッシュプレート', en: 'Swashplate', group: 'ctrl', count: 1, role: '回らない円盤と回る円盤が重なった部品。上下に動くと2枚のブレードの角度が同時に変わり（上昇・下降）、傾くと回る位置ごとに角度が変わる（前後左右）。', structure: ['下の円盤はサーボが動かし、上の円盤はローターと一緒に回る'], spec: [], check: ['がた・グリス', '傾きのなめらかさ'], view: null },
  servo: { name: 'サーボ', en: 'Servo', group: 'ctrl', count: 3, role: '制御装置の指示で、棒を押し引きしてスワッシュプレートを動かす。', structure: ['マストのまわりに置く（技報のCAD図）。本数と位置は推定を含む'], spec: [], check: ['動きの渋さ', '配線'] },

  controlBox: { name: '制御装置（YACS III）', en: 'Flight control (YACS III)', group: 'elec', count: 1, role: '機体の頭脳。傾き・位置・高さを読み取り、サーボとエンジンに指示を出して姿勢を保つ。オートパイロットの飛行もここが受け持つ。', structure: ['慣性センサーを小さくして、この箱の中に収めた（公式）', 'フレームの腹の箱の中（技報のCAD図）'], spec: [['制御システム', 'YACS III（公式）'], ['飛行モード', '姿勢制御／ノーマル／クルーズコントロール／ターンアシスト（高速ターン）／オートパイロットの5つ（公式）']], check: ['コネクタ', '警告表示'], tip: 'GNSSを失ったときは、自動でその場にとどまるホバリングに移る（公式）。' },
  ecu: { name: 'エンジン制御（ECU）', en: 'Engine control unit', group: 'elec', count: 1, role: 'ガソリンを噴く量や点火の時期を決めて、負荷が変わってもエンジンの回転を保つ。', structure: ['フレームの前寄り（技報のCAD図）'], spec: [], check: ['コネクタ・配線'] },
  servoCtrl: { name: 'サーボコントローラー', en: 'Servo controller', group: 'elec', count: 1, role: '制御装置の指示を受けて、サーボを動かす電気を送る。', structure: ['燃料タンクの下（技報のCAD図）', '機器の間は CAN 通信で結ぶ（技報）'], spec: [], check: ['コネクタ・配線'] },
  startBat: { name: '始動用バッテリー', en: 'Starter battery', group: 'elec', count: 1, role: 'セルモーターを回す電気のもと。飛ぶための動力ではない。', structure: ['セルスターターを備える（公式）。バッテリーの位置と形は例'], spec: [], check: ['電圧', '端子のゆるみ'] },
  panel: { name: '操作パネル', en: 'Operation panel', group: 'elec', count: 1, role: 'カウルの上、燃料キャップの後ろにあるスイッチ類。電源とエンジンの始動に使う。', structure: ['手もとの機器からの始動（リモートエンジンスタート）もできる（公式）', 'つまみの並びは写真からの簡略'], spec: [], check: ['始動の前に、ローターのまわりに人がいないこと'] },
  gnss: { name: 'GNSSアンテナ', en: 'GNSS antenna', group: 'nav', count: 2, role: '衛星の電波を受けて位置を知る。前後に2つ離して置き、2つの位置の差から機首の向きも正確に求める。', structure: ['テールボディの背中に2つ（公式・写真）'], spec: [['測位', 'ネットワーク型RTK と RTK-GNSS から選ぶ（公式）']], check: ['上をふさぐものがないか', '取り付けのゆるみ'], tip: '磁石（方位センサー）は鉄や電流で狂うが、2つのアンテナの差から出す方位は磁気の影響を受けない。', view: null },
  radarF: { name: '障害物レーダー（前）', en: 'Forward radar', group: 'nav', count: 1, role: '前の障害物を電波で見つけ、ランプで知らせ、ブレーキをかける制御も働く（FAZER R の記載）。', structure: ['機首の下の棒の先（図面・写真）'], spec: [['知らせる距離', '15 m以内（FAZER R の記載）']], check: ['表面の汚れ・農薬の付着'], view: null },
  radarR: { name: '障害物レーダー（後ろ）', en: 'Rear radar', group: 'nav', count: 1, role: '後ろの障害物を見つける。テールローターは操縦する人から見えにくい場所なので、とくに役に立つ。', structure: ['尾の先（図面・写真）'], spec: [['知らせる距離', '15 m以内（FAZER R の記載）']], check: ['表面の汚れ'], view: null },
  radarAlt: { name: '対地高度レーダー', en: 'Altitude radar', group: 'nav', count: 1, role: '真下の地面や作物までの高さをミリ波で測り、決めた高さを保つ。', structure: ['後ろの脚の近くの腹の下（図面）'], spec: [['制御できる高さ', '1.5〜8 m（FAZER R の記載）']], check: ['表面の汚れ・泥'], view: null },
  antenna: { name: '通信アンテナ', en: 'Radio antenna', group: 'nav', count: 2, role: '送信機や地上の機器と電波でやり取りする棒。上と斜め下の2本。', structure: ['尾の左側（写真）'], spec: [], check: ['折れ・曲がり'] },
  remoteId: { name: 'リモートID', en: 'Remote ID', group: 'nav', count: 1, role: '飛んでいる間、登録記号・位置・時刻などを電波で知らせる装置。', structure: ['国の届出の一覧にはヤマハ発動機の外付け型などが載る。この機体での形と取り付け位置は例'], spec: [], check: ['作動の確認（飛行前点検の項目）'] },
  warnLamp: { name: 'ワーニングランプ', en: 'Warning lamp', group: 'safety', count: 1, role: '機体の状態を、離れた操縦する人に色と点滅で伝える尾灯のようなランプ。前の機種 FAZER の技報では、燃料の警告や速度維持モードなどを、赤・黄・青の光の組み合わせで表す。', structure: ['広い角度から見える向きに付く（技報）', 'FAZER R AP で、どの色が何を表すかは、公開資料では確認できなかった'], spec: [['色', '赤・黄・青のLED（技報・FAZER）']], check: ['点灯', '汚れ'] },
  flightLamp: { name: '自動フライトランプ', en: 'Autopilot flight lamp', group: 'safety', count: 2, role: 'FAZER R AP で加わったランプ（公式）。名前から、自動で飛んでいることをまわりに知らせるものと考えられる（推定）。', structure: ['後ろの脚の内側の左右・緑のLEDの箱（公式の写真）'], spec: [], check: ['点灯', '汚れ・向き'] },

  tankL: { name: '液剤タンク', en: 'Liquid tank', group: 'payload', count: 2, role: '薬剤を入れる樹脂のタンク。左右に同じ量を積み、同時に減らして釣り合いを保つ。', structure: ['半透明で、外から残りが見える（写真）', '銀色の管の取っ手で、そのまま持ち運べる（写真）'], spec: [['容量', '16 L × 2（最大32 L・公式）']], check: ['左右の量のちがい', 'キャップの閉まり・もれ'], variant: 'liq', view: null },
  pump: { name: '液剤散布装置（L10）', en: 'Liquid sprayer L10', group: 'payload', count: 1, role: 'タンクの薬剤をギヤポンプで吸い、ノズルへ送る。飛ぶ速さに合わせて出す量を変えるので、面積あたりの量が一定になる。', structure: ['腹の下の黒い箱（写真）'], spec: [['吐出量（横のノズル）', '毎分 1.3〜2.0 L（公式）'], ['吐出量（中央のノズル）', '毎分 0.65〜1.0 L（公式）'], ['重さ', '8.2 kg（タンクを含む・公式）']], check: ['ホースの抜け・折れ', '使ったあとの洗浄'], variant: 'liq' },
  nozzle: { name: 'ブームとノズル', en: 'Boom & nozzles', group: 'payload', count: 1, role: '横に張り出した棒の先から、薬剤を細かな粒にして吹き出す。ローターの吹き下ろしが、粒を作物へ押し付ける。', structure: ['左右の先のノズルの間隔は 1,434 mm（公式の図）', '緑のフラットノズル（写真）。幅10 mでまくには、オプションの「10m幅散布装置キット」を付ける（公式）。キットでは黄色のノズルが加わる'], spec: [['散布幅', '10 m（オプションのキットを付け、オートパイロットのとき・公式）'], ['散布の速さ', '最高 25 km/h（公式）']], check: ['詰まり・たれ', '棒のゆるみ'], variant: 'liq' },
  hopper: { name: '粒剤ホッパー', en: 'Granule hopper', group: 'payload', count: 2, role: '粒の薬剤や肥料を入れる箱。底の口から散布装置へ落とす。', structure: ['角ばった半透明の箱（写真）'], spec: [['容量', '15 kg × 2（公式）']], check: ['左右の量のちがい', '湿気による固まり'], variant: 'gran', view: null },
  spreader: { name: '粒剤散布装置（L1A）', en: 'Granule spreader L1A', group: 'payload', count: 1, role: '回る円盤（スピンナー）で粒をはじき飛ばし、まわりへ広くまく。', structure: ['左右の受け口にホッパーを載せる（写真）', '粒が切れたことを知らせる検知ユニットを備える（公式）'], spec: [['円盤の直径', '300 mm（公式）'], ['円盤の回転', '毎分 440〜700 回転（公式）'], ['吐出量', '最大 毎分 5 kg（1 kg粒剤・公式）'], ['重さ', '8.0 kg（ホッパーを含む・公式）']], check: ['円盤の割れ・詰まり'], variant: 'gran' },
};
const FZ_LIST_ORDER = ['cowl', 'grille', 'frame', 'guard', 'tailBoom', 'tailFin', 'leaf', 'skid', 'wheel', 'tailSkid', 'engine', 'cylinder', 'piston', 'crank', 'radiator', 'muffler', 'airbox', 'fuelTank', 'fuelCap', 'transmission', 'driveShaft', 'tailGear', 'tailRotor', 'blade',
  'mast', 'head', 'grip', 'stabilizer', 'link', 'swash', 'servo', 'controlBox', 'ecu', 'servoCtrl', 'startBat', 'panel', 'gnss', 'radarF', 'radarR', 'radarAlt', 'antenna', 'remoteId', 'tankL', 'pump', 'nozzle', 'hopper', 'spreader', 'warnLamp', 'flightLamp', 'regMark'];
const FZ_SUB = { cylinder: 'engine', piston: 'engine', crank: 'engine' };
const FZ_PER_MOTOR = [];
const FZ_MOTOR_INFO = [{ id: 'メイン', pos: 'マストの上', dir: 'CW' }];
const FZ_FLIGHT = {
  hover: { name: 'ホバリング', mult: [1], note: '1つの大きなローターの揚力で、重さの全部を支える。ローターを回す反動は、テールローターの横向きの推力で打ち消す。' },
  climb: { name: '上昇', mult: [1], note: '回転数は変えない。スワッシュプレートを持ち上げて、2枚のブレードの角度を同時に大きくする（コレクティブ）。揚力が増えて上がる。回すのに要る力も増えるので、エンジンの出力とテールローターの推力も増やす。' },
  pitch: { name: '前進', mult: [1], note: 'スワッシュプレートを傾けると、回る位置によってブレードの角度が変わる（サイクリック）。右側で角度を最大にすると、力の効きが約4分の1回転遅れて回転面が前へ傾き、機体が前へ進む。' },
  roll: { name: '右へ移動', mult: [1], note: 'しくみは前進と同じで、傾ける向きが右になるだけ。今度は後ろ側で角度を最大にして、回転面を右へ傾ける。' },
  yaw: { name: '右旋回', mult: [1], note: 'テールローターの推力を増やすと、尾が左へ押されて機首が右を向く。減らすと、反動が勝って機首が左を向く（メインローターが上から見て時計回りのとき）。' },
};
const FZ_SIMPLE = {
  blade: { role: '回る大きなつばさ。機体の重さをぜんぶ持ち上げます。', analogy: '竹とんぼ' },
  tailRotor: { role: '機体がくるくる回ってしまわないように、横から押さえます。', analogy: '回るいすに座って、かべを手で押さえること' },
  engine: { role: 'ガソリンで動く力のもと。大小2つの羽根を回します。', analogy: 'バイクのエンジン' },
  swash: { role: '羽根の角度を変えて、上がる・進むを決める円盤です。', analogy: '傾けると、のっているものが傾くおぼん' },
  fuelTank: { role: 'ガソリンを入れるところ。入れればすぐにまた飛べます。', analogy: '車のガソリンタンク' },
  controlBox: { role: '機体の頭脳。自動で飛ぶときは、決めた道をたどります。', analogy: '自転車に乗るときの「バランス感覚」と地図' },
  tankL: { role: '田んぼにまく薬を入れます。左右で同じだけ減ります。', analogy: 'てんびんの左右の荷物' },
  hopper: { role: '粒の薬や肥料を入れます。下の回る円盤が、まわりへまきます。', analogy: 'てんびんの左右の荷物' },
  leaf: { role: '着地のとき、しなってドスンをやわらげます。', analogy: 'とび板' },
};
const FZ_SIMPLE_NAME = { blade: '大きなローター', tailRotor: '尾の小さなローター', engine: 'エンジン', swash: '角度を変える円盤', fuelTank: '燃料タンク', controlBox: '頭脳（制御装置）', tankL: '薬のタンク', hopper: '粒のタンク', leaf: '脚（板ばね）' };
const FZ_TRIVIA = {
  blade: 'ヘリのローターは、上がるときも速く回さない。羽根の角度だけを変えて揚力を増やす。', tailRotor: 'テールローターは機体の右側に付いている。尾を左へ押すので、マストを右へ2.5度傾けて釣り合わせる。',
  engine: 'エンジンで飛ぶ無人航空機が第二種の型式認証を受けたのは、FAZER R AP をふくむ FAZER R シリーズの5機種が初めて（ヤマハ発動機の発表）。', mast: '右へ2.5度の傾きのおかげで、左右のランナーが同時に地面を離れ、同時に着く（FAZER R の記載）。',
  gnss: 'アンテナが2つあるのは、位置だけでなく機首の向きも衛星で知るため（公式）。', tankL: '薬剤が一定の量より少なくなると、散布と自動飛行を止めてその場でホバリングする（公式）。',
  spreader: '円盤の直径は30 cm。CDより大きく、LPレコードと同じくらい。', muffler: 'チタンのマフラーは、軽くてさびにくい（FAZER R はフルチタン製）。', radarF: '15 m以内に障害物があるとランプで知らせ、ブレーキをかける制御も働く（FAZER R の記載）。', controlBox: 'オートパイロットの飛行は、タブレットの4回のスワイプ（離陸→散布開始→着陸地点へ移動→着陸）で進む（公式）。',
  fuelTank: '地上で10分間アイドリングが続くと、エンジンが自動で止まる（FAZER R の記載）。', flightLamp: '名前は「自動フライトランプ」。自動で飛んでいるしるしと考えられる（推定）。', leaf: '脚は金属の骨組みではなく、しなるカーボンの板（技報）。',
};
const FZ_TRIVIA_ACT = { blade: { alt: 'swash' }, swash: { alt: 'swash' }, tailRotor: { alt: 'torque' }, mast: { alt: 'torque' }, engine: { alt: 'cover' }, tankL: { alt: 'load' }, spreader: { alt: 'load' }, controlBox: { alt: 'auto' }, flightLamp: { alt: 'auto' }, radarF: { alt: 'radar' } };
// 制度の注記（判定はせず「求められている」「一覧に載っている」で止める。公開されている資料だけ）
const FZ_REG = {
  cowl: [
    { text: 'FAZER R AP 型は、第二種型式認証（第9号）を令和7年9月12日に取得し、有効期間は令和10年9月11日まで。区分は回転翼航空機（ヘリコプター）・25 kg以上（国土交通省の一覧・令和8年11月18日現在）。', ky: '3.1', src: 'fzCert' },
    { text: '認証された飛行の方法は、夜間・危険物の輸送・物件の投下の3つ。目視外や、人・物件から30 m未満の飛行は含まれていない（同じ一覧）。', ky: '3.1', src: 'fzCert' },
    { text: '最大離陸重量が25 kg以上の機体で、立入管理措置をして行う特定飛行はカテゴリーⅡAに当たり、国の審査を受けて許可・承認を受けることが求められる。農薬の散布などには例外の定めもある（施行規則第236条の82。当てはまる条件は国土交通省で確かめる）。総重量25 kg以上の機体を飛ばすカテゴリーⅡ飛行では、第三者賠償責任保険に加入していることも求められる（教則）。', ky: '3.1', src: 'fzKyosoku' },
    { text: '技能証明を使って飛ばすときは、「回転翼航空機（ヘリコプター）」の種類で、25 kg未満という限定のないものが対象になる。技能証明によらず、許可・承認を受けて飛ばす道もある（教則）。', ky: '3.1', src: 'fzKyosoku' }],
  tankL: [{ text: '農薬の空中散布は「物件の投下」に含まれる（教則）。薬剤が危険物に当たるときは「危険物の輸送」にも当たる。農薬の使い方では、農林水産省のガイドラインや農薬のラベルの内容も守る。', ky: '3.1', src: 'fzKyosoku' }],
  nozzle: [{ text: '農薬をまくことは「物件の投下」に当たり、風などの影響で農薬をまく区域の外へ飛び散らせないよう注意することが求められる（教則）。', ky: '4.4', src: 'fzKyosoku' }],
  blade: [{ text: '国の一覧の区分は「回転翼航空機（ヘリコプター）」。教則は、ヘリコプターの運航の注意として、オートローテーションや、降下のときのボルテックス・リング・ステートを挙げている。', ky: '6.3', src: 'fzKyosoku' }],
  remoteId: [{ text: '国土交通省の「届出があったリモートID機器等の一覧」には、ヤマハ発動機の外付け型（2022年6月）などが載っている。', ky: '3.1', src: 'fzRid' }],
  fuelTank: [{ text: '機体の飛行のために使う燃料は、輸送が原則禁止される「危険物」の対象にならない（機体が自分で使う分）。', ky: '3.1', src: 'fzKyosoku' }],
};
const FZ_KY_PART = Object.fromEntries(FZ_LIST_ORDER.map(k => [k, ({ regMark: '3.1', remoteId: '3.1', gnss: '4.5', radarF: '4.5', radarR: '4.5', radarAlt: '4.5', antenna: '4.5', controlBox: '4.4', ecu: '4.4', servoCtrl: '4.4', servo: '4.4', startBat: '4.4', engine: '4.4', fuelTank: '4.4' })[k] || '4.1']));

if (IS_FZ) {
  const swap = (obj, next) => { for (const k of Object.keys(obj)) delete obj[k]; Object.assign(obj, next); };
  swap(PARTS, FZ_PARTS);
  GROUPS.splice(GROUPS.findIndex(g => g.id === 'elec'), 0, { id: 'ctrl', name: '操縦機構', color: '#d4a017' });
  GROUPS.splice(GROUPS.findIndex(g => g.id === 'payload'), 0, { id: 'safety', name: '安全・表示', color: '#e5484d' });
  GROUPS.find(g => g.id === 'payload').name = '散布装置';
  I18N_X.ja.grp.payload = '散布装置';
  swap(SIMPLE, FZ_SIMPLE); SIMPLE_KEYS.splice(0, SIMPLE_KEYS.length, ...Object.keys(FZ_SIMPLE)); swap(SIMPLE_NAME, FZ_SIMPLE_NAME);
  swap(TRIVIA, FZ_TRIVIA); swap(TRIVIA_ACT, FZ_TRIVIA_ACT);
  MOTOR_INFO.splice(0, MOTOR_INFO.length, ...FZ_MOTOR_INFO); swap(FLIGHT, FZ_FLIGHT);
  { const keep = {}; for (const k of ['regMark', 'remoteId']) if (REG[k]) keep[k] = REG[k]; const reg = Object.assign(keep, FZ_REG); reg.remoteId = [...(keep.remoteId === FZ_REG.remoteId ? [] : keep.remoteId || []), ...FZ_REG.remoteId]; swap(REG, reg); }
  swap(KY_PART, FZ_KY_PART);
  REG_SOURCES.fzCert = FZ_SRC.certList; REG_SOURCES.fzKyosoku = FZ_SRC.kyosoku; REG_SOURCES.fzRid = FZ_SRC.ridList;
  for (const L of Object.values(I18N)) if (L && L.parts) for (const k of Object.keys(L.parts)) delete L.parts[k];
  I18N.ja.power = '▶ ローターを回す'; I18N.easy.power = '▶ ローターを 回す'; I18N.en.power = '▶ Spin rotor';
  Object.assign(FIND_ALIAS, { cowl: 'カバー ボディ 外装', engine: 'エンジン ガソリン 発動機 ボクサー 水平対向', cylinder: 'シリンダー 気筒', blade: 'ブレード 羽 はね ペラ プロペラ メインローター', tailRotor: 'テールローター 尾 小さい 反トルク', swash: 'スワッシュプレート 角度 コレクティブ サイクリック', stabilizer: 'スタビライザー 棒 ヒラー', mast: 'マスト 軸 じゃばら',
    leaf: 'リーフ 脚 板ばね', skid: 'ランナー スキッド 脚 そり', fuelTank: '燃料 ガソリン タンク', tankL: '農薬 薬剤 液剤 タンク', nozzle: 'ノズル ブーム 散布', hopper: '粒剤 肥料 ホッパー', spreader: '円盤 スピンナー 粒剤', controlBox: '頭脳 FC YACS 自動 制御', gnss: 'GPS GNSS RTK 衛星', radarF: 'レーダー 障害物', radarR: 'レーダー 障害物', radarAlt: 'レーダー 高度 ミリ波', warnLamp: 'ランプ 警告 灯', flightLamp: 'ランプ 緑 LED 自動', muffler: '排気 チタン 音' });
}
