/* =========================================================
   HIRAQU(医師・薬剤師・看護師の適職診断) スクリプト
   ---------------------------------------------------------
   このファイルは大きく2つに分かれています。

   【A. 設定・データ(ここを編集すれば中身を変えられます)】
     - CONFIG    : サイト名・CTAリンク・紹介サービス・志向(軸)などの設定値
     - QUESTIONS : 質問文・どの志向に加点するか
     - RESULTS   : タイプ別の結果文言と、職種別の「資格を活かせる仕事」

   【B. 動作(ロジック)】
     - 通常は編集不要です。

   ※ 文言中の {service} は紹介サービス名、{job} は職種名に自動で置き換わります。
   ========================================================= */


/* =========================================================
   A-1. CONFIG(設定値)
   ========================================================= */
const CONFIG = {
  // サイト名(フッターなどに表示)
  siteName: 'HIRAQU｜医師・薬剤師・看護師の適職診断',

  // ステルスマーケティング規制への対応として、広告を含むことを明記します
  prNotice: '※本ページはプロモーション(広告)を含みます。',

  // 結果画面の下部に表示する注意書き
  disclaimer: '※診断結果は回答内容から働き方の傾向を示したもので、適性や転職の成功、採用条件を保証するものではありません。仕事によっては、実務経験・専門医や認定などの資格・追加の免許が求められる場合があります。各サービスの内容・求人状況は変わることがあるため、最新情報は各公式サイトでご確認ください。',

  // ---------------------------------------------------------
  // アクセス解析(Googleアナリティクス4)
  //   ga4Id : GA4の「測定ID」(G- から始まる文字列)を入れると計測が始まります。
  //           空欄のあいだは何も読み込まず、計測もしません。
  //   ※ 送るのは「職種・診断タイプ・どのボタンを押したか」だけで、各質問の回答内容は送りません。
  // ---------------------------------------------------------
  analytics: {
    ga4Id: 'G-GWSFYFZCS5',
  },

  // ---------------------------------------------------------
  // X(Twitter)シェア
  //   url      : シェアするページのURL(公開URLが変わったらここを変更)
  //   text     : 投稿文。{job} は職種名、{type} はタイプ名に置き換わります
  //   hashtags : ハッシュタグ(# は不要)
  // ---------------------------------------------------------
  share: {
    url: 'https://hiraqu.jp/',
    text: 'HIRAQUで適職診断をしたら、{job}の私は「{type}」でした!\nあなたは何タイプ?',
    hashtags: ['HIRAQU', '適職診断'],
    // シェア経由の訪問を見分けるため、シェアするURLに付けるパラメータ(UTM)
    //   {job} {type} は職種キー・タイプキー(例: nurse_care)に置き換わります
    utm: {
      utm_source: 'x',
      utm_medium: 'social_share',
      utm_campaign: 'result_share',
      utm_content: '{job}_{type}',
    },
  },

  // 結果画面「資格を活かせる仕事」の見出し・説明({job} は職種名に置き換わります。\n で改行)
  jobsHeading: '{job}の資格を活かせる、\nあなた向きの仕事',
  jobsLead: 'あなたの志向から見た仕事の例です。',

  // 結果画面「おすすめの転職サービス」の欄(3職種共通)。見出しの「3社」の数は掲載数から自動で入ります
  servicesKicker: '3社は|どのタイプにも|共通です。',
  servicesCallLead: '60秒で無料登録',
  servicesCallText: '▼公式サイトはこちら',

  // 欄の職種別の設定
  //   pr    : true のとき、欄の右上に「PR」の印を出す(広告リンクを含む職種は必ず true)
  //   notes : 欄の下の注記(1要素=1段落)
  //   order : タイプ別に並び順を変えるときだけ指定(services の番号。0が先頭)
  servicesSection: {
    doctor: {
      pr: true,
      notes: ['※ドクターキャストのリンクは広告です。\n※最新の内容は、各公式サイトでご確認ください。'],
    },
    pharmacist: {
      pr: true,
      notes: [
        '※求人数は|2026年12月25日の|公式サイトの表示です。',
        '※ファーマキャリアの|内容は|広告主の提供情報、|ファルマスタッフと|ヤクジョブの|特徴は|提供資料に|もとづきます|（2026年12月25日時点）。|最新の内容・|求人数・|対応エリアは、|各公式サイトで|ご確認ください。',
      ],
      order: { balance: [1, 0, 2] },
    },
    nurse: {
      pr: false,
      notes: ['※サービス内容は|2026年11月時点の|各公式サイトの|記載に|もとづきます。|最新の内容は、|各公式サイトで|ご確認ください。'],
    },
  },

  // 選択肢をタップしてから次の質問へ進むまでの時間(ミリ秒)
  // ハイライトを見せるための「間」です。短くしすぎると選択が見えません。
  selectDelay: 320,

  // 職種(最初の質問で選ばれた値と対応します)
  jobs: {
    doctor: '医師',
    pharmacist: '薬剤師',
    nurse: '看護師',
  },

  // ---------------------------------------------------------
  // 志向(診断の軸)
  //   キーの並び順が、結果画面のグラフの表示順になります。
  //   また、得点が同点のときは、この並びで先にある志向を優先します。
  //   各志向の得点が最も高いものが「あなたのタイプ」になります。
  // ---------------------------------------------------------
  traits: {
    care:     '寄り添い志向',
    research: '探究志向',
    system:   '仕組みづくり志向',
    business: 'ビジネス志向',
    teach:    '伝える志向',
    balance:  '両立志向',
  },

  // 5段階の回答(左から1点〜5点)
  likertLabels: [
    'まったく当てはまらない',
    'あまり当てはまらない',
    'どちらともいえない',
    'やや当てはまる',
    'とても当てはまる',
  ],

  // ---------------------------------------------------------
  // 紹介サービス(職種ごとに3社)
  // ▼ サービスの追加・削除・差し替えは、ここだけを編集してください。
  //   並び順がそのまま結果画面の表示順になります(タイプ別の例外は servicesSection の order)。
  //   name       : サービス名
  //   trackName  : 計測に使う名前(任意。なければ name)
  //   operator   : 運営会社
  //   bannerCode : ASPの公式バナー広告コード(任意。社名の下に表示)
  //   adCode     : ASPの公式テキスト広告コード(指定すると url・linkText は使わない)
  //   url        : 公式サイトのURL(広告ではないサービス)
  //   linkText   : url を使うときのリンクの文字
  //   features   : 特徴の見出し(title)と本文(text)
  //   adCodeAsIs : true のとき、広告コードの a タグに何も足さない(A8.net)。
  //                なければ target と rel(sponsored noopener)だけを足し、別タブで開く(アクセストレード)
  //   ※ bannerCode・adCode は改変禁止。1文字も変えないでください。
  //   ※ 文言の中の「|」は改行してよい位置(画面には出ない)、\n は必ず改行する位置です。
  // ---------------------------------------------------------
  services: {
    doctor: [
      {
        name: 'ドクターキャスト',
        operator: '株式会社メディカルキャスト',
        // ★公式バナー広告コード。1文字も変えない
        bannerCode: '<a href="https://h.accesstrade.net/sp/cc?rk=0100mj4s00p2q1" rel="nofollow" referrerpolicy="no-referrer-when-downgrade"><img src="https://h.accesstrade.net/sp/rr?rk=0100mj4s00p2q1" alt="" border="0" width="320" height="50"></a>',
        // ★公式テキスト広告コード。1文字も変えない(計測用画像はコード内にある)
        adCode: '<a href="https://h.accesstrade.net/sp/cc?rk=0100923h00p2q1" rel="nofollow" referrerpolicy="no-referrer-when-downgrade">ドクターキャスト<img src="https://h.accesstrade.net/sp/rr?rk=0100923h00p2q1" width="1" height="1" border="0" alt=""></a>',
        features: [
          { title: '①国内最大級の|求人数', text: '非公開求人 |38,000件以上の|求人数で|全国の|医療機関が対象' },
          { title: '②医師の|転職支援20年の|実績', text: '医療についての|知識や|経験が豊富な|医師専門の|キャリアコンサルタントが|サポート' },
          { title: '③様々な|ニーズに対応', text: '民間・|公立病院だけでなく|クリニックや|老健\nへき地・|離島にも強い' },
        ],
      },
      {
        name: '医師転職ドットコム',
        operator: '株式会社メディウェル',
        // 公式サイトのURL(アフィリエイトではない)
        url: 'https://epilogi.dr-10.com/profile/',
        linkText: '医師転職ドットコム',
        features: [
          { title: '①相談から|入職後まで|無料', text: 'キャリア相談から|入職前後の|フォローまで、|費用は|かかりません' },
          { title: '②交渉や|日程調整を|任せられる', text: '条件交渉や|面接の|日程調整は、|専任の|コンサルタントが|行います' },
          { title: '③転職しない|相談も|できる', text: '今の職場に|残る選択も|含めて、|キャリアを|相談できます' },
        ],
      },
      {
        name: 'ジョブメドレー\nエージェント 医師',
        // 計測の名前(service_click の service_name)。過去の数字と続けて見られるように、表示名を変えても変えない
        trackName: 'ジョブメドレーエージェント 医師',
        operator: 'RM CAREER Co., Ltd.',
        // 公式サイトのURL(アフィリエイトではない)
        url: 'https://dr-agent.job-medley.com/register/',
        linkText: 'ジョブメドレー\nエージェント 医師',
        features: [
          { title: '①希望に合う|求人を紹介', text: '保有資格や|希望を|確認したうえで、|希望に合った|求人を|紹介してもらえます' },
          { title: '②交渉や|日程調整を|任せられる', text: '条件交渉や、|見学・面接の|日程調整を|任せられます' },
          { title: '③相談は|登録無料', text: 'キャリアアドバイザーへの|相談は、|無料の|登録で|始められます' },
        ],
      },
    ],
    pharmacist: [
      {
        name: 'ファーマキャリア',
        // 計測の名前(service_click の service_name)。過去の数字と続けて見られるように、表示名を変えても変えない
        trackName: 'ファーマキャリア(正社員)',
        operator: 'エニーキャリア株式会社',
        // ★公式バナー広告コード。1文字も変えない
        bannerCode: '<a href="https://h.accesstrade.net/sp/cc?rk=0100q2hu00p2q1" rel="nofollow" referrerpolicy="no-referrer-when-downgrade"><img src="https://h.accesstrade.net/sp/rr?rk=0100q2hu00p2q1" alt="ファーマキャリア（正社員）" border="0" width="320" height="50"></a>',
        // ★公式テキスト広告コード。1文字も変えない(計測用画像はコード内にある)
        adCode: '<a href="https://h.accesstrade.net/sp/cc?rk=0100q2hz00p2q1" rel="nofollow" referrerpolicy="no-referrer-when-downgrade">薬剤師の転職サービス【ファーマキャリア】<img src="https://h.accesstrade.net/sp/rr?rk=0100q2hz00p2q1" width="1" height="1" border="0" alt=""></a>',
        features: [
          { title: '①オーダーメイド求人', text: 'すでにある|求人を|紹介するのでは|なく、|希望条件に|合わせて|オーダーメイドで|求人を|作成するため、|他では|見つからない|条件で|転職できる|可能性あり！' },
          { title: '②コンサルタントの|質の高さ', text: '大手人材紹介会社で|売上トップだった|コンサルタントを|中心に|立ち上げ、|薬剤師専門の|コンサルタントを|育成し|続けている' },
          { title: '③担当人数を|あえて限定', text: '1人の|コンサルタントが|受け持つ|人数を|限ることで|サポート時間を|確保し、|一人ひとりを|丁寧に|サポート' },
        ],
      },
      {
        name: 'ファルマスタッフ',
        // A8の素材は a タグにも何も足さず、そのまま表示する(同じタブで開く)
        adCodeAsIs: true,
        operator: '株式会社|メディカルリソース|（日本調剤グループ）',
        // ★公式バナー広告コード。1文字も変えない
        bannerCode: '<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3C+ETGK7E+276A+67C4H" rel="nofollow">\n<img border="0" width="320" height="50" alt="" src="https://www23.a8.net/svt/bgt?aid=261202440896&wid=008&eno=01&mid=s00000010261001042000&mc=1"></a>\n<img border="0" width="1" height="1" src="https://www15.a8.net/0.gif?a8mat=4BIH3C+ETGK7E+276A+67C4H" alt="">',
        // ★公式テキスト広告コード。1文字も変えない(計測用画像はコード内にある)
        adCode: '<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3C+ETGK7E+276A+5ZEMQ" rel="nofollow">薬剤師の転職サービス【ファルマスタッフ】</a>\n<img border="0" width="1" height="1" src="https://www14.a8.net/0.gif?a8mat=4BIH3C+ETGK7E+276A+5ZEMQ" alt="">',
        features: [
          { title: '①情報力と|ミスマッチ軽減', text: 'コンサルタントができる限り紹介先を訪問し、\n人員構成や利用機材などリアルな情報を確認' },
          { title: '②手厚い|選考サポートと|安心感', text: '過去の|データに|基づいた|面接・|書類対策は|もちろん、|ご希望や|企業の|状況に応じ、|面接同席も|実施' },
          { title: '③幅広い|選択肢と|キャリアチェンジ支援', text: '調剤薬局や|病院、|企業など|幅広い|求人を|扱っており、|20代〜50代まで|世代を|問わず|サポート可能' },
        ],
      },
      {
        name: 'ヤクジョブ',
        operator: 'クラシス株式会社',
        // 公式サイトのURL(アフィリエイトではない)
        url: 'https://yaku-job.com/',
        linkText: '薬剤師の転職サービス【ヤクジョブ】',
        features: [
          { title: '①業界最多級の|求人数', text: '調剤薬局・|ドラックストアから|病院・|製薬会社まで|7,000社・|52,000件以上' },
          { title: '②企業訪問|レポート', text: '担当|コーディネーターが|職場を|直接訪問して|責任者の人柄・|職場の繁忙度・|スタッフの|定着率を確認' },
          { title: '③利用満足度|94.9%|（自社調べ）', text: '業界歴|30年！|10人に9人は|満足している|薬剤師特化型の|転職サービス' },
        ],
      },
    ],
    nurse: [
      {
        name: 'ナース専科 転職',
        operator: '株式会社エス・エム・エス',
        // 公式サイトのURL(アフィリエイトではない)
        url: 'https://tenshoku.nurse-senka.com/',
        linkText: '看護師の転職サービス【ナース専科 転職】',
        features: [
          { title: '①求人数は|業界最大級', text: '病院だけでなく、|クリニックや施設、|訪問看護など、|幅広い職場から|探せます' },
          { title: '②LINEで|やり取り可能', text: '忙しくて|頻繁に|電話に出れない方も|LINEで|気軽に|やり取りできます' },
          { title: '③応募から|条件交渉までの|支援', text: '書類の添削や|面接対策のほか、|面接日程の調整や|給与・|勤務条件の|交渉を|代行します' },
        ],
      },
      {
        name: 'ナースではたらこ',
        operator: 'ディップ株式会社',
        // 公式サイトのURL(アフィリエイトではない)
        url: 'https://www.hatarako.net/agent/nurse/index.html',
        linkText: '看護師の転職サービス【ナースではたらこ】',
        features: [
          { title: '①「非公開求人」も|紹介', text: 'Webに|公開されていない|最新の|人気求人を|登録者限定で紹介' },
          { title: '②東証プライム|上場企業が運営', text: 'バイトルなどで|おなじみの|上場企業で、|総合求人情報ポータルの|老舗である|ディップ株式会社が|運営' },
          { title: '③日本最大級の|医療機関情報を|掲載', text: '全国各地の|医療機関情報を|網羅。|日本最大級、|看護師さん専門の|転職・|求人サービス' },
        ],
      },
      {
        name: 'レバウェル看護',
        operator: 'レバウェル株式会社',
        // 公式サイトのURL(アフィリエイトではない)
        url: 'https://kango-oshigoto.jp/',
        linkText: '看護師の転職サービス【レバウェル看護】',
        features: [
          { title: '①看護師求人の数は|6万件以上', text: '豊富な|看護師求人の中から|希望する|労働条件に合った|求人だけを紹介' },
          { title: '②職場の詳しい話から|面接対策も|受けられる', text: '職場環境の|情報提供や、|過去の面接をもとに|履歴書の添削、|模擬面接、|面接の日程調整など|すべて無料で|受けられる' },
          { title: '③アドバイザーへの|連絡は|LINEでもOK', text: 'ヒアリング後の|連絡は|LINEやメール、|ショートメッセージ|などから選べる' },
        ],
      },
    ],
  },
};


