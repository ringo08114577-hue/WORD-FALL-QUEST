import { TARGET_01_LEARNING_DETAILS } from "./word-learning-details-target-01.js";
import { TARGET_02_LEARNING_DETAILS } from "./word-learning-details-target-02.js";
import { TARGET_03_LEARNING_DETAILS } from "./word-learning-details-target-03.js";
import { TARGET_04_LEARNING_DETAILS } from "./word-learning-details-target-04.js";
import { TARGET_05_LEARNING_DETAILS } from "./word-learning-details-target-05.js";
import { TARGET_06_LEARNING_DETAILS } from "./word-learning-details-target-06.js";
import { TARGET_07_LEARNING_DETAILS } from "./word-learning-details-target-07.js";
import { TARGET_08_LEARNING_DETAILS } from "./word-learning-details-target-08.js";
import { TARGET_09_LEARNING_DETAILS } from "./word-learning-details-target-09.js";
import { TARGET_10_LEARNING_DETAILS } from "./word-learning-details-target-10.js";
import { TARGET_11_LEARNING_DETAILS } from "./word-learning-details-target-11.js";
import { TARGET_12_LEARNING_DETAILS } from "./word-learning-details-target-12.js";

/**
 * Curated learning support for selected Target 1400 vocabulary.
 * Each entry adds a part of speech, a usage note, IPA, an original example,
 * a Japanese translation, and related words without changing vocabulary IDs.
 */
const detail = (
  partOfSpeech,
  partOfSpeechLabel,
  meaningNote,
  pronunciation,
  exampleSentence,
  sentenceTranslation,
  relatedWords,
) => Object.freeze({
  partOfSpeech,
  partOfSpeechLabel,
  meaningNote,
  pronunciation,
  exampleSentence,
  sentenceTranslation,
  relatedWords: Object.freeze(relatedWords),
});

