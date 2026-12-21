import type { Name, Shape } from '../types.ts'

const f = (n: number) => Math.round(n * 10) / 10

/**
 * A tapered limb: the outline around two circles (x1, y1, r1) and (x2, y2, r2), like an arm or a
 * finger. Used for both the drawing and the spot, so they always line up.
 */
export function limb(x1: number, y1: number, r1: number, x2: number, y2: number, r2: number): string {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  const th = Math.atan2(dy, dx)
  const ph = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / len)))
  const at = (cx: number, cy: number, r: number, a: number) => `${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}`
  const big2 = 2 * ph > Math.PI ? 1 : 0
  const big1 = 2 * Math.PI - 2 * ph > Math.PI ? 1 : 0
  return `M${at(x1, y1, r1, th + ph)}L${at(x2, y2, r2, th + ph)}A${f(r2)} ${f(r2)} 0 ${big2} 0 ${at(x2, y2, r2, th - ph)}L${at(x1, y1, r1, th - ph)}A${f(r1)} ${f(r1)} 0 ${big1} 0 ${at(x1, y1, r1, th + ph)}Z`
}

/** Mirror a path's x coordinates around `axis` (only for paths of M, L, C, Q, Z with absolute numbers). */
export function mirror(d: string, axis: number): string {
  return d.replace(/([MLCQ])([^MLCQZA]*)/g, (_, cmd: string, nums: string) => {
    const n = nums.trim().split(/[\s,]+/).filter(Boolean).map(Number)
    const out: number[] = []
    for (let i = 0; i < n.length; i += 2) out.push(f(2 * axis - n[i]), n[i + 1])
    return `${cmd}${out.join(' ')}`
  })
}

/** Mirror a limb: same circles on the other side of `axis`. */
export const limbPair = (axis: number, x1: number, y1: number, r1: number, x2: number, y2: number, r2: number) => [
  limb(x1, y1, r1, x2, y2, r2),
  limb(2 * axis - x1, y1, r1, 2 * axis - x2, y2, r2),
]

export const c = (x: number, y: number, r: number): Shape => ({ c: [x, y, r] })
export const e = (x: number, y: number, rx: number, ry: number, deg = 0): Shape => ({ e: [x, y, rx, ry, deg] })
export const d = (path: string): Shape => ({ d: path })
/** the same circle on both sides */
export const cc = (axis: number, x: number, y: number, r: number): Shape[] => [c(x, y, r), c(2 * axis - x, y, r)]
/** the same ellipse on both sides, turned the other way */
export const ee = (axis: number, x: number, y: number, rx: number, ry: number, deg = 0): Shape[] => [e(x, y, rx, ry, deg), e(2 * axis - x, y, rx, ry, -deg)]

/** Names: the first is the main one. "口:脑袋" tags 脑袋 as 口语; "脑袋|nǎo dai" gives its pinyin. */
export function n(...words: string[]): Name[] {
  const TAG: Record<string, string> = { 口: '口语', 书: '书面', 方: '方言', 医: '医学', 中: '中医', 旧: '旧称' }
  return words.map((w) => {
    let tag: string | undefined
    let rest = w
    const m = /^(.):(.*)$/.exec(w)
    if (m && TAG[m[1]]) {
      tag = TAG[m[1]]
      rest = m[2]
    }
    const [word, py] = rest.split('|')
    return { w: word, tag, py: py ?? PY[word] }
  })
}