/* =========================================================
   A-2. QUESTIONS(質問)
   ---------------------------------------------------------
   ・1問目は職種を選ぶ質問です(job を持つ選択肢)。スコアには影響しません。
   ・2問目以降は5段階で答える質問です。
       trait   : 加点する志向(CONFIG.traits のキー)
       reverse : true のとき点数を反転します(5点→1点、4点→2点…)
     各志向に3問ずつ、同じ志向が続かないように並べています。
   ========================================================= */
const QUESTIONS = [
  {
    text: 'あなたの職種を教えてください。',
    options: [
      { label: '医師',   job: 'doctor' },
      { label: '薬剤師', job: 'pharmacist' },
      { label: '看護師', job: 'nurse' },
    ],
  },
  { trait: 'care',     text: '患者さん(利用者さん)と直接話す時間が、仕事のやりがいの中心だ。' },
  { trait: 'research', text: '新しいガイドラインや論文が出ると、自分から読んで確かめたくなる。' },
  { trait: 'system',   text: '目の前の一人だけでなく、地域や組織全体の健康を良くする仕組みに興味がある。' },
  { trait: 'business', text: '医療を「事業」としてとらえ、売上やコストのことも考えてみたい。' },
  { trait: 'teach',    text: '後輩や学生に教えたり、説明したりするのが好きだ。' },
  { trait: 'balance',  text: '仕事は、生活や家族との時間と無理なく両立できることを最優先したい。' },
  { trait: 'care',     text: '一人の患者さんの経過を、長く見守れる仕事にひかれる。' },
  { trait: 'research', text: 'ひとつの分野を深く掘り下げ、「この領域なら任せて」と言われたい。' },
  { trait: 'system',   text: 'マニュアルや業務の流れ、ルールを整えて、職場を回しやすくするのが得意だ。' },
  { trait: 'business', text: '病院や薬局の外(企業など)で、医療の知識を活かす働き方に興味がある。' },
  { trait: 'teach',    text: '難しい医療の話を、相手に合わせてわかりやすく言い換えるのが得意だ。' },
  { trait: 'balance',  text: '急変や緊急対応が多い職場より、落ち着いたペースで働ける職場が合う。' },
  { trait: 'care',     text: '患者さんと接する機会がほとんどない仕事でも、満足して働けると思う。', reverse: true },
  { trait: 'research', text: '「なぜそうなるのか」がわからないことは、そのままにしておけない。' },
  { trait: 'system',   text: '制度や法律、統計データから医療のあり方を考えることには、あまり興味がない。', reverse: true },
  { trait: 'business', text: '成果が数字ではっきり評価される環境のほうが、やる気が出る。' },
  { trait: 'teach',    text: '文章や資料、講演などで、多くの人に情報を届ける仕事にひかれる。' },
  { trait: 'balance',  text: '夜勤・当直やオンコールがあっても、やりがいがあれば気にならない。', reverse: true },
];