const CORE_WORD_LEARNING_DETAILS = Object.freeze({
  pay: detail("verb", "動詞", "お金を支払うこと。", "/peɪ/", "I pay for lunch with cash.", "私は昼食代を現金で支払います。", ["spend", "cost"]),
  grow: detail("verb", "動詞", "植物や人、物事が成長したり大きくなったりすること。", "/ɡroʊ/", "Plants grow faster in warm weather.", "植物は暖かい天気のとき、より速く育ちます。", ["increase", "develop"]),
  fill: detail("verb", "動詞", "空いている場所や容器をいっぱいにすること。", "/fɪl/", "Please fill the glass with water.", "そのグラスに水を入れてください。", ["contain", "complete"]),
  expect: detail("verb", "動詞", "これから何かが起こる、または届くと予想すること。", "/ɪkˈspekt/", "We expect the bus at noon.", "私たちは正午にバスが来ると予想しています。", ["believe", "predict"]),
  decide: detail("verb", "動詞", "いくつかの選択肢から一つを選んで決めること。", "/dɪˈsaɪd/", "We decide after the meeting.", "私たちは会議の後で決めます。", ["choose", "determine"]),
  follow: detail("verb", "動詞", "人や指示、道筋の後についていくこと。", "/ˈfɑːloʊ/", "Please follow the signs to the station.", "駅まで案内標識に従って進んでください。", ["lead", "obey"]),
  believe: detail("verb", "動詞", "人の話や考えを本当だと思うこと。", "/bɪˈliːv/", "I believe your explanation.", "私はあなたの説明を信じています。", ["trust", "think"]),
  suggest: detail("verb", "動詞", "考えや方法を提案すること。", "/səˈdʒest/", "I suggest a short break.", "私は短い休憩を提案します。", ["recommend", "propose"]),
  support: detail("verb", "動詞", "人や考えを支えたり、支持したりすること。名詞では「支援・支持」を表す。", "/səˈpɔːrt/", "My friends support my plan.", "友達は私の計画を応援してくれます。", ["help", "assist"]),
  include: detail("verb", "動詞", "全体の一部として、何かを含めること。", "/ɪnˈkluːd/", "Please include breakfast in the plan.", "その料金には朝食が含まれています。", ["contain", "involve"]),
  contain: detail("verb", "動詞", "箱や範囲などの中に、何かが入っていること。INCLUDEより「中に入っている状態」に注目する。", "/kənˈteɪn/", "This box can contain old maps.", "この箱には古い地図が入っています。", ["include", "hold"]),
  technology: detail("noun", "名詞", "科学の知識を使った技術や、その技術を利用する仕組み。", "/tekˈnɑːlədʒi/", "Technology changes how we work.", "技術は私たちの働き方を変えます。", ["science", "device"]),
  experience: detail("noun", "名詞", "実際に見たり行ったりして得た経験や体験。", "/ɪkˈspɪriəns/", "Experience helps us learn.", "経験は私たちの学びに役立ちます。", ["practice", "knowledge"]),
  particular: detail("adjective", "形容詞", "たくさんある中の、特定の一つを表す。", "/pərˈtɪkjələr/", "I want a particular book.", "私はある特定の本が欲しいです。", ["specific", "special"]),
  environment: detail("noun", "名詞", "人や生き物を取り巻く自然や社会の環境。", "/ɪnˈvaɪrənmənt/", "We should protect the environment.", "私たちは環境を守るべきです。", ["nature", "surroundings"]),
  opportunity: detail("noun", "名詞", "何かをするのに良い機会やチャンス。", "/ˌɑːpərˈtuːnəti/", "This is an opportunity to practice.", "これは練習する良い機会です。", ["chance", "occasion"]),
  communicate: detail("verb", "動詞", "言葉や身ぶりなどで、情報や考えを伝え合うこと。", "/kəˈmjuːnɪkeɪt/", "People communicate in different ways.", "人々はさまざまな方法で意思を伝え合います。", ["express", "connect"]),

  mix: detail("verb", "動詞", "複数のものを一緒にして混ぜること。", "/mɪks/", "Mix the colors slowly.", "色をゆっくり混ぜてください。", ["combine", "blend"]),
  fix: detail("verb", "動詞", "壊れたものや問題を直すこと。", "/fɪks/", "I can fix this chair.", "私はこの椅子を直せます。", ["repair", "solve"]),
  rely: detail("verb", "動詞", "人や物を信頼して頼りにすること。", "/rɪˈlaɪ/", "You can rely on your friends.", "友達を頼りにしていいですよ。", ["depend", "trust"]),
  trust: detail("verb", "動詞", "相手を信じて、頼りにすること。", "/trʌst/", "I trust my team.", "私はチームを信頼しています。", ["believe", "rely"]),
  praise: detail("verb", "動詞", "人や行動の良い点を認めて褒めること。", "/preɪz/", "The coach will praise good teamwork.", "コーチは良いチームワークを褒めるでしょう。", ["compliment", "admire"]),
  ignore: detail("verb", "動詞", "見たり聞いたりしても、あえて注意を向けないこと。", "/ɪɡˈnɔːr/", "Do not ignore the instructions.", "指示を無視しないでください。", ["notice", "overlook"]),
  enormous: detail("adjective", "形容詞", "とても大きいこと。通常の大きさを大きく超える様子。", "/ɪˈnɔːrməs/", "An enormous tree stands near the river.", "川の近くに巨大な木が立っています。", ["huge", "vast"]),
  constant: detail("adjective", "形容詞", "変化せず、同じ状態が続いている様子。", "/ˈkɑːnstənt/", "The machine makes a constant sound.", "その機械は絶えず音を立てています。", ["steady", "continuous"]),
  distant: detail("adjective", "形容詞", "距離が離れていて、遠くにある様子。", "/ˈdɪstənt/", "We could see a distant mountain.", "私たちは遠くの山を見ることができました。", ["far", "remote"]),
  efficient: detail("adjective", "形容詞", "無駄が少なく、少ない時間や労力でうまく進む様子。", "/ɪˈfɪʃənt/", "This is an efficient way to study.", "これは効率の良い勉強方法です。", ["effective", "useful"]),
  appreciate: detail("verb", "動詞", "助けや価値を理解して、ありがたいと思うこと。", "/əˈpriːʃieɪt/", "I appreciate your help.", "あなたの助けに感謝しています。", ["thank", "value"]),
  artificial: detail("adjective", "形容詞", "自然にできたものではなく、人が作った様子。", "/ˌɑːrtɪˈfɪʃəl/", "The flowers are artificial.", "その花は人工のものです。", ["natural", "synthetic"]),
  distinguish: detail("verb", "動詞", "似ているもの同士の違いを見分けること。", "/dɪˈstɪŋɡwɪʃ/", "Can you distinguish these two words?", "この2つの単語の違いを見分けられますか。", ["recognize", "identify"]),
  consequence: detail("noun", "名詞", "行動や出来事の後に起こる結果。", "/ˈkɑːnsəkwens/", "Every choice has a consequence.", "どの選択にも結果があります。", ["result", "effect"]),
  concentrate: detail("verb", "動詞", "一つのことに意識や注意を集中させること。", "/ˈkɑːnsəntreɪt/", "I concentrate on one task at a time.", "私は一度に一つの課題に集中します。", ["focus", "attend"]),

  dig: detail("verb", "動詞", "土や砂などを掘ること。", "/dɪɡ/", "They dig a small hole for the tree.", "彼らは木を植えるために小さな穴を掘ります。", ["excavate", "bury"]),
  nod: detail("verb", "動詞", "頭を下げたり動かしたりして、返事や同意を示すこと。", "/nɑːd/", "I nod when I understand.", "私は理解したときにうなずきます。", ["agree", "gesture"]),
  yell: detail("verb", "動詞", "大きな声で話したり叫んだりすること。", "/jel/", "Please do not yell in the library.", "図書館では大声を出さないでください。", ["shout", "whisper"]),
  rescue: detail("verb", "動詞", "危険や困った状況にいる人や動物を助け出すこと。", "/ˈreskjuː/", "The team will rescue the lost dog.", "チームは迷子の犬を助け出すでしょう。", ["save", "help"]),
  defend: detail("verb", "動詞", "人や場所、考えなどを守ること。", "/dɪˈfend/", "Players defend their goal.", "選手たちは自分たちのゴールを守ります。", ["protect", "guard"]),
  punish: detail("verb", "動詞", "規則を破った行動などに対して罰を与えること。", "/ˈpʌnɪʃ/", "The teacher does not punish honest mistakes.", "先生は正直な間違いに罰を与えません。", ["penalize", "discipline"]),
  restore: detail("verb", "動詞", "元の良い状態に戻したり、修復したりすること。", "/rɪˈstɔːr/", "We restore the old building together.", "私たちは一緒にその古い建物を修復します。", ["repair", "recover"]),
  whisper: detail("verb", "動詞", "相手にだけ聞こえるような小さな声で話すこと。", "/ˈwɪspər/", "Please whisper in the reading room.", "読書室では小さな声で話してください。", ["murmur", "yell"]),
  tolerate: detail("verb", "動詞", "自分と違う考えや状態を受け入れて我慢すること。", "/ˈtɑːləreɪt/", "We should tolerate different opinions.", "私たちは異なる意見を受け入れるべきです。", ["accept", "endure"]),
  accomplish: detail("verb", "動詞", "努力して目標や仕事を成し遂げること。", "/əˈkɑːmplɪʃ/", "We can accomplish this task together.", "私たちはこの課題を一緒に成し遂げられます。", ["achieve", "complete"]),
  substitute: detail("verb", "動詞", "あるものを別のものの代わりに使うこと。", "/ˈsʌbstɪtuːt/", "You can substitute water for milk in this recipe.", "このレシピでは牛乳の代わりに水を使えます。", ["replace", "exchange"]),
  reputation: detail("noun", "名詞", "人や店などについて、周囲から持たれている評判。", "/ˌrepjəˈteɪʃən/", "The shop has a good reputation.", "その店は評判が良いです。", ["image", "status"]),
  institution: detail("noun", "名詞", "学校や銀行など、社会の中で決まった役割を持つ組織や施設。", "/ˌɪnstɪˈtuːʃən/", "The institution offers free classes.", "その機関は無料の講座を提供しています。", ["organization", "establishment"]),
  cooperation: detail("noun", "名詞", "共通の目的のために、力や考えを合わせること。", "/koʊˌɑːpəˈreɪʃən/", "Cooperation helps the whole team.", "協力はチーム全体の助けになります。", ["teamwork", "collaboration"]),
  fundamental: detail("adjective", "形容詞", "物事の土台となる、とても基本的で重要な様子。", "/ˌfʌndəˈmentəl/", "Trust is fundamental to friendship.", "信頼は友情にとって基本となる大切なものです。", ["basic", "essential"]),
});


// Merge curated vocabulary in a deterministic order; existing details take precedence.
export const WORD_LEARNING_DETAILS = Object.freeze({
  ...TARGET_01_LEARNING_DETAILS,
  ...TARGET_02_LEARNING_DETAILS,
  ...TARGET_03_LEARNING_DETAILS,
  ...TARGET_04_LEARNING_DETAILS,
  ...TARGET_05_LEARNING_DETAILS,
  ...TARGET_06_LEARNING_DETAILS,
  ...TARGET_07_LEARNING_DETAILS,
  ...TARGET_08_LEARNING_DETAILS,
  ...TARGET_09_LEARNING_DETAILS,
  ...TARGET_10_LEARNING_DETAILS,
  ...TARGET_11_LEARNING_DETAILS,
  ...TARGET_12_LEARNING_DETAILS,
  ...CORE_WORD_LEARNING_DETAILS,
});
