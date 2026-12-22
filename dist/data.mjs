import {buildPhraseLibrary} from './phrase-library.mjs';

const starterPhrases = [
  ['Basics','Hello','こんにちは','こんにちは','konnichiwa'],
  ['Basics','Good morning','おはようございます','おはようございます','ohayou gozaimasu'],
  ['Basics','Good evening','こんばんは','こんばんは','konbanwa'],
  ['Basics','Thank you very much','ありがとうございます','ありがとうございます','arigatou gozaimasu','ありがとう'],
  ['Basics','Excuse me','すみません','すみません','sumimasen'],
  ['Basics','Please speak slowly','ゆっくり話してください','ゆっくりはなしてください','yukkuri hanashite kudasai'],
  ['Basics','Do you speak English?','英語を話せますか？','えいごをはなせますか？','eigo o hanasemasu ka?'],
  ['Basics','I don’t understand','分かりません','わかりません','wakarimasen'],
  ['Basics','Could you write it down?','書いてもらえますか？','かいてもらえますか？','kaite moraemasu ka?'],
  ['Transit','Where is the train station?','駅はどこですか？','えきはどこですか？','eki wa doko desu ka?'],
  ['Transit','Where is the exit?','出口はどこですか？','でぐちはどこですか？','deguchi wa doko desu ka?'],
  ['Transit','Which platform is it?','何番ホームですか？','なんばんほーむですか？','nanban hoomu desu ka?'],
  ['Transit','Where do I change trains?','どこで乗り換えますか？','どこでのりかえますか？','doko de norikaemasu ka?'],
  ['Transit','Does this train stop at Shinjuku?','この電車は新宿に止まりますか？','このでんしゃはしんじゅくにとまりますか？','kono densha wa Shinjuku ni tomarimasu ka?'],
  ['Signs','Exit','出口','でぐち','deguchi'],
  ['Signs','Entrance','入口','いりぐち','iriguchi'],
  ['Signs','Emergency exit','非常口','ひじょうぐち','hijouguchi'],
  ['Signs','No smoking','禁煙','きんえん','kin’en'],
  ['Signs','No entry','立入禁止','たちいりきんし','tachiiri kinshi'],
  ['Signs','Closed today','本日休業','ほんじつきゅうぎょう','honjitsu kyuugyou'],
  ['Food','Can I see the menu?','メニューを見せてもらえますか？','めにゅーをみせてもらえますか？','menyuu o misete moraemasu ka?'],
  ['Food','I’ll have this, please','これをお願いします','これをおねがいします','kore o onegai shimasu'],
  ['Food','Does this contain peanuts?','これにピーナッツは入っていますか？','これにぴーなっつははいっていますか？','kore ni piinattsu wa haitte imasu ka?'],
  ['Food','I have a peanut allergy','ピーナッツアレルギーがあります','ぴーなっつあれるぎーがあります','piinattsu arerugii ga arimasu'],
  ['Food','The bill, please','お会計をお願いします','おかいけいをおねがいします','okaikei o onegai shimasu'],
  ['Shopping','How much is this?','これはいくらですか？','これはいくらですか？','kore wa ikura desu ka?','これ、いくら？'],
  ['Shopping','Can I pay by card?','カードで払えますか？','かーどではらえますか？','kaado de haraemasu ka?'],
  ['Shopping','I don’t need a bag','袋はいりません','ふくろはいりません','fukuro wa irimasen'],
  ['Housing','I’m looking for an apartment','アパートを探しています','あぱーとをさがしています','apaato o sagashite imasu'],
  ['Housing','How much is the monthly rent?','家賃はいくらですか？','やちんはいくらですか？','yachin wa ikura desu ka?'],
  ['Housing','Is there a deposit?','敷金はありますか？','しききんはありますか？','shikikin wa arimasu ka?'],
  ['Housing','When can I start using the electricity?','電気はいつから使えますか？','でんきはいつからつかえますか？','denki wa itsu kara tsukaemasu ka?'],
  ['Housing','When do I put out burnable rubbish?','燃えるごみはいつ出せばいいですか？','もえるごみはいつだせばいいですか？','moeru gomi wa itsu daseba ii desu ka?'],
  ['City hall','I’d like to register my address','住所の登録をしたいです','じゅうしょのとうろくをしたいです','juusho no touroku o shitai desu'],
  ['City hall','Which documents do I need?','どの書類が必要ですか？','どのしょるいがひつようですか？','dono shorui ga hitsuyou desu ka?'],
  ['City hall','Where do I sign?','どこに署名すればいいですか？','どこにしょめいすればいいですか？','doko ni shomei sureba ii desu ka?'],
  ['Health','Where is the pharmacy?','薬局はどこですか？','やっきょくはどこですか？','yakkyoku wa doko desu ka?'],
  ['Health','I’d like to see a doctor','診察を受けたいです','しんさつをうけたいです','shinsatsu o uketai desu'],
  ['Health','Please call an ambulance','救急車を呼んでください','きゅうきゅうしゃをよんでください','kyuukyuusha o yonde kudasai'],
  ['Health','Please call the police','警察を呼んでください','けいさつをよんでください','keisatsu o yonde kudasai']
].map(([category, en, ja, hiragana, romaji, casual]) => ({
  category: category === 'Food' ? 'Ordering food' : category,
  level: 'Beginner',
  en, ja, hiragana, romaji, casual
}));