/* =========================================================
   A-3. RESULTS(タイプ別の結果文言)
   ---------------------------------------------------------
   キーは CONFIG.traits と同じです(いちばん強い志向 = タイプ)。
     name        : タイプ名
     heading     : 見出しの改行位置を指定するタイプだけ(「|」で改行してよい)
     catchCopy   : タイプ名の下に出る一言
     features    : このタイプの特徴(1要素=1段落)
     jobs        : 職種ごとの「資格を活かせる仕事」
                     title : 仕事名
                     desc  : 一言説明(必要な経験や追加資格があれば書く)
                   ※ 結果画面では上から順に表示します。
                     2番目に強い志向のタイプからも、上から2つを「こちらも相性がよい仕事」として表示します。
     message     : 迷っている人への一言(職種で変えるときは messageByJob)
   ※ \u2060 は、語の途中で改行させないための見えない文字です。
   ========================================================= */
const RESULTS = {
  care: {
    name: '伴走ケアラー',
    character: {
      file: 'images/characters/care.svg',
      name: 'よりそいラッコ',
      line: '手、つないでおくね',
      alt: 'よりそいラッコ（伴走ケアラータイプのキャラクター）',
    },
    catchCopy: '「ありがとう」が、いちばんの原動力。',
    features: [
      '患者さんや利用者さんの暮らしまで考えて関われるタイプです。',
      '表情や言葉の端から変化に気づく観察力があります。',
      '継続して関わり、信頼を育てる働き方で力を発揮します。',
    ],
    jobs: {
      doctor: [
        { title: '在宅医療(訪問診療)の医師', desc: '通院が難しい患者さんの自宅や施設を訪問し、生活の場で診療します。看取りまで長く関わることもあります。' },
        { title: '総合診療医・家庭医', desc: '臓器や年齢を限らず、地域の患者さんの「かかりつけ」として幅広く診ます。' },
        { title: '緩和ケア医', desc: 'がんなどの患者さんの苦痛をやわらげ、本人と家族の時間を支えます。' },
        { title: '地域のクリニックの医師', desc: '外来で同じ患者さんを継続して診ながら、顔の見える関係を築けます。' },
        { title: '地域の中小病院の勤務医', desc: '外来と入院の両方で、地域の患者さんを継続して診られます。退院後の生活まで見すえた診療ができます。' },
      ],
      pharmacist: [
        { title: '在宅訪問薬剤師', desc: '患者さんの自宅や施設に薬を届け、服薬状況や残薬を確認して医師に提案します。' },
        { title: 'かかりつけ薬剤師', desc: '一人の患者さんの服薬を継続して管理し、相談に乗る地域の窓口です(薬局での勤務経験、同じ薬局での勤務時間・在籍期間、研修認定などの要件があります)。' },
        { title: '病院の病棟薬剤師', desc: '病棟で入院患者さんに服薬指導を行い、医師・看護師と治療に関わります。' },
        { title: 'がん・緩和ケアに関わる薬剤師', desc: '抗がん剤や痛み止めの使い方を支え、つらい治療に寄り添います。' },
      ],
      nurse: [
        { title: '訪問看護師', desc: '利用者さんの自宅で、医療的ケアから生活の相談まで担います。一人ひとりと深く関われます。' },
        { title: '緩和ケア病棟・ホスピスの看護師', desc: '残された時間をその人らしく過ごせるよう、本人と家族を支えます。' },
        { title: '回復期リハビリテーション病棟の看護師', desc: '退院後の生活を見すえ、回復していく過程に長く寄り添います。' },
        { title: '慢性期・療養病棟の看護師', desc: '長期入院の患者さんと関係を築き、日々の小さな変化を大切にするケアができます。' },
        { title: '一般病院の病棟看護師(内科系など)', desc: '入院から退院まで患者さんを受け持ち、日々のケアを通じて回復を支えます。' },
      ],
    },
    message: '人に寄り添う力は、どの職場でも求められる大切な強みです。ただ、その力を発揮できるかどうかは、患者さんと関わる時間をどれだけ持てるかに左右されます。今の職場でそれが難しいなら、場所を変えるのもひとつの方法です。',
  },

  research: {
    name: '探究スペシャリスト',
    character: {
      file: 'images/characters/research.svg',
      name: 'なぜなぜフクロウ',
      line: 'それ、根拠ある？',
      alt: 'なぜなぜフクロウ（探究スペシャリストタイプのキャラクター）',
    },
    catchCopy: '「なぜ?」を突きつめて、専門性を武器に。',
    features: [
      '新しい知見を自分で確かめ、深く掘り下げるタイプです。',
      '専門を深めることがやりがいで、頼られると力を発揮します。',
      'エビデンスにもとづいて考える姿勢が強みです。',
    ],
    jobs: {
      doctor: [
        { title: '大学病院・研究機関の医師', desc: '診療と並行して臨床研究や基礎研究に取り組み、新しい治療につなげます。' },
        { title: '専門病院・高度医療機関の専門医', desc: '特定の領域の症例を数多く経験し、専門性を磨き続けられます。' },
        { title: '製薬企業の臨床開発に関わる医師', desc: '新薬の治験を計画・評価し、医学的な判断を担います。' },
        { title: '医薬品の安全性評価に関わる医師', desc: '製薬企業などで副作用の情報を集めて評価し、薬の安全を守ります。' },
        { title: '症例数の多い急性期の市中病院の勤務医', desc: '幅広い疾患や救急の症例を数多く経験し、臨床力と専門性を磨けます。' },
      ],
      pharmacist: [
        { title: '専門・認定薬剤師をめざす病院薬剤師', desc: 'がん・感染制御など専門領域の知識を深め、チーム医療で頼られる存在になります。' },
        { title: '製薬企業の研究・開発職', desc: '新薬の研究や製剤開発、臨床開発に関わります。分野によっては大学院での研究経験が求められます。' },
        { title: '治験コーディネーター(CRC)', desc: '病院などで治験が正しく進むよう、患者さん・医師・製薬企業の間を調整します。' },
        { title: '大学・研究機関の研究職', desc: '薬学の研究や後進の育成に携わります。多くの場合、博士号などが求められます。' },
      ],
      nurse: [
        { title: '認定看護師・専門看護師', desc: '感染管理・がん・救急など特定分野の高い専門性を活かします(所定の教育課程と認定審査が必要です)。' },
        { title: '特定行為研修を修了した看護師', desc: '研修を修了すると、手順書にもとづいて一部の医療行為を行えるようになります。' },
        { title: '大学病院・高度急性期病院の看護師', desc: '最新の治療や難しい症例に関われ、学びの機会が多い環境です。' },
        { title: '治験コーディネーター(CRC)', desc: '看護の知識を活かし、治験に参加する患者さんの安全と試験の質を支えます。' },
        { title: '急性期病院の看護師(救急・ICU・手術室など)', desc: '重症度の高い患者さんや高度な治療に関わり、判断力と専門的な技術を磨けます。' },
      ],
    },
    message: '「もっと知りたい」という気持ちは、大切な強みです。あなたがいちばん深めたいことは、何ですか。あせらず考えてみましょう。',
  },

  system: {
    name: '仕組みデザイナー',
    character: {
      file: 'images/characters/system.svg',
      name: 'しくみビーバー',
      line: '次からは、こうしよう',
      alt: 'しくみビーバー（仕組みデザイナータイプのキャラクター）',
    },
    catchCopy: '一人を診る力で、たくさんの人を守る。',
    features: [
      '目の前の一人の背景にある組織や地域、制度にも目が向くタイプです。',
      'ルールや流れを整え、働きやすく安全な状態をつくるのが得意です。',
      '臨床の経験を「仕組み」に変え、より多くの人の健康に関われます。',
    ],
    jobs: {
      doctor: [
        { title: '公衆衛生医師(保健所・自治体)', desc: '感染症対策や健康づくり、地域の医療体制づくりを担います。' },
        { title: '産業医', desc: '企業で働く人の健康管理や職場環境の改善を担います(所定の研修の修了などの要件があります)。' },
        { title: '保険会社の社医', desc: '生命保険の加入時の診査や、医学的な査定を担当します。' },
        { title: '医系技官(厚生労働省など)', desc: '国の立場から、医療制度や保健医療政策の企画・立案に関わります。' },
        { title: '矯正医官', desc: '刑務所などの矯正施設で、収容されている人の健康を守ります(国家公務員)。' },
      ],
      pharmacist: [
        { title: '行政薬剤師(保健所・都道府県など)', desc: '薬局や医薬品販売業の監視・指導、食品衛生や環境衛生の業務などを担います。' },
        { title: '医薬品の審査・安全対策(PMDAなど)', desc: '新薬などの承認審査や、市販後の安全対策に関わります。' },
        { title: '製薬企業の品質保証・薬事', desc: '医薬品の品質を守る仕組みや、承認申請・法令対応を担います。' },
        { title: '調剤薬局の管理薬剤師', desc: '薬局の医薬品管理や法令の順守、スタッフの業務の流れづくりを担う、店舗の責任者です。' },
      ],
      nurse: [
        { title: '産業看護師(企業の健康管理室)', desc: '社員の健康診断のフォローや健康相談、職場の健康づくりを担います。' },
        { title: '感染管理を担う看護師', desc: '病院全体の感染対策の仕組みをつくり、職員への教育も行います。' },
        { title: '医療安全管理者', desc: 'インシデントを分析し、事故を防ぐ仕組みを院内に広げます。' },
        { title: '看護管理者(主任・看護師長など)', desc: '人員配置や業務改善を通じて、病棟全体の看護の質を高めます。' },
        { title: '保険会社・保険調査会社の医療調査・査定', desc: '看護の知識を活かし、保険金の支払いや保険加入に関わる医療情報の確認・調査を担います。' },
      ],
    },
    message: '「もっと根本から良くしたい」という思いは、医療を支える大切な視点です。仕組みに関わる仕事は求人が表に出にくいものもあるため、早めに情報を集めておくと選択肢が広がります。',
  },

  business: {
    name: 'メディカルビジネス開拓者',
    heading: 'メディカルビジネス|開拓者タイプ',
    character: {
      file: 'images/characters/business.svg',
      name: 'ファーストペンギン',
      line: 'まず、飛びこんでみる',
      alt: 'ファーストペンギン（メディカルビジネス開拓者タイプのキャラクター）',
    },
    catchCopy: '医療の知識を、新しい価値に変える。',
    features: [
      '医療を「事業」や「サービス」としても見られるタイプです。',
      '成果が見える環境や、新しい挑戦でや\u2060る\u2060気が高まります。',
      '医療職の知識とビジネスの視点を、両方活かせるタイプです。',
    ],
    jobs: {
      doctor: [
        { title: '製薬企業のメディカルドクター', desc: '医学的な専門知識で、新薬の開発や安全性の評価、医療者への情報提供を支えます。' },
        { title: 'ヘルステック企業の医師', desc: 'オンライン診療やアプリなど、医療サービスの企画・監修を担います。' },
        { title: '医療系コンサルタント', desc: '病院の経営改善や、企業の医療分野への参入を医師の立場から支援します。' },
        { title: '医療機関の経営に関わる医師(院長・理事など)', desc: '診療に加えて、組織運営や経営判断を担います。開業という選択肢もあります。' },
      ],
      pharmacist: [
        { title: 'MR(医薬情報担当者)', desc: '製薬企業の立場から、医療機関に医薬品の情報を届けます。' },
        { title: '薬局のエリアマネージャー・本部職', desc: '複数店舗の運営や人材育成、店舗の数字の管理を担います。' },
        { title: '薬局の開業・経営', desc: '地域に必要とされる薬局を、自分で形にします。経営の知識も求められます。' },
        { title: 'CRA(臨床開発モニター)', desc: '製薬企業や治験を受託する会社（CRO）で、治験が計画どおりに進んでいるかを確認します。' },
      ],
      nurse: [
        { title: '医療機器メーカーのクリニカルスペシャリスト', desc: '看護の経験を活かし、医療機器の使い方を医療現場に説明・支援します。' },
        { title: '美容クリニックの看護師', desc: '自由診療の現場で、カウンセリングや施術の補助を担います。接客の力も活かせます。' },
        { title: 'ヘルスケア企業の企画・営業職', desc: '看護の知識を活かし、医療・介護向けのサービスや商品を届けます。' },
        { title: '訪問看護ステーションの管\u2060理\u2060者\u2060・\u2060開\u2060業', desc: '事業所の運営や採用、地域の医療機関との連携まで担います(管理者は、必要な知識と経験をもつ常勤の看護師・保健師が務めます)。' },
      ],
    },
    message: '病院や薬局の外にも、医療職の資格を活かせる場所はたくさんあります。ただ、企業への転職は求人の情報が限られ\u2060が\u2060ちです。まずは「どんな仕事があるのか」を知るところから始めてみましょう。',
    // 医師・看護師は1文目だけ変える
    messageByJob: {
      doctor: '病院やクリニックの外にも、医療職の資格を活かせる場所はたくさんあります。ただ、企業への転職は求人の情報が限られ\u2060が\u2060ちです。まずは「どんな仕事があるのか」を知るところから始めてみましょう。',
      nurse: '病院やクリニックの外にも、医療職の資格を活かせる場所はたくさんあります。ただ、企業への転職は求人の情報が限られ\u2060が\u2060ちです。まずは「どんな仕事があるのか」を知るところから始めてみましょう。',
    },
  },

  teach: {
    name: 'ナレッジメッセンジャー',
    character: {
      file: 'images/characters/teach.svg',
      name: 'つたえるハト',
      line: 'つまり、こういうこと！',
      alt: 'つたえるハト（ナレッジメッセンジャータイプのキャラクター）',
    },
    catchCopy: '知っていることを、伝わる言葉で届ける。',
    features: [
      '難しい医療の話を、相手に合わせて伝えられるタイプです。',
      '後輩の成長や、相手の「わかった」がやりがいです。',
      '説明する力は、教育・情報提供・執筆など臨床の外でも活かせます。',
    ],
    jobs: {
      doctor: [
        { title: 'MSL(メディカルサイエンスリ\u2060エ\u2060ゾ\u2060ン\u2060)', desc: '製薬企業で、専門医などと最新の医学情報について学術的な意見交換を行います。' },
        { title: '大学教員・研修医の指導医', desc: '診療と並行して、医学生や研修医の教育を担います。' },
        { title: '医療メディアの監修・執筆', desc: '一般の人に向けて、正しい医療情報を発信します。副業から始める人もいます。' },
        { title: '健康相談・オンライン医療相\u2060談\u2060の\u2060医\u2060師', desc: '電話やチャットで、相談者の不安に寄り添いながら情報を伝えます。' },
      ],
      pharmacist: [
        { title: 'DI(医薬品情報)担当薬剤師', desc: '病院などで医薬品の情報を集めて整理し、医師や看護師からの問い合わせに答えます。' },
        { title: '製薬企業のくすり相談窓口', desc: '医療者や患者さんからの、医薬品に関する\n問い合わせに対応します。' },
        { title: 'MSL(メディカルサイエンスリ\u2060エ\u2060ゾ\u2060ン\u2060)', desc: '製薬企業で、医療者と専門性の高い学術的な情報交換を行います。' },
        { title: 'メディカルライター', desc: '治験の文書や医療者向けの資料、一般向けの記事などを作成します。' },
      ],
      nurse: [
        { title: '看護教員(看護学校・大学)', desc: '看護学生の講義や実習の指導を担います(実務経験や所定の研修などが求められます)。' },
        { title: '病院の教育担当・臨床指導者', desc: '新人看護師の研修を企画し、現場で育成を担います。' },
        { title: '電話健康相談の看護師', desc: '保険会社や自治体の窓口などで、健康や受診の相談に応じます。' },
        { title: '医療ライター・看護系メ\u2060デ\u2060ィ\u2060ア\u2060の\u2060編\u2060集', desc: '看護の経験を活かし、医療や健康の情報をわかりやすく発信します。' },
      ],
    },
    message: '伝える力は、目立たないけれど医療の質を支える大きな強みです。教える仕事や情報を届ける仕事は、臨床の経験があるからこそ説得力が生まれます。今の経験をどう活かせるか、一度整理してみましょう。',
  },

  balance: {
    name: 'ライフバランス・ナビゲーター',
    heading: 'ライフバランス・|ナビゲータータイプ',
    character: {
      file: 'images/characters/balance.svg',
      name: 'マイペースガメ',
      line: '定時で帰るのも、技術',
      alt: 'マイペースガメ（ライフバランス・ナビゲータータイプのキャラクター）',
    },
    catchCopy: '資格を活かして、無理なく長く。',
    features: [
      '仕事も生活も大切に、自分のペースで長く働きたいタイプです。',
      '落ち着いた環境で、ていねいに取り組むと力を発揮します。',
      '働き方の条件を整えながら、専門性を活かしていけます。',
    ],
    jobs: {
      doctor: [
        { title: '介護老人保健施設(老健)の医師', desc: '入所者の健康管理や、在宅復帰に向けた医療を担います。日勤中心で当直なしの求人もあります(オンコールの有無は施設によって異なります)。' },
        { title: '健診センター・人間ドックの医師', desc: '健康診断や結果説明が中心で、勤務時間が決まっていることが多い仕事です。' },
        { title: '療養型病院の医師', desc: '状態が安定した患者さんを中心に、落ち着いたペースで診療できます。' },
        { title: '非常勤・スポット勤務の組み合わせ', desc: '外来や健診などを組み合わせ、働く日数や時間を自分で調整できます。' },
        { title: '当直なし・少なめの病院の常勤医', desc: '常勤として安定した収入を得ながら、当直やオンコールの負担をおさえて働けます(条件は病院によって異なります)。' },
      ],
      pharmacist: [
        { title: '地域の調剤薬局の薬剤師', desc: '営業時間が決まっている薬局が多く、生活リズムを整えやすい働き方です。' },
        { title: 'ドラッグストアの薬剤師(調剤併設など)', desc: '勤務地の選択肢が多く、通いやすい職場を見つけやすいのが特徴です。' },
        { title: '派遣薬剤師', desc: '働く期間や曜日、時間を選びやすい働き方です。派遣先は調剤薬局やドラッグストアが中心です。' },
      ],
      nurse: [
        { title: 'クリニック(外来)の看護師', desc: '夜勤がなく、診療時間に合わせて働けることが多い職場です。' },
        { title: '健診センターの看護師', desc: '採血や検査の案内などが中心で、土日休みの職場もあります。' },
        { title: '介護施設(特養・老健・デイサービスなど)の看護師', desc: '入所者や利用者の健康管理が中心です。夜勤の有無は施設によって異なります。' },
        { title: '保育園・企業などの看護師', desc: '子どもや社員の健康管理を担います。勤務時間が決まっていることが多い仕事です。' },
        { title: '夜勤なし・日勤のみの病院の看護師', desc: '病院の看護に関わりながら、生活リズムを整えやすい働き方です。外来や日勤専従などの求人があります。' },
      ],
    },
    message: '働き方を見直したいと思うのは、資格をこれからも長く活かしていくための大切な一歩です。今の職場で頑張り続けるか、環境を変えるか。比べられる材料をそろえてから決めても遅くはありません。',
  },
};


