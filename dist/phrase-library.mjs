export const levels = ['Beginner', 'Easy', 'Medium', 'Fluent'];

// Each family has one sentence pattern per level. Every item can be used
// naturally with all four patterns in its family. Spaces in kana mark word breaks.
const families = [
  {
    category: 'Ordering food',
    items: [
      'water|お水|おみず', 'a menu|メニュー|めにゅー', 'the bill|お会計|おかいけい',
      'another plate|取り皿|とりざら', 'some chopsticks|お箸|おはし', 'a spoon|スプーン|すぷーん',
      'a glass|グラス|ぐらす', 'a napkin|ナプキン|なぷきん'
    ],
    patterns: [
      '{item}, please.|{item}をお願いします。|{item} を おねがい します。',
      'Can I have {item}?|{item}をもらえますか？|{item} を もらえます か？',
      'Sorry, I forgot to ask for {item}.|すみません、{item}をお願いするのを忘れていました。|すみません、 {item} を おねがい する の を わすれて いました。',
      'Excuse me, could you bring me {item} when you have a moment?|すみません、お手すきの際に{item}を持ってきていただけますか？|すみません、 おてすき の さい に {item} を もって きて いただけます か？'
    ]
  },
  {
    category: 'Ordering food',
    items: [
      'peanuts|ピーナッツ|ぴーなっつ', 'eggs|卵|たまご', 'milk|牛乳|ぎゅうにゅう',
      'wheat|小麦|こむぎ', 'shrimp|エビ|えび', 'pork|豚肉|ぶたにく',
      'fish stock|魚のだし|さかな の だし', 'sesame|ごま|ごま'
    ],
    patterns: [
      'Does this have {item} in it?|これに{item}は入っていますか？|これ に {item} は はいって います か？',
      'Can you make this without {item}?|{item}を抜いて作れますか？|{item} を ぬいて つくれます か？',
      'Could you check whether the sauce contains {item}?|ソースに{item}が入っているか確認してもらえますか？|そーす に {item} が はいって いる か かくにん して もらえます か？',
      'If the dish contains {item}, could you suggest another one?|{item}が入っているようでしたら、別の料理を勧めていただけますか？|{item} が はいって いる よう でしたら、 べつ の りょうり を すすめて いただけます か？'
    ]
  },
  {
    category: 'Meeting people',
    items: [
      'the sales team|営業チーム|えいぎょう ちーむ', 'the development team|開発チーム|かいはつ ちーむ',
      'the design team|デザインチーム|でざいん ちーむ', 'the support team|サポートチーム|さぽーと ちーむ',
      'the accounting department|経理部|けいりぶ', 'human resources|人事部|じんじぶ',
      'the marketing team|マーケティングチーム|まーけてぃんぐ ちーむ', 'the operations team|運用チーム|うんよう ちーむ'
    ],
    patterns: [
      'I’m with {item}.|{item}の者です。|{item} の もの です。',
      'I recently joined {item}.|最近、{item}に入りました。|さいきん、 {item} に はいりました。',
      'I’ll be working with {item} starting this month.|今月から{item}で働くことになりました。|こんげつ から {item} で はたらく こと に なりました。',
      'I’ve just joined {item}, and I’m looking forward to working with you.|このたび{item}に加わりました。どうぞよろしくお願いいたします。|このたび {item} に くわわりました。 どうぞ よろしく おねがい いたします。'
    ]
  },
  {
    category: 'Meeting people',
    items: [
      'this café|このカフェ|この かふぇ', 'this neighborhood|この辺り|この あたり', 'this city|この街|この まち',
      'this park|この公園|この こうえん', 'this exhibition|この展示会|この てんじかい',
      'this restaurant|このお店|この おみせ', 'this festival|このお祭り|この おまつり',
      'this museum|この美術館|この びじゅつかん'
    ],
    patterns: [
      'Is this your first time visiting {item}?|{item}に来るのは初めてですか？|{item} に くる の は はじめて です か？',
      'Do you come to {item} often?|{item}にはよく来ますか？|{item} に は よく きます か？',
      'What do you like best about {item}?|{item}のどんなところが一番好きですか？|{item} の どんな ところ が いちばん すき です か？',
      'If you know {item} well, I’d love to hear what you recommend.|{item}に詳しかったら、おすすめを教えてもらえるとうれしいです。|{item} に くわしかったら、 おすすめ を おしえて もらえる と うれしい です。'
    ]
  },
  {
    category: 'Directions',
    items: [
      'the nearest convenience store|一番近いコンビニ|いちばん ちかい こんびに',
      'the bus stop|バス停|ばすてい', 'the taxi stand|タクシー乗り場|たくしー のりば',
      'the post office|郵便局|ゆうびんきょく', 'the supermarket|スーパー|すーぱー',
      'the city hall|市役所|しやくしょ', 'the station entrance|駅の入口|えき の いりぐち',
      'the information desk|案内所|あんないじょ'
    ],
    patterns: [
      'Where is {item}?|{item}はどこですか？|{item} は どこ です か？',
      'How do I get to {item}?|{item}へはどう行けばいいですか？|{item} へ は どう いけば いい です か？',
      'About how long does it take to walk to {item}?|{item}まで歩いて何分ぐらいですか？|{item} まで あるいて なんぷん ぐらい です か？',
      'Could you show me the easiest route to {item} on this map?|{item}までの分かりやすい行き方を、この地図で教えていただけますか？|{item} まで の わかりやすい いきかた を、 この ちず で おしえて いただけます か？'
    ]
  },
  {
    category: 'Directions',
    items: [
      'the north exit|北口|きたぐち', 'the south exit|南口|みなみぐち', 'the east exit|東口|ひがしぐち',
      'the west exit|西口|にしぐち', 'the main entrance|正面入口|しょうめん いりぐち',
      'the elevator|エレベーター|えれべーたー', 'the parking lot|駐車場|ちゅうしゃじょう',
      'the restroom|トイレ|といれ'
    ],
    patterns: [
      'Is {item} this way?|{item}はこちらですか？|{item} は こちら です か？',
      'Is it far from here to {item}?|ここから{item}までは遠いですか？|ここ から {item} まで は とおい です か？',
      'Am I going the right way for {item}?|{item}に行くには、この道で合っていますか？|{item} に いく に は、 この みち で あって います か？',
      'Is there a way to get to {item} without using the stairs?|階段を使わずに{item}まで行けるルートはありますか？|かいだん を つかわず に {item} まで いける るーと は あります か？'
    ]
  },
  {
    category: 'Transit',
    items: [
      'Tokyo Station|東京駅|とうきょうえき', 'Shinjuku|新宿|しんじゅく', 'Shibuya|渋谷|しぶや',
      'Shinagawa|品川|しながわ', 'Yokohama|横浜|よこはま', 'Kyoto|京都|きょうと',
      'Shin-Osaka|新大阪|しんおおさか', 'Nagoya|名古屋|なごや'
    ],
    patterns: [
      'One ticket to {item}, please.|{item}までの切符を一枚お願いします。|{item} まで の きっぷ を いちまい おねがい します。',
      'Does this train stop at {item}?|この電車は{item}に止まりますか？|この でんしゃ は {item} に とまります か？',
      'Do I have to change trains to get to {item}?|{item}まで行くには、途中で乗り換えが必要ですか？|{item} まで いく に は、 とちゅう で のりかえ が ひつよう です か？',
      'What’s the best way to get to {item} with as few transfers as possible?|できるだけ乗り換えずに{item}へ行くには、どのルートがよいでしょうか？|できる だけ のりかえず に {item} へ いく に は、 どの るーと が よい でしょう か？'
    ]
  },
  {
    category: 'Transit',
    items: [
      'the Yamanote Line|山手線|やまのてせん', 'the Chuo Line|中央線|ちゅうおうせん',
      'the Keihin-Tohoku Line|京浜東北線|けいひんとうほくせん', 'the Ginza Line|銀座線|ぎんざせん',
      'the Marunouchi Line|丸ノ内線|まるのうちせん', 'the Tozai Line|東西線|とうざいせん',
      'the Oedo Line|大江戸線|おおえどせん', 'the Hibiya Line|日比谷線|ひびやせん'
    ],
    patterns: [
      'Which platform is {item} on?|{item}は何番ホームですか？|{item} は なんばん ほーむ です か？',
      'Can I transfer to {item} here?|ここで{item}に乗り換えられますか？|ここ で {item} に のりかえられます か？',
      'Is there a separate gate for {item}?|{item}には別の改札がありますか？|{item} に は べつ の かいさつ が あります か？',
      'How can I find out when the next train on {item} leaves?|{item}の次の電車が何時に出るかは、どこで確認できますか？|{item} の つぎ の でんしゃ が なんじ に でる か は、 どこ で かくにん できます か？'
    ]
  },
  {
    category: 'Office',
    items: [
      'the printer|プリンター|ぷりんたー', 'the scanner|スキャナー|すきゃなー',
      'the conference phone|会議用電話|かいぎよう でんわ', 'the projector|プロジェクター|ぷろじぇくたー',
      'the copier|コピー機|こぴーき', 'the meeting room screen|会議室の画面|かいぎしつ の がめん',
      'the shared computer|共用パソコン|きょうよう ぱそこん', 'the paper shredder|シュレッダー|しゅれっだー'
    ],
    patterns: [
      'Can I use {item}?|{item}を使ってもいいですか？|{item} を つかって も いい です か？',
      'How do I use {item}?|{item}はどう使えばいいですか？|{item} は どう つかえば いい です か？',
      'I’m having trouble getting {item} to work.|{item}がうまく使えなくて困っています。|{item} が うまく つかえなくて こまって います。',
      'When you have a moment, could you show me how to use {item}?|お時間のあるときに、{item}の使い方を教えていただけますか？|おじかん の ある とき に、 {item} の つかいかた を おしえて いただけます か？'
    ]
  },
  {
    category: 'Office',
    items: [
      'the latest version|最新版|さいしんばん', 'the shared file|共有ファイル|きょうゆう ふぁいる',
      'the draft|下書き|したがき', 'the report|報告書|ほうこくしょ', 'the proposal|提案書|ていあんしょ',
      'the spreadsheet|スプレッドシート|すぷれっどしーと', 'the slides|スライド|すらいど',
      'the checklist|チェックリスト|ちぇっくりすと'
    ],
    patterns: [
      'Where can I find {item}?|{item}はどこにありますか？|{item} は どこ に あります か？',
      'Could you send me {item}?|{item}を送ってもらえますか？|{item} を おくって もらえます か？',
      'Could you let me know when you’ve updated {item}?|{item}を更新したら教えてもらえますか？|{item} を こうしん したら おしえて もらえます か？',
      'If {item} is ready for review, could you share it with the team?|{item}の確認ができる状態でしたら、チームに共有していただけますか？|{item} の かくにん が できる じょうたい でしたら、 ちーむ に きょうゆう して いただけます か？'
    ]
  },
  {
    category: 'Meetings',
    items: [
      'today’s meeting|今日の会議|きょう の かいぎ', 'the morning briefing|朝の打ち合わせ|あさ の うちあわせ',
      'the team meeting|チーム会議|ちーむ かいぎ', 'the client meeting|お客様との打ち合わせ|おきゃくさま と の うちあわせ',
      'the training session|研修|けんしゅう', 'the orientation|オリエンテーション|おりえんてーしょん',
      'the one-on-one|個別面談|こべつ めんだん', 'the weekly meeting|定例会議|ていれい かいぎ'
    ],
    patterns: [
      'What time is {item}?|{item}は何時ですか？|{item} は なんじ です か？',
      'Where will {item} be held?|{item}はどこで行いますか？|{item} は どこ で おこないます か？',
      'Is there anything I should prepare for {item}?|{item}に向けて準備することはありますか？|{item} に むけて じゅんび する こと は あります か？',
      'If the schedule for {item} changes, could you send me the new details?|{item}の日程が変更になりましたら、新しい予定をお知らせいただけますか？|{item} の にってい が へんこう に なりましたら、 あたらしい よてい を おしらせ いただけます か？'
    ]
  },
  {
    category: 'Meetings',
    items: [
      'the timeline|スケジュール|すけじゅーる', 'the budget|予算|よさん', 'the deadline|締め切り|しめきり',
      'the next steps|次のステップ|つぎ の すてっぷ', 'the goal|目標|もくひょう',
      'the agenda|議題|ぎだい', 'the division of responsibilities|役割分担|やくわり ぶんたん',
      'the scope of the project|プロジェクトの範囲|ぷろじぇくと の はんい'
    ],
    patterns: [
      'Could I ask about {item}?|{item}について質問してもいいですか？|{item} に ついて しつもん して も いい です か？',
      'Could you explain {item} again?|{item}についてもう一度説明してもらえますか？|{item} に ついて もう いちど せつめい して もらえます か？',
      'Can we confirm {item} before we move on?|次に進む前に、{item}を確認してもいいですか？|つぎ に すすむ まえ に、 {item} を かくにん して も いい です か？',
      'Could we make sure we’re all on the same page about {item}?|{item}について認識をそろえておければと思います。|{item} に ついて にんしき を そろえて おければ と おもいます。'
    ]
  },
  {
    category: 'Work admin',
    items: [
      'my work schedule|勤務予定|きんむ よてい', 'my remaining leave|有給休暇の残日数|ゆうきゅう きゅうか の ざんにっすう',
      'my payslip|給与明細|きゅうよ めいさい', 'the company calendar|会社のカレンダー|かいしゃ の かれんだー',
      'the remote-work policy|在宅勤務のルール|ざいたく きんむ の るーる', 'the dress code|服装のルール|ふくそう の るーる',
      'the expense policy|経費精算のルール|けいひ せいさん の るーる',
      'my emergency contact information|緊急連絡先|きんきゅう れんらくさき'
    ],
    patterns: [
      'Where can I check {item}?|{item}はどこで確認できますか？|{item} は どこ で かくにん できます か？',
      'Can I check {item} online?|{item}はオンラインで確認できますか？|{item} は おんらいん で かくにん できます か？',
      'Who should I contact if I have a question about {item}?|{item}について質問があるときは、どなたに聞けばよいですか？|{item} に ついて しつもん が ある とき は、 どなた に きけば よい です か？',
      'Could you tell me where to find the latest information about {item}?|{item}に関する最新情報をどこで確認できるか、教えていただけますか？|{item} に かんする さいしん じょうほう を どこ で かくにん できる か、 おしえて いただけます か？'
    ]
  },
  {
    category: 'Work admin',
    items: [
      'my timesheet|勤怠表|きんたいひょう', 'my expense report|経費精算書|けいひ せいさんしょ',
      'my leave request|休暇申請|きゅうか しんせい', 'my travel request|出張申請|しゅっちょう しんせい',
      'my onboarding form|入社手続きの書類|にゅうしゃ てつづき の しょるい',
      'my weekly report|週報|しゅうほう', 'my self-assessment|自己評価シート|じこ ひょうか しーと',
      'the signed agreement|署名済みの契約書|しょめいずみ の けいやくしょ'
    ],
    patterns: [
      'Where do I submit {item}?|{item}はどこに提出しますか？|{item} は どこ に ていしゅつ します か？',
      'When should I submit {item}?|{item}はいつまでに提出すればいいですか？|{item} は いつ まで に ていしゅつ すれば いい です か？',
      'Is it okay to submit {item} by email?|{item}はメールで提出しても大丈夫ですか？|{item} は めーる で ていしゅつ して も だいじょうぶ です か？',
      'Could you let me know if anything is missing from {item}?|{item}に不備がありましたら、お知らせいただけますか？|{item} に ふび が ありましたら、 おしらせ いただけます か？'
    ]
  },
  {
    category: 'Shopping',
    items: [
      'a phone charger|スマホの充電器|すまほ の じゅうでんき', 'an umbrella|傘|かさ', 'batteries|電池|でんち',
      'dish soap|食器用洗剤|しょっきよう せんざい', 'a notebook|ノート|のーと',
      'a reusable bag|エコバッグ|えこばっぐ', 'a lunch box|弁当箱|べんとうばこ', 'work shoes|仕事用の靴|しごとよう の くつ'
    ],
    patterns: [
      'Do you sell {item}?|{item}はありますか？|{item} は あります か？',
      'I’m looking for {item}.|{item}を探しています。|{item} を さがして います。',
      'Which floor can I find {item} on?|{item}は何階にありますか？|{item} は なんがい に あります か？',
      'If you’re out of {item}, do you know when you’ll have it back in stock?|{item}が品切れでしたら、次の入荷予定を教えていただけますか？|{item} が しなぎれ でしたら、 つぎ の にゅうか よてい を おしえて いただけます か？'
    ]
  },
  {
    category: 'Shopping',
    items: [
      'cash|現金|げんきん', 'a credit card|クレジットカード|くれじっと かーど', 'a debit card|デビットカード|でびっと かーど',
      'Suica|Suica|すいか', 'PASMO|PASMO|ぱすも', 'an IC transit card|交通系ICカード|こうつうけい あいしー かーど',
      'QR payment|QRコード決済|きゅーあーる こーど けっさい', 'a gift voucher|商品券|しょうひんけん'
    ],
    patterns: [
      'Can I use {item} here?|{item}は使えますか？|{item} は つかえます か？',
      'I’ll pay with {item}.|{item}で払います。|{item} で はらいます。',
      'Could you tell me before I order whether I can pay with {item}?|注文する前に、{item}で支払えるか教えてもらえますか？|ちゅうもん する まえ に、 {item} で しはらえる か おしえて もらえます か？',
      'If I pay with {item}, can you issue a receipt made out to my company?|{item}で支払った場合、会社名宛ての領収書を発行していただけますか？|{item} で しはらった ばあい、 かいしゃめい あて の りょうしゅうしょ を はっこう して いただけます か？'
    ]
  },
  {
    category: 'Housing',
    items: [
      'this apartment|この部屋|この へや', 'this studio|このワンルーム|この わんるーむ',
      'this furnished apartment|この家具付きの部屋|この かぐつき の へや',
      'this apartment near the station|この駅近の部屋|この えきちか の へや',
      'this rental property|この賃貸物件|この ちんたい ぶっけん', 'the room on the second floor|二階の部屋|にかい の へや',
      'the corner unit|角部屋|かどべや', 'the apartment with a balcony|バルコニー付きの部屋|ばるこにーつき の へや'
    ],
    patterns: [
      'Is {item} still available?|{item}はまだ空いていますか？|{item} は まだ あいて います か？',
      'Can I view {item}?|{item}を見せてもらえますか？|{item} を みせて もらえます か？',
      'What’s the earliest I could move into {item}?|{item}には早くていつ入居できますか？|{item} に は はやくて いつ にゅうきょ できます か？',
      'Could you send me a breakdown of the upfront costs for {item}?|{item}の初期費用の内訳を送っていただけますか？|{item} の しょき ひよう の うちわけ を おくって いただけます か？'
    ]
  },
  {
    category: 'Housing',
    items: [
      'the rent|家賃|やちん', 'the deposit|敷金|しききん', 'the key money|礼金|れいきん',
      'the management fee|管理費|かんりひ', 'the renewal fee|更新料|こうしんりょう',
      'the agency fee|仲介手数料|ちゅうかい てすうりょう', 'the key replacement fee|鍵交換費用|かぎ こうかん ひよう',
      'the cleaning fee|クリーニング費用|くりーにんぐ ひよう'
    ],
    patterns: [
      'How much is {item}?|{item}はいくらですか？|{item} は いくら です か？',
      'When do I pay {item}?|{item}はいつ払いますか？|{item} は いつ はらいます か？',
      'Is {item} included in this total?|この合計に{item}は含まれていますか？|この ごうけい に {item} は ふくまれて います か？',
      'Could you show me where {item} is explained in the agreement?|契約書のどこに{item}の説明があるか、教えていただけますか？|けいやくしょ の どこ に {item} の せつめい が ある か、 おしえて いただけます か？'
    ]
  },
  {
    category: 'City hall',
    items: [
      'changing my address|住所変更|じゅうしょ へんこう', 'registering my move into the city|転入届|てんにゅうとどけ',
      'getting a copy of my residence record|住民票の写しの交付|じゅうみんひょう の うつし の こうふ',
      'applying for a My Number card|マイナンバーカードの申請|まいなんばー かーど の しんせい',
      'health insurance registration|健康保険の加入手続き|けんこう ほけん の かにゅう てつづき',
      'pension paperwork|年金の手続き|ねんきん の てつづき', 'getting a tax certificate|課税証明書の交付|かぜい しょうめいしょ の こうふ',
      'getting a payment certificate|納税証明書の交付|のうぜい しょうめいしょ の こうふ'
    ],
    patterns: [
      'Which counter handles {item}?|{item}はどの窓口ですか？|{item} は どの まどぐち です か？',
      'I’d like to ask about {item}.|{item}について聞きたいです。|{item} に ついて ききたい です。',
      'Do I need to make an appointment for {item}?|{item}には予約が必要ですか？|{item} に は よやく が ひつよう です か？',
      'Could you tell me what documents I need to bring for {item}?|{item}に必要な持ち物と書類を教えていただけますか？|{item} に ひつよう な もちもの と しょるい を おしえて いただけます か？'
    ]
  },
  {
    category: 'City hall',
    items: [
      'this form|この用紙|この ようし', 'this application form|この申請書|この しんせいしょ',
      'this notice|この通知|この つうち', 'this letter|この手紙|この てがみ',
      'this confirmation form|この確認書|この かくにんしょ', 'this declaration|この申告書|この しんこくしょ',
      'this guide|この案内|この あんない', 'this questionnaire|このアンケート|この あんけーと'
    ],
    patterns: [
      'What is {item} for?|{item}は何のためのものですか？|{item} は なん の ため の もの です か？',
      'Is there an English version of {item}?|{item}の英語版はありますか？|{item} の えいごばん は あります か？',
      'Could you point out the important parts of {item}?|{item}で大事なところを教えてもらえますか？|{item} で だいじ な ところ を おしえて もらえます か？',
      'Could you explain in simple Japanese what I need to do about {item}?|{item}について何をすればよいか、やさしい日本語で説明していただけますか？|{item} に ついて なに を すれば よい か、 やさしい にほんご で せつめい して いただけます か？'
    ]
  },
  {
    category: 'Health',
    items: [
      'a headache|頭痛|ずつう', 'a sore throat|喉の痛み|のど の いたみ', 'a cough|咳|せき',
      'a fever|熱|ねつ', 'a stomachache|腹痛|ふくつう', 'back pain|腰痛|ようつう',
      'a runny nose|鼻水|はなみず', 'dizziness|めまい|めまい'
    ],
    patterns: [
      'I have {item}.|{item}があります。|{item} が あります。',
      'I’ve had {item} since yesterday.|昨日から{item}があります。|きのう から {item} が あります。',
      'I’d like to see a doctor about {item}.|{item}があるので、診察を受けたいです。|{item} が ある ので、 しんさつ を うけたい です。',
      'When I make the appointment, should I mention that I have {item}?|予約の際に、{item}があることを伝えたほうがよいですか？|よやく の さい に、 {item} が ある こと を つたえた ほう が よい です か？'
    ]
  },
  {
    category: 'Health',
    items: [
      'this prescription|この処方薬|この しょほうやく', 'this cold medicine|この風邪薬|この かぜぐすり',
      'this allergy medicine|このアレルギー薬|この あれるぎーやく', 'this painkiller|この痛み止め|この いたみどめ',
      'these eye drops|この目薬|この めぐすり', 'this ointment|この塗り薬|この ぬりぐすり',
      'this medicine for my stomach|この胃薬|この いぐすり', 'this nasal spray|この点鼻薬|この てんびやく'
    ],
    patterns: [
      'How do I use {item}?|{item}はどう使いますか？|{item} は どう つかいます か？',
      'When should I use {item}?|{item}はいつ使えばいいですか？|{item} は いつ つかえば いい です か？',
      'How many times a day should I use {item}?|{item}は一日に何回使えばいいですか？|{item} は いちにち に なんかい つかえば いい です か？',
      'Could you write down how to use {item} so I can check the instructions later?|あとで確認できるように、{item}の使い方を書いていただけますか？|あと で かくにん できる よう に、 {item} の つかいかた を かいて いただけます か？'
    ]
  },
  {
    category: 'Daily services',
    items: [
      'a bank account|銀行口座|ぎんこう こうざ', 'a mobile plan|携帯電話の契約|けいたい でんわ の けいやく',
      'an internet plan|インターネットの契約|いんたーねっと の けいやく',
      'electricity service|電気の契約|でんき の けいやく', 'gas service|ガスの契約|がす の けいやく',
      'water service|水道の利用開始|すいどう の りよう かいし',
      'bicycle parking|駐輪場の利用|ちゅうりんじょう の りよう', 'a commuter pass|通勤定期券|つうきん ていきけん'
    ],
    patterns: [
      'I’d like to apply for {item}.|{item}の申し込みをしたいです。|{item} の もうしこみ を したい です。',
      'Can I apply for {item} online?|{item}はオンラインで申し込めますか？|{item} は おんらいん で もうしこめます か？',
      'Do I need to show ID when I apply for {item}?|{item}の申し込みには、本人確認書類が必要ですか？|{item} の もうしこみ に は、 ほんにん かくにん しょるい が ひつよう です か？',
      'Before I apply for {item}, could you explain what documents I need and how long it takes?|{item}を申し込む前に、必要書類と手続きにかかる日数を教えていただけますか？|{item} を もうしこむ まえ に、 ひつよう しょるい と てつづき に かかる にっすう を おしえて いただけます か？'
    ]
  },
  {
    category: 'Daily services',
    items: [
      'burnable rubbish|燃えるごみ|もえる ごみ', 'non-burnable rubbish|燃えないごみ|もえない ごみ',
      'plastic bottles|ペットボトル|ぺっと ぼとる', 'glass bottles|びん|びん', 'cans|缶|かん',
      'cardboard|段ボール|だんぼーる', 'old newspapers|古新聞|ふるしんぶん', 'oversized rubbish|粗大ごみ|そだい ごみ'
    ],
    patterns: [
      'When is {item} collected?|{item}の回収はいつですか？|{item} の かいしゅう は いつ です か？',
      'Where should I put {item} out?|{item}はどこに出せばいいですか？|{item} は どこ に だせば いい です か？',
      'Do I need to use a special bag for {item}?|{item}を出すときは、指定の袋が必要ですか？|{item} を だす とき は、 してい の ふくろ が ひつよう です か？',
      'Could you show me where to find the rules for putting out {item} in this area?|この地域での{item}の出し方は、どこで確認できるか教えていただけますか？|この ちいき で の {item} の だしかた は、 どこ で かくにん できる か おしえて いただけます か？'
    ]
  }
];