const kanaRows = [
  ['あいうえお','a i u e o','朝・あさ・asa・morning'],
  ['かきくけこ','ka ki ku ke ko','傘・かさ・kasa・umbrella'],
  ['さしすせそ','sa shi su se so','寿司・すし・sushi・sushi'],
  ['たちつてと','ta chi tsu te to','月・つき・tsuki・moon'],
  ['なにぬねの','na ni nu ne no','猫・ねこ・neko・cat'],
  ['はひふへほ','ha hi fu he ho','花・はな・hana・flower'],
  ['まみむめも','ma mi mu me mo','水・みず・mizu・water'],
  ['やゆよ','ya yu yo','山・やま・yama・mountain'],
  ['らりるれろ','ra ri ru re ro','空・そら・sora・sky'],
  ['わをん','wa wo n','本・ほん・hon・book'],
  ['がぎぐげご','ga gi gu ge go','鍵・かぎ・kagi・key'],
  ['ざじずぜぞ','za ji zu ze zo','地図・ちず・chizu・map'],
  ['だぢづでど','da ji zu de do','電車・でんしゃ・densha・train'],
  ['ばびぶべぼ','ba bi bu be bo','番号・ばんごう・bangou・number'],
  ['ぱぴぷぺぽ','pa pi pu pe po','パン・ぱん・pan・bread']
];
const combinations = [
  ['きゃ','kya'],['きゅ','kyu'],['きょ','kyo'],['しゃ','sha'],['しゅ','shu'],['しょ','sho'],
  ['ちゃ','cha'],['ちゅ','chu'],['ちょ','cho'],['にゃ','nya'],['にゅ','nyu'],['にょ','nyo'],
  ['ひゃ','hya'],['ひゅ','hyu'],['ひょ','hyo'],['みゃ','mya'],['みゅ','myu'],['みょ','myo'],
  ['りゃ','rya'],['りゅ','ryu'],['りょ','ryo'],['ぎゃ','gya'],['ぎゅ','gyu'],['ぎょ','gyo'],
  ['じゃ','ja'],['じゅ','ju'],['じょ','jo'],['びゃ','bya'],['びゅ','byu'],['びょ','byo'],
  ['ぴゃ','pya'],['ぴゅ','pyu'],['ぴょ','pyo']
];
export const toKatakana = (text) => text.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 96));
export const toHiragana = (text) => text.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
const kanaExamples = kanaRows.map(([, , example]) => example);
export const kana = [
  ...kanaRows.flatMap(([chars, sounds, example]) => [...chars].map((glyph, index) => {
    const examples = [example, ...kanaExamples];
    const match = examples.find((item) => item.split('・')[1].includes(glyph));
    return {glyph, romaji: sounds.split(' ')[index], example: match};
  })),
  ...combinations.map(([glyph, romaji]) => ({glyph, romaji}))
];