/* =========================================================
   B. 動作(ロジック)
   ---------------------------------------------------------
   ここから下は、通常は編集不要です。
   ========================================================= */

/* ---------- B-1. 状態管理 ---------- */
const state = {
  current: 0,        // いま表示している質問の番号(0始まり)
  answers: [],       // 各質問で選んだ選択肢の番号(戻ったときの復元に使用)
  isLocked: false,   // アニメーション中の連打を防ぐためのフラグ
};

/* ---------- B-2. よく使う要素 ---------- */
const $ = (id) => document.getElementById(id);

const els = {
  screens: {
    start: $('screen-start'),
    question: $('screen-question'),
    result: $('screen-result'),
  },
  progressCurrent: $('progress-current'),
  progressTotal: $('progress-total'),
  progressBar: $('progress-bar'),
  progressFill: $('progress-fill'),
  questionBody: $('question-body'),
  questionNumber: $('question-number'),
  questionText: $('question-text'),
  options: $('options'),
  btnStart: $('btn-start'),
  btnBack: $('btn-back'),
  btnRetry: $('btn-retry'),
};

/* ---------- B-3. 汎用関数 ---------- */

// 文言中の {service} {job} {type} を置き換える
function fillText(text, vars) {
  return text
    .replace(/\{service\}/g, vars.service || '')
    .replace(/\{job\}/g, vars.job || '')
    .replace(/\{type\}/g, vars.type || '');
}