/** where pinyin-pro gets it wrong (mostly neutral tones and 骨) */
const PY: Record<string, string> = {
  脑袋: 'nǎo dai',
  头发: 'tóu fa',
  脖子: 'bó zi',
  脖颈: 'bó gěng',
  脖颈子: 'bó gěng zi',
  后脖颈: 'hòu bó gěng',
  胳膊: 'gē bo',
  大胳膊: 'dà gē bo',
  小胳膊: 'xiǎo gē bo',
  胳膊肘: 'gē bo zhǒu',
  胳膊肘儿: 'gē bo zhǒur',
  胳肢窝: 'gā zhi wō',
  屁股: 'pì gu',
  肚子: 'dù zi',
  小肚子: 'xiǎo dù zi',
  鼻子: 'bí zi',
  嘴巴: 'zuǐ ba',
  下巴: 'xià ba',
  下巴颏儿: 'xià ba kēr',
  眉毛: 'méi mao',
  舌头: 'shé tou',
  指头: 'zhǐ tou',
  手指头: 'shǒu zhǐ tou',
  脚指头: 'jiǎo zhǐ tou',
  指甲: 'zhǐ jia',
  脚指甲: 'jiǎo zhǐ jia',
  喉咙: 'hóu long',
  嗓子: 'sǎng zi',
  膀胱: 'páng guāng',
  脊梁: 'jǐ liang',
  脊梁骨: 'jǐ liang gǔ',
  腰子: 'yāo zi',
  腮帮子: 'sāi bāng zi',
  琵琶骨: 'pí pa gǔ',
  骨头: 'gǔ tou',
  眼皮: 'yǎn pí',
  耳朵: 'ěr duo',
  耳朵垂儿: 'ěr duo chuír',
  耳垂: 'ěr chuí',
  胸脯: 'xiōng pú',
  腿肚子: 'tuǐ dù zi',
  小腿肚子: 'xiǎo tuǐ dù zi',
  脚后跟: 'jiǎo hòu gēn',
  脚脖子: 'jiǎo bó zi',
  手脖子: 'shǒu bó zi',
  后脑勺: 'hòu nǎo sháo',
  后脑勺儿: 'hòu nǎo sháor',
  脑门儿: 'nǎo ménr',
  脑门: 'nǎo mén',
  脸蛋儿: 'liǎn dànr',
  酒窝: 'jiǔ wō',
  眼珠子: 'yǎn zhū zi',
  眼珠: 'yǎn zhū',
  牙床: 'yá chuáng',
  小舌头: 'xiǎo shé tou',
  上颚: 'shàng è',
  上腭: 'shàng è',
  颅骨: 'lú gǔ',
  头骨: 'tóu gǔ',
  股骨: 'gǔ gǔ',
  肋骨: 'lèi gǔ',
  肋巴骨: 'lèi ba gǔ',
  胸骨: 'xiōng gǔ',
  锁骨: 'suǒ gǔ',
  肩胛骨: 'jiān jiǎ gǔ',
  肱骨: 'gōng gǔ',
  尺骨: 'chǐ gǔ',
  桡骨: 'ráo gǔ',
  髌骨: 'bìn gǔ',
  膝盖骨: 'xī gài gǔ',
  胫骨: 'jìng gǔ',
  腓骨: 'féi gǔ',
  尾骨: 'wěi gǔ',
  尾巴骨: 'wěi ba gǔ',
  下颌骨: 'xià hé gǔ',
  下巴骨: 'xià ba gǔ',
  指骨: 'zhǐ gǔ',
  髋骨: 'kuān gǔ',
  大腿骨: 'dà tuǐ gǔ',
  迎面骨: 'yíng miàn gǔ',
  心脏: 'xīn zàng',
  肝脏: 'gān zàng',
  脾脏: 'pí zàng',
  肾脏: 'shèn zàng',
  内脏: 'nèi zàng',
  横膈膜: 'héng gé mó',
  膈肌: 'gé jī',
  阑尾: 'lán wěi',
  盲肠: 'máng cháng',
  胆囊: 'dǎn náng',
  腋窝: 'yè wō',
  腘窝: 'guó wō',
  腿弯: 'tuǐ wān',
  颧骨: 'quán gǔ',
  眼睑: 'yǎn jiǎn',
  拇指: 'mǔ zhǐ',
  大拇指: 'dà mǔ zhǐ',
  小拇指: 'xiǎo mǔ zhǐ',
  二拇指: 'èr mǔ zhǐ',
  大脚趾: 'dà jiǎo zhǐ',
  小脚趾: 'xiǎo jiǎo zhǐ',
  脚踝: 'jiǎo huái',
  脚面: 'jiǎo miàn',
  脚丫子: 'jiǎo yā zi',
  巴掌: 'bā zhang',
  手掌: 'shǒu zhǎng',
  脚掌: 'jiǎo zhǎng',
  前脚掌: 'qián jiǎo zhǎng',
  虎口: 'hǔ kǒu',
  喉结: 'hóu jié',
  鬓角: 'bìn jiǎo',
  人中: 'rén zhōng',
  印堂: 'yìn táng',
  悬雍垂: 'xuán yōng chuí',
  扁桃体: 'biǎn táo tǐ',
  跟腱: 'gēn jiàn',
  足弓: 'zú gōng',
  脚弓: 'jiǎo gōng',
  脚心: 'jiǎo xīn',
  腰窝: 'yāo wō',
  胯: 'kuà',
  胯骨: 'kuà gǔ',
  髋部: 'kuān bù',
  臀部: 'tún bù',
  食道: 'shí dào',
  食管: 'shí guǎn',
  气管: 'qì guǎn',
  胰腺: 'yí xiàn',
  大肠: 'dà cháng',
  小肠: 'xiǎo cháng',
  结肠: 'jié cháng',
  肠子: 'cháng zi',
  脑子: 'nǎo zi',
  大脑: 'dà nǎo',
  肺: 'fèi',
  胃: 'wèi',
  肝: 'gān',
  胆: 'dǎn',
  脾: 'pí',
  肾: 'shèn',
  心: 'xīn',
  脊柱: 'jǐ zhù',
  脊椎: 'jǐ zhuī',
  颈椎: 'jǐng zhuī',
  骨盆: 'gǔ pén',
  牙龈: 'yá yín',
  门牙: 'mén yá',
  虎牙: 'hǔ yá',
  犬齿: 'quǎn chǐ',
  臼齿: 'jiù chǐ',
  大牙: 'dà yá',
  槽牙: 'cáo yá',
  智齿: 'zhì chǐ',
  瞳孔: 'tóng kǒng',
  瞳仁: 'tóng rén',
  虹膜: 'hóng mó',
  黑眼珠: 'hēi yǎn zhū',
  眼白: 'yǎn bái',
  睫毛: 'jié máo',
  眼角: 'yǎn jiǎo',
  嘴角: 'zuǐ jiǎo',
  嘴唇: 'zuǐ chún',
  上嘴唇: 'shàng zuǐ chún',
  下嘴唇: 'xià zuǐ chún',
  法令纹: 'fǎ lìng wén',
  太阳穴: 'tài yáng xué',
  额头: 'é tóu',
  脑勺: 'nǎo sháo',
  小腹: 'xiǎo fù',
  肚脐: 'dù qí',
  肚脐眼: 'dù qí yǎn',
  肚脐眼儿: 'dù qí yǎnr',
  胸口: 'xiōng kǒu',
  手腕: 'shǒu wàn',
  手腕子: 'shǒu wàn zi',
  膝盖: 'xī gài',
  波棱盖: 'bō leng gài',
}
