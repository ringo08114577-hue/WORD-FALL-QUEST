/**
 * Playable fighting styles for the single main adventurer.
 * Character artwork is represented by temporary icons until final art is ready.
 */
export const DEFAULT_CHARACTER_ID = "gou-swordsman";
export const CHARACTERS = Object.freeze([
  Object.freeze({ id:"gou-swordsman", name:"轟剣士", title:"蓄積・一撃必殺", icon:"gou-swordsman", accent:"#d78356",
    description:"轟気を何重にも蓄え、最後にすべてを解放して最大火力を叩き込む。",
    strength:"全キャラクター最高の瞬間火力。ボスのギミックを力で破壊する。",
    challenge:"準備中は道中の攻略が難しく、轟気を使うタイミングの判断が重要。" }),
  Object.freeze({ id:"regen-knight", name:"再生騎士", title:"回復・持久戦", icon:"regen-knight", accent:"#6bb89a",
    description:"ドレイン攻撃でHPを回復し、あふれた生命力をオーバーHPに変えて戦う。長期戦で格上にも粘り強く勝てる。",
    strength:"高い耐久力と、蓄えたオーバーHPを活かした安定火力。",
    challenge:"高火力を出すにはオーバーHPの蓄積が必要。敵を倒すとオーバーHPは消える。" }),
  Object.freeze({ id:"shadow-blade", name:"影刃", title:"会心・高速連撃", icon:"shadow-blade", accent:"#a88ae0",
    description:"短い英単語を素早く連続入力し、会心の一撃を重ねる。",
    strength:"高い会心率と連撃性能。会心で与えたダメージの5%を吸収して回復する。",
    challenge:"会心が安定しないと火力が伸びにくく、入力のテンポが重要。",
    specialAbility:Object.freeze({
      id:"shadow-critical-heal", name:"会心吸命", healRatio:0.05,
      description:"会心・会心の重撃で与えたダメージの5%をHPとして吸収する。常時発動。",
    }) }),
  Object.freeze({ id:"elemental-mage", name:"元素術師", title:"属性・魔法連鎖", icon:"elemental-mage", accent:"#75a9dc",
    description:"炎・雷・水・風・土の属性スキルを使い分け、直前の属性と異なる属性を続けると自動で属性合成を発動する。",
    strength:"5属性の異なる組み合わせ10種類に専用効果がある。合成で追加ダメージ・燃焼・防御低下・会心強化などを発生させる。",
    challenge:"合成後は待機属性が消える。同じ属性を続けると待機属性が更新されるため、次に使う属性の順番が重要。MPや元素エネルギーの管理は不要。" }),
]);
const CHARACTER_BY_ID=Object.freeze(Object.fromEntries(CHARACTERS.map((entry)=>[entry.id,entry])));
export function isValidCharacterId(value){return typeof value==="string"&&Object.hasOwn(CHARACTER_BY_ID,value);}
export function normalizeCharacterId(value){return isValidCharacterId(value)?value:DEFAULT_CHARACTER_ID;}
export function getCharacterDefinition(value){return CHARACTER_BY_ID[normalizeCharacterId(value)];}
export function getCharacterSpecialAbility(value){
  return getCharacterDefinition(value).specialAbility ?? null;
}