// URLにUTMパラメータを付ける(keys: 置き換え用の職種キー・タイプキー)
function withUtm(baseUrl, utm, keys) {
  const url = new URL(baseUrl);
  Object.entries(utm || {}).forEach(([name, value]) => {
    url.searchParams.set(name, fillText(value, keys));
  });
  return url.toString();
}

// X(Twitter)の投稿画面を開くURLを作る
function buildShareUrl(vars, keys) {
  const params = new URLSearchParams({
    text: fillText(CONFIG.share.text, vars),
    url: withUtm(CONFIG.share.url, CONFIG.share.utm, keys),
    hashtags: CONFIG.share.hashtags.join(','),
  });
  return `https://x.com/intent/tweet?${params.toString()}`;
}

// 要素を作ってテキストを入れる(HTMLとして解釈しないので安全)
function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

// 改行位置つきの文言を入れる(「|」=改行してよい位置、\n=必ず改行する位置)
function setPhrased(el, text) {
  el.replaceChildren();
  text.split('\n').forEach((line, i) => {
    if (i) el.append(document.createElement('br'));
    line.split('|').forEach((part, j) => {
      if (j) el.append(document.createElement('wbr'));
      el.append(part);
    });
  });
  return el;
}

// 画面を切り替える(フェードイン)
function showScreen(name) {
  Object.entries(els.screens).forEach(([key, screen]) => {
    screen.classList.toggle('is-active', key === name);
  });
  // 結果画面だけ、おすすめサービスの欄を画面の端まで広げるために左右の余白をなくす
  $('app').classList.toggle('app--result', name === 'result');
  window.scrollTo({ top: 0, behavior: 'auto' });
}