const individualPhrases = [
  ['Directions', 'Beginner', 'Where is the restroom?|トイレはどこですか？|といれ は どこ です か？'],
  ['Directions', 'Beginner', 'I’m lost.|道に迷いました。|みち に まよいました。'],
  ['Directions', 'Easy', 'Could you show me on the map?|地図で教えてもらえますか？|ちず で おしえて もらえます か？'],
  ['Directions', 'Easy', 'Is it within walking distance?|歩いて行けますか？|あるいて いけます か？'],
  ['Basics', 'Beginner', 'Could you say that again?|もう一度お願いします。|もう いちど おねがい します。'],
  ['Basics', 'Easy', 'Could you use simpler Japanese?|もっとやさしい日本語で話してもらえますか？|もっと やさしい にほんご で はなして もらえます か？'],
  ['Meeting people', 'Beginner', 'Nice to meet you.|初めまして。|はじめまして。'],
  ['Meeting people', 'Beginner', 'I look forward to working with you.|よろしくお願いします。|よろしく おねがい します。'],
  ['Meeting people', 'Beginner', 'I’m from India.|インド出身です。|いんど しゅっしん です。'],
  ['Meeting people', 'Easy', 'I moved to Japan for work.|仕事で日本に来ました。|しごと で にほん に きました。'],
  ['Meeting people', 'Easy', 'I’m still learning Japanese.|まだ日本語を勉強中です。|まだ にほんご を べんきょうちゅう です。'],
  ['Meeting people', 'Medium', 'May I call you by your first name?|下の名前でお呼びしてもいいですか？|した の なまえ で および して も いい です か？'],
  ['Office', 'Beginner', 'Thanks for your work.|お疲れさまです。|おつかれさま です。'],
  ['Office', 'Beginner', 'Good work today.|お疲れさまでした。|おつかれさま でした。'],
  ['Office', 'Beginner', 'Excuse me for leaving first.|お先に失礼します。|おさき に しつれい します。'],
  ['Office', 'Easy', 'I’m going out for lunch.|お昼を食べに行ってきます。|おひる を たべ に いって きます。'],
  ['Office', 'Easy', 'Could you help me for a minute?|少し手伝ってもらえますか？|すこし てつだって もらえます か？'],
  ['Office', 'Easy', 'I can’t access the shared folder.|共有フォルダーにアクセスできません。|きょうゆう ふぉるだー に あくせす できません。'],
  ['Office', 'Easy', 'Where can I find the Wi-Fi password?|Wi-Fiのパスワードはどこで確認できますか？|わいふぁい の ぱすわーど は どこ で かくにん できます か？'],
  ['Office', 'Easy', 'Which floor is our office on?|私たちのオフィスは何階にありますか？|わたしたち の おふぃす は なんがい に あります か？'],
  ['Office', 'Easy', 'Is anyone using this desk?|この席は誰か使っていますか？|この せき は だれか つかって います か？'],
  ['Office', 'Medium', 'I’ll check and get back to you.|確認してからご連絡します。|かくにん して から ごれんらく します。'],
  ['Office', 'Medium', 'Could you clarify which task should come first?|どの作業を優先すればよいか教えてもらえますか？|どの さぎょう を ゆうせん すれば よい か おしえて もらえます か？'],
  ['Office', 'Fluent', 'Thank you for getting back to me so quickly.|早速ご対応いただき、ありがとうございます。|さっそく ごたいおう いただき、 ありがとうございます。'],
  ['Office', 'Fluent', 'Sorry to bother you. Could you take a look when you have time?|お忙しいところ恐れ入りますが、お手すきの際にご確認いただけますか？|おいそがしい ところ おそれいります が、 おてすき の さい に ごかくにん いただけます か？'],
  ['Office', 'Fluent', 'I’ll share the details as soon as I know more.|詳細が分かり次第、共有いたします。|しょうさい が わかりしだい、 きょうゆう いたします。'],
  ['Meetings', 'Beginner', 'Can you hear me?|聞こえますか？|きこえます か？'],
  ['Meetings', 'Easy', 'Can you see my screen?|私の画面は見えますか？|わたし の がめん は みえます か？'],
  ['Meetings', 'Easy', 'Could you share the meeting link?|会議のリンクを共有してもらえますか？|かいぎ の りんく を きょうゆう して もらえます か？'],
  ['Meetings', 'Medium', 'I’m running about ten minutes late.|十分ほど遅れそうです。|じゅっぷん ほど おくれそう です。'],
  ['Meetings', 'Medium', 'Can we reschedule for tomorrow afternoon?|明日の午後に変更してもいいですか？|あした の ごご に へんこう して も いい です か？'],
  ['Meetings', 'Medium', 'Would you mind repeating the last point?|最後の点をもう一度説明してもらえますか？|さいご の てん を もう いちど せつめい して もらえます か？'],
  ['Meetings', 'Fluent', 'May I add one thing before we move on?|次に進む前に、一点補足してもよろしいでしょうか？|つぎ に すすむ まえ に、 いってん ほそく して も よろしい でしょう か？'],
  ['Meetings', 'Fluent', 'Let me summarize what we agreed on today.|本日合意した内容を整理させてください。|ほんじつ ごうい した ないよう を せいり させて ください。'],
  ['Work admin', 'Easy', 'Where do I pick up my employee badge?|社員証はどこで受け取れますか？|しゃいんしょう は どこ で うけとれます か？'],
  ['Work admin', 'Beginner', 'What time does work start?|仕事は何時からですか？|しごと は なんじ から です か？'],
  ['Work admin', 'Easy', 'How do I clock in and out?|出勤と退勤はどう記録しますか？|しゅっきん と たいきん は どう きろく します か？'],
  ['Work admin', 'Easy', 'I’m not feeling well, so I’d like to take the day off.|体調が悪いので、今日はお休みをいただきたいです。|たいちょう が わるい ので、 きょう は おやすみ を いただきたい です。'],
  ['Work admin', 'Medium', 'How do I claim my commuting expenses?|通勤費はどう申請すればいいですか？|つうきんひ は どう しんせい すれば いい です か？'],
  ['Work admin', 'Fluent', 'Could you tell me what I need to do before my first day?|入社日までに済ませておく手続きがあれば、教えていただけますか？|にゅうしゃび まで に すませて おく てつづき が あれば、 おしえて いただけます か？'],
  ['Ordering food', 'Beginner', 'A table for one, please.|一人です。|ひとり です。'],
  ['Ordering food', 'Beginner', 'A table for two, please.|二人です。|ふたり です。'],
  ['Ordering food', 'Beginner', 'I have a reservation.|予約しています。|よやく して います。'],
  ['Ordering food', 'Easy', 'What do you recommend?|おすすめは何ですか？|おすすめ は なん です か？'],
  ['Ordering food', 'Easy', 'Can I get the receipt, please?|領収書をお願いします。|りょうしゅうしょ を おねがい します。'],
  ['Ordering food', 'Easy', 'Can I get this to go?|これは持ち帰りにできますか？|これ は もちかえり に できます か？'],
  ['Ordering food', 'Medium', 'Could we pay separately?|別々にお会計できますか？|べつべつ に おかいけい できます か？'],
  ['Ordering food', 'Fluent', 'I have a food allergy. Could you check the ingredients with the kitchen?|食物アレルギーがあるので、厨房に原材料を確認していただけますか？|しょくもつ あれるぎー が ある ので、 ちゅうぼう に げんざいりょう を かくにん して いただけます か？'],
  ['Transit', 'Beginner', 'I got on the wrong train.|電車を間違えました。|でんしゃ を まちがえました。'],
  ['Transit', 'Easy', 'Where can I top up my transit card?|交通系ICカードはどこでチャージできますか？|こうつうけい あいしー かーど は どこ で ちゃーじ できます か？'],
  ['Transit', 'Medium', 'I left my bag on the train.|電車の中にかばんを忘れました。|でんしゃ の なか に かばん を わすれました。'],
  ['Daily services', 'Easy', 'I’d like to pick up a package.|荷物を受け取りたいです。|にもつ を うけとりたい です。'],
  ['Daily services', 'Medium', 'Could you deliver it again this evening?|今晩、再配達をお願いできますか？|こんばん、 さいはいたつ を おねがい できます か？']
];

export function buildPhraseLibrary(romanize) {
  const fill = (pattern, item) => pattern.replaceAll('{item}', item);
  const sentenceCase = (text) => text.charAt(0).toUpperCase() + text.slice(1);
  const readings = (spaced) => spaced
    .split(/\s+/)
    .map((word) => ({は: 'wa', へ: 'e', を: 'o'})[word] ?? romanize(word))
    .join(' ')
    .replace(/\s+([,.!?])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  const makePhrase = (category, level, en, ja, spacedKana) => ({
    category, level, en: sentenceCase(en), ja,
    hiragana: spacedKana.replace(/\s+/g, ''),
    romaji: readings(spacedKana)
  });
  const standalone = individualPhrases.map(([category, level, phrase]) => makePhrase(category, level, ...phrase.split('|')));
  const variations = families.flatMap(({category, items, patterns}) => items.flatMap((item) => {
    const [english, japanese, kana] = item.split('|');
    return patterns.map((pattern, index) => {
      const [enPattern, jaPattern, kanaPattern] = pattern.split('|');
      return makePhrase(category, levels[index], fill(enPattern, english), fill(jaPattern, japanese), fill(kanaPattern, kana));
    });
  }));
  return [...standalone, ...variations];
}