const sounds = new Map([
  ...kana.map(({glyph, romaji}) => [glyph, romaji]),
  ['ふぁ','fa'], ['ふぃ','fi'], ['ふぇ','fe'], ['ふぉ','fo'],
  ['てぃ','ti'], ['でぃ','di'], ['でゅ','dyu'], ['うぃ','wi'], ['うぇ','we'],
  ['しぇ','she'], ['じぇ','je'], ['ちぇ','che'], ['つぁ','tsa'], ['つぃ','tsi'],
  ['つぇ','tse'], ['つぉ','tso'], ['ゔ','vu']
]);
const punctuation = {'。':'.','、':',','？':'?','！':'!'};

export function romanize(text) {
  const chars = [...toHiragana(text)];
  let result = '';
  for (let i = 0; i < chars.length; i += 1) {
    const char = chars[i];
    const next = chars[i + 1] || '';
    const pair = sounds.get(char + next);
    if (pair) {
      result += pair;
      i += 1;
    } else if (char === 'っ') {
      const following = sounds.get(next + (chars[i + 2] || '')) || sounds.get(next) || '';
      result += following.startsWith('ch') ? 't' : following[0] || '';
    } else if (char === 'ー') {
      result += result.match(/[aeiou](?=[^aeiou\s]*$)/i)?.[0] || 'ー';
    } else if (char === 'ん' && /^[aeiouy]/.test(sounds.get(next) || '')) {
      result += 'n’';
    } else {
      result += sounds.get(char) ?? punctuation[char] ?? char;
    }
  }
  return result;
}

const knownEnglish = new Set();
const knownJapanese = new Set();
const dedupeKey = (text) => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
export const phrases = [...starterPhrases, ...buildPhraseLibrary(romanize)].filter((phrase) => {
  const english = dedupeKey(phrase.en);
  const japanese = dedupeKey(phrase.ja);
  if (knownEnglish.has(english) || knownJapanese.has(japanese)) return false;
  knownEnglish.add(english);
  knownJapanese.add(japanese);
  return true;
});

export const kanji = [
  ['駅','station','えき (eki)','駅・えき・eki・station'],
  ['口','mouth, opening','くち (kuchi), こう (kou), く (ku)','出口・でぐち・deguchi・exit'],
  ['入','enter','い (i), はい (hai), にゅう (nyuu)','入口・いりぐち・iriguchi・entrance'],
  ['出','exit, go out','で (de), だ (da), しゅつ (shutsu)','出口・でぐち・deguchi・exit'],
  ['電','electricity','でん (den)','電車・でんしゃ・densha・train'],
  ['車','vehicle','くるま (kuruma), しゃ (sha)','電車・でんしゃ・densha・train'],
  ['円','yen, circle','えん (en)','百円・ひゃくえん・hyakuen・100 yen'],
  ['水','water','みず (mizu), すい (sui)','水道・すいどう・suidou・water supply'],
  ['火','fire','ひ (hi), か (ka)','火曜日・かようび・kayoubi・Tuesday'],
  ['食','eat, food','た (ta), しょく (shoku)','食べる・たべる・taberu・to eat'],
  ['飲','drink','の (no), いん (in)','飲み物・のみもの・nomimono・drink'],
  ['薬','medicine','くすり (kusuri), やく (yaku)','薬局・やっきょく・yakkyoku・pharmacy'],
  ['休','rest, closed','やす (yasu), きゅう (kyuu)','定休日・ていきゅうび・teikyuubi・regular closing day'],
  ['日','day, sun','ひ (hi), にち (nichi), じつ (jitsu)','休日・きゅうじつ・kyuujitsu・day off'],
  ['月','month, moon','つき (tsuki), げつ (getsu), がつ (gatsu)','月曜日・げつようび・getsuyoubi・Monday'],
  ['住','live, reside','す (su), じゅう (juu)','住所・じゅうしょ・juusho・address'],
  ['所','place','ところ (tokoro), しょ (sho)','住所・じゅうしょ・juusho・address'],
  ['禁','prohibit','きん (kin)','禁煙・きんえん・kin’en・no smoking'],
  ['止','stop','と (to), し (shi)','禁止・きんし・kinshi・prohibited'],
  ['料','fee, material','りょう (ryou)','無料・むりょう・muryou・free of charge'],
  ['無','none, without','な (na), む (mu), ぶ (bu)','無料・むりょう・muryou・free of charge']
].map(([glyph, meaning, romaji, example]) => ({glyph, meaning, romaji, example}));