// アニメーション用クラスを付け直す(同じアニメーションを再生し直すため)
function playAnimation(el, className) {
  el.classList.remove('is-leaving', 'is-entering', 'is-entering-back');
  void el.offsetWidth; // 再描画を強制してアニメーションをリセット
  el.classList.add(className);
}

// 質問の選択肢ラベル(職種の質問はそのまま、5段階の質問は共通ラベル)
function getOptionLabels(question) {
  return question.options
    ? question.options.map((option) => option.label)
    : CONFIG.likertLabels;
}

/* ---------- B-3b. アクセス解析 ---------- */

// GA4を読み込む(測定IDが設定されているときだけ)
function loadAnalytics() {
  const id = CONFIG.analytics.ga4Id;
  if (!/^G-[A-Z0-9]+$/.test(id)) return;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.append(script);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id);
}

// イベントを送る(計測していないときは何もしない)
//   diagnosis_start    : 「診断をはじめる」を押した
//   question_view      : 各質問を表示した(どこで離脱したかを見るため)
//   diagnosis_complete : 結果画面を表示した
//   service_view       : 結果画面の「おすすめの転職サービス」欄が画面に入った(診断1回につき1度)
//   service_click      : おすすめサービスのリンクを押した(link_type は banner=バナー / text=文字リンク)
//   share_click        : 「結果をXでシェアする」を押した
//   diagnosis_retry    : 「もう一度診断する」を押した
function track(eventName, params = {}) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}

// いまの診断結果(イベントに付ける情報)
const tracking = { job: '', type: '', subType: '' };

// サービス欄が画面に入ったら1度だけ service_view を送る(IntersectionObserver がない環境では送らない)
let serviceViewObserver = null;
function stopServiceViewWatch() {
  if (serviceViewObserver) {
    serviceViewObserver.disconnect();
    serviceViewObserver = null;
  }
}
function watchServiceView() {
  stopServiceViewWatch();
  const target = $('result-services');
  if (!target || typeof window.IntersectionObserver !== 'function') return;
  serviceViewObserver = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    stopServiceViewWatch();
    track('service_view', { job: tracking.job, result_type: tracking.type });
  });
  serviceViewObserver.observe(target);
}

/* ---------- B-4. 質問画面 ---------- */

// いまの質問を表示する
function renderQuestion() {
  const index = state.current;
  const question = QUESTIONS[index];
  const total = QUESTIONS.length;

  // プログレスバー(回答済みの数ではなく「いま何問目か」を表示)
  els.progressCurrent.textContent = index + 1;
  els.progressTotal.textContent = total;
  els.progressBar.setAttribute('aria-valuemax', total);
  els.progressBar.setAttribute('aria-valuenow', index + 1);
  els.progressFill.style.width = `${((index + 1) / total) * 100}%`;

  // 質問文
  els.questionNumber.textContent = `Q${index + 1}`;
  els.questionText.textContent = question.text;

  // 選択肢
  els.options.classList.toggle('options--likert', !question.options);
  const buttons = getOptionLabels(question).map((label, optionIndex) => {
    const btn = createEl('button', 'option', label);
    btn.type = 'button';
    btn.setAttribute('role', 'listitem');

    // 戻ってきたときは、前に選んだ選択肢をハイライトして復元
    if (state.answers[index] === optionIndex) {
      btn.classList.add('is-selected');
      btn.setAttribute('aria-pressed', 'true');
    } else {
      btn.setAttribute('aria-pressed', 'false');
    }

    btn.addEventListener('click', () => selectOption(optionIndex, btn));
    return btn;
  });
  els.options.replaceChildren(...buttons);

  track('question_view', { question_number: index + 1 });
}

// 選択肢が選ばれたとき
function selectOption(optionIndex, btn) {
  if (state.isLocked) return;
  state.isLocked = true;

  // 選んだ瞬間にハイライト
  els.options.querySelectorAll('.option').forEach((el) => {
    el.classList.remove('is-selected');
    el.setAttribute('aria-pressed', 'false');
  });
  btn.classList.add('is-selected');
  btn.setAttribute('aria-pressed', 'true');

  state.answers[state.current] = optionIndex;

  // 少し間をおいてから次へ
  setTimeout(() => {
    if (state.current < QUESTIONS.length - 1) {
      goToQuestion(state.current + 1, 'forward');
    } else {
      showResult();
      state.isLocked = false;
    }
  }, CONFIG.selectDelay);
}

// 指定の質問へ移動する(direction: 'forward' | 'back')
function goToQuestion(nextIndex, direction) {
  state.isLocked = true;
  playAnimation(els.questionBody, 'is-leaving');

  // フェードアウトが終わったら中身を差し替えてフェードイン
  setTimeout(() => {
    state.current = nextIndex;
    renderQuestion();
    playAnimation(els.questionBody, direction === 'back' ? 'is-entering-back' : 'is-entering');
    state.isLocked = false;
  }, 200);
}

// 「前の質問に戻る」
function goBack() {
  if (state.isLocked) return;
  if (state.current === 0) {
    // 1問目ならスタート画面へ
    showScreen('start');
    return;
  }
  goToQuestion(state.current - 1, 'back');
}

/* ---------- B-5. 判定 ---------- */

// 回答から職種・志向ごとの得点・タイプを判定する
function calculateResult() {
  const traitKeys = Object.keys(CONFIG.traits);
  const scores = Object.fromEntries(traitKeys.map((key) => [key, 0]));
  const maxScores = Object.fromEntries(traitKeys.map((key) => [key, 0]));
  const scaleMax = CONFIG.likertLabels.length;
  let job = null;

  QUESTIONS.forEach((question, qIndex) => {
    const answer = state.answers[qIndex];
    if (answer === undefined) return;

    if (question.options) {
      // 職種の質問
      const option = question.options[answer];
      if (option && option.job) job = option.job;
      return;
    }

    if (!(question.trait in scores)) return;
    const point = answer + 1; // 1〜5点
    scores[question.trait] += question.reverse ? scaleMax + 1 - point : point;
    maxScores[question.trait] += scaleMax;
  });

  // 志向を得点の高い順に並べる(同点は CONFIG.traits の並び順を優先)
  const ranked = [...traitKeys].sort((a, b) => scores[b] - scores[a]);

  return {
    job: job || Object.keys(CONFIG.jobs)[0],
    type: ranked[0],
    subType: ranked[1],
    scores,
    maxScores,
  };
}

/* ---------- B-6. 結果画面 ---------- */

// 志向のバランス(横棒グラフ)を作る
function buildTraitChart(scores, maxScores, type) {
  return Object.entries(CONFIG.traits).map(([key, label]) => {
    // 最低点(1点×問題数)を0%、最高点を100%として表示
    const count = maxScores[key] / CONFIG.likertLabels.length;
    const min = count;
    const range = maxScores[key] - min;
    const percent = range > 0 ? Math.round(((scores[key] - min) / range) * 100) : 0;

    const row = createEl('div', 'trait' + (key === type ? ' is-top' : ''));
    row.append(createEl('span', 'trait__label', label));
    const bar = createEl('span', 'trait__bar');
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', `${label} ${percent}%`);
    const fill = createEl('span', 'trait__fill');
    fill.style.width = `${Math.max(percent, 3)}%`;
    bar.append(fill);
    row.append(bar);
    row.append(createEl('span', 'trait__value', `${percent}%`));
    return row;
  });
}

// 仕事カードを作る
function buildJobCard(item) {
  const card = createEl('article', 'job-card');
  card.append(createEl('h4', 'job-card__title', item.title));
  card.append(createEl('p', 'job-card__desc', item.desc));
  return card;
}

// サービス紹介カードを作る(サービスごとに1枚)
function buildServiceCard(service) {
  const card = createEl('article', 'pick-card');
  card.append(setPhrased(createEl('h4', 'pick-card__name'), service.name));
  card.append(setPhrased(createEl('p', 'pick-card__operator'), service.operator));

  if (service.bannerCode) {
    const banner = createEl('div', 'pick-card__banner');
    insertAdCode(banner, service.bannerCode, service);
    card.append(watchServiceClick(banner, service, 'banner'));
  }

  const features = createEl('div', 'pick-card__features');
  features.append(createEl('p', 'pick-card__features-head', '特徴'));
  service.features.forEach((item) => {
    features.append(setPhrased(createEl('h5', 'pick-card__feature-title'), item.title));
    features.append(setPhrased(createEl('p', 'pick-card__feature-text'), item.text));
  });
  card.append(features);

  const call = createEl('p', 'pick-card__call');
  call.append(createEl('span', 'pick-card__call-lead', CONFIG.servicesCallLead));
  call.append(createEl('span', '', CONFIG.servicesCallText));
  card.append(call);

  const link = createEl('div', 'pick-card__link');
  if (service.adCode) {
    insertAdCode(link, service.adCode, service);
  } else {
    const a = setPhrased(createEl('a'), service.linkText);
    a.href = service.url;
    a.target = '_blank';
    a.rel = 'noopener';
    link.append(a);
  }
  card.append(watchServiceClick(link, service, 'text'));
  return card;
}

// 公式広告コードをそのまま入れる。adCodeAsIs でなければ、a タグに target と rel(sponsored noopener)だけを足す
function insertAdCode(box, code, service) {
  box.innerHTML = code;
  if (service.adCodeAsIs) return;
  const link = box.querySelector('a');
  link.target = '_blank';
  link.relList.add('sponsored', 'noopener');
}

// リンクのクリックを計測する。広告コードを書き換えないように、外側の要素で拾う
function watchServiceClick(box, service, linkType) {
  box.addEventListener('click', (event) => {
    if (!event.target.closest('a')) return;
    track('service_click', {
      service_name: service.trackName || service.name,
      job: tracking.job,
      result_type: tracking.type,
      link_type: linkType,
    });
  });
  return box;
}

// おすすめサービスの欄を作る
function renderServices(job, type) {
  const section = CONFIG.servicesSection[job];
  const all = CONFIG.services[job];
  const order = section.order && section.order[type];
  const services = order ? order.map((index) => all[index]) : all;

  $('result-services-section').classList.toggle('picks--pr', section.pr);
  $('result-services-pr').hidden = !section.pr;
  $('result-services-count').textContent = `${services.length}社`;
  setPhrased($('result-services-kicker'), CONFIG.servicesKicker);
  $('result-services').replaceChildren(...services.map(buildServiceCard));
  $('result-services-notes').replaceChildren(
    ...section.notes.map((note) => setPhrased(createEl('p', 'picks__note'), note))
  );
}

// 結果を表示する
function showResult() {
  const { type, subType, job, scores, maxScores } = calculateResult();
  const result = RESULTS[type];
  const vars = { job: CONFIG.jobs[job] };
  Object.assign(tracking, { job, type, subType });
  // 色などをタイプ・職種で変えるための目印(style.css で使う)
  els.screens.result.dataset.job = job;
  els.screens.result.dataset.type = type;

  // ① タイプ名
  const ch = result.character;
  const chImg = $('result-char-img');
  chImg.src = ch.file;
  chImg.alt = ch.alt;
  $('result-char-name').textContent = ch.name;
  $('result-char-line').textContent = `「${ch.line}」`;
  // 「〇〇」と「タイプ」の間(heading があるタイプは「|」の位置)で折り返せるようにする
  setPhrased($('result-type-name'), result.heading || `${result.name}|タイプ`);
  $('result-catch').textContent = result.catchCopy;

  // ② 志向のバランス
  $('result-traits').replaceChildren(...buildTraitChart(scores, maxScores, type));

  // ③ 特徴
  $('result-features').replaceChildren(
    ...result.features.map((line) => createEl('p', '', fillText(line, vars)))
  );

  // ④ 資格を活かせる仕事(タイプ別 × 職種別)
  setPhrased($('result-jobs-heading'), fillText(CONFIG.jobsHeading, vars));
  $('result-jobs-lead').textContent = fillText(CONFIG.jobsLead, vars);
  $('result-jobs').replaceChildren(...result.jobs[job].map(buildJobCard));

  // ⑤ 迷っている人への一言
  $('result-message').textContent = fillText((result.messageByJob && result.messageByJob[job]) || result.message, vars);

  // ⑥ おすすめサービス(職種ごと)
  renderServices(job, type);

  // X(Twitter)シェアボタン
  const shareUrl = buildShareUrl(
    { job: CONFIG.jobs[job], type: `${result.name}タイプ` },
    { job, type }
  );
  document.querySelectorAll('[data-share-x]').forEach((link) => {
    link.href = shareUrl;
  });

  showScreen('result');
  track('diagnosis_complete', { job, result_type: type, result_sub_type: subType });
  watchServiceView();
}

/* ---------- B-7. 開始・リセット ---------- */

function startDiagnosis() {
  track('diagnosis_start');
  state.current = 0;
  state.answers = [];
  state.isLocked = false;
  renderQuestion();
  els.questionBody.classList.remove('is-leaving', 'is-entering', 'is-entering-back');
  showScreen('question');
}

function restart() {
  stopServiceViewWatch();
  track('diagnosis_retry', { job: tracking.job, result_type: tracking.type });
  state.current = 0;
  state.answers = [];
  state.isLocked = false;
  showScreen('start');
}

/* ---------- B-8. 初期化 ---------- */

function init() {
  // 設定値をページに反映
  document.querySelectorAll('[data-pr-notice]').forEach((el) => {
    el.textContent = CONFIG.prNotice;
  });
  $('disclaimer').textContent = CONFIG.disclaimer;
  $('footer-copy').textContent = `© ${new Date().getFullYear()} ${CONFIG.siteName}`;

  // アクセス解析
  loadAnalytics();
  document.querySelectorAll('[data-share-x]').forEach((link, i) => {
    link.addEventListener('click', () => {
      track('share_click', {
        job: tracking.job,
        result_type: tracking.type,
        button_position: i === 0 ? 'top' : 'bottom',
      });
    });
  });

  // ボタンのイベント
  els.btnStart.addEventListener('click', startDiagnosis);
  els.btnBack.addEventListener('click', goBack);
  els.btnRetry.addEventListener('click', restart);
}

document.addEventListener('DOMContentLoaded', init);
