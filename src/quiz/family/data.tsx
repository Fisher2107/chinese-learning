import { names as n, type Tree } from './tree.tsx'

// Siblings stand oldest on the left; rows are 90 apart, faces 54 apart in a couple. Every relative's names: untagged is 常用; 书 书面, 敬 敬称
// (for someone else's), 谦 谦称 (for your own, to others), 口 口语, 俚 俚语, 方 方言, 古 古称.

const FATHER = {
  names: n(
    '爸爸|bà ba',
    '书:父亲|fù qīn',
    '敬:令尊|lìng zūn#说别人的爸爸：“令尊身体还好吧？”',
    '谦:家父|jiā fù#跟别人说自己的爸爸',
    '谦:家严|jiā yán',
    '口:老爸|lǎo bà',
    '口:老爷子|lǎo yé zi',
    '俚:老头儿|lǎo tóur',
    '方:爹|diē',
    '方:老豆|lǎo dòu#粤语',
    '方:阿爸|ā bà',
    '古:阿爷|ā yé#《木兰诗》“阿爷无大儿”，阿爷就是爸爸',
  ),
  hint: '我的父亲',
}
const MOTHER = {
  names: n(
    '妈妈|mā ma',
    '书:母亲|mǔ qīn',
    '敬:令堂|lìng táng#说别人的妈妈',
    '谦:家母|jiā mǔ',
    '谦:家慈|jiā cí',
    '口:老妈|lǎo mā',
    '口:老太太|lǎo tài tai',
    '方:娘|niáng',
    '方:老母|lǎo mǔ#粤语',
    '方:阿妈|ā mā',
    '古:娘亲|niáng qīn',
  ),
  hint: '我的母亲',
}

export const DAD_SIDE: Tree = {
  id: 'dad',
  name: '爸爸家',
  blurb: '太爷爷太奶奶、爷爷奶奶、伯伯叔叔、堂兄弟姐妹',
  w: 334,
  h: 374,
  people: {
    taiyeye: { spot: 'taiyeye', x: 113, y: 40, g: 'm', age: 'elder' },
    tainainai: { spot: 'tainainai', x: 167, y: 40, g: 'f', age: 'elder' },
    yeye: { spot: 'yeye', x: 140, y: 130, g: 'm', age: 'old' },
    nainai: { spot: 'nainai', x: 194, y: 130, g: 'f', age: 'old' },
    bobo: { spot: 'bobo', x: 30, y: 220, g: 'm', age: 'mid' },
    bomu: { spot: 'bomu', x: 84, y: 220, g: 'f', age: 'mid' },
    dad: { spot: 'dad', x: 140, y: 220, g: 'm', age: 'mid' },
    mum: { spot: 'mum', x: 194, y: 220, g: 'f', age: 'mid' },
    shushu: { spot: 'shushu', x: 250, y: 220, g: 'm', age: 'mid' },
    shenshen: { spot: 'shenshen', x: 304, y: 220, g: 'f', age: 'mid' },
    tangge: { spot: 'tangge', x: 30, y: 310, g: 'm', age: 'young' },
    tangjie: { spot: 'tangjie', x: 84, y: 310, g: 'f', age: 'young' },
    me: { x: 167, y: 310, g: 'm', age: 'young', label: '我', me: true },
    tangdi: { spot: 'tangdi', x: 250, y: 310, g: 'm', age: 'young' },
    tangmei: { spot: 'tangmei', x: 304, y: 310, g: 'f', age: 'young' },
  },
  couples: [
    ['taiyeye', 'tainainai'],
    ['yeye', 'nainai'],
    ['bobo', 'bomu'],
    ['dad', 'mum'],
    ['shushu', 'shenshen'],
  ],
  kids: [
    { of: ['taiyeye', 'tainainai'], kids: ['yeye'] },
    { of: ['yeye', 'nainai'], kids: ['bobo', 'dad', 'shushu'] },
    { of: ['bobo', 'bomu'], kids: ['tangge', 'tangjie'] },
    { of: ['dad', 'mum'], kids: ['me'] },
    { of: ['shushu', 'shenshen'], kids: ['tangdi', 'tangmei'] },
  ],
  spots: {
    taiyeye: {
      names: n('太爷爷|tài yé ye', '书:曾祖父|zēng zǔ fù', '口:老爷爷|lǎo yé ye', '方:太公|tài gōng'),
      hint: '爷爷的爸爸',
    },
    tainainai: {
      names: n('太奶奶|tài nǎi nai', '书:曾祖母|zēng zǔ mǔ', '口:老奶奶|lǎo nǎi nai', '方:太婆|tài pó'),
      hint: '爷爷的妈妈',
    },
    yeye: {
      names: n('爷爷|yé ye', '书:祖父|zǔ fù', '敬:令祖|lìng zǔ', '谦:家祖|jiā zǔ', '方:阿爷|ā yé#粤语', '方:阿公|ā gōng#闽南话'),
      hint: '爸爸的爸爸',
    },
    nainai: {
      names: n('奶奶|nǎi nai', '书:祖母|zǔ mǔ', '敬:令祖母|lìng zǔ mǔ', '谦:家祖母|jiā zǔ mǔ', '方:阿嫲|ā má#粤语、闽南话'),
      hint: '爸爸的妈妈',
    },
    bobo: {
      names: n('伯伯|bó bo', '大伯|dà bó', '书:伯父|bó fù', '敬:令伯|lìng bó', '谦:家伯|jiā bó', '方:大爷|dà ye#北方：爸爸的哥哥'),
      hint: '爸爸的哥哥',
    },
    bomu: {
      names: n('伯母|bó mǔ', '方:大妈|dà mā#北方', '方:大娘|dà niáng#北方'),
      hint: '伯伯的老婆',
    },
    dad: FATHER,
    mum: MOTHER,
    shushu: {
      names: n('叔叔|shū shu', '书:叔父|shū fù', '敬:令叔|lìng shū', '谦:家叔|jiā shū', '口:叔|shū', '方:阿叔|ā shū'),
      hint: '爸爸的弟弟',
    },
    shenshen: {
      names: n('婶婶|shěn shen', '书:婶母|shěn mǔ', '口:婶子|shěn zi', '口:婶儿|shěnr', '方:阿婶|ā shěn'),
      hint: '叔叔的老婆',
    },
    tangge: {
      names: n('堂哥|táng gē', '书:堂兄|táng xiōng'),
      hint: '伯伯叔叔家的儿子，比我大',
    },
    tangjie: {
      names: n('堂姐|táng jiě', '书:堂姊|táng zǐ'),
      hint: '伯伯叔叔家的女儿，比我大',
    },
    tangdi: { names: n('堂弟|táng dì'), hint: '伯伯叔叔家的儿子，比我小' },
    tangmei: { names: n('堂妹|táng mèi'), hint: '伯伯叔叔家的女儿，比我小' },
  },
}

export const GUGU_SIDE: Tree = {
  id: 'gugu',
  name: '姑姑家',
  blurb: '爸爸的姐妹：姑姑、姑父、表哥表妹',
  w: 300,
  h: 284,
  people: {
    yeye: { x: 123, y: 40, g: 'm', age: 'old', label: '爷爷' },
    nainai: { x: 177, y: 40, g: 'f', age: 'old', label: '奶奶' },
    dad: { x: 50, y: 130, g: 'm', age: 'mid', label: '爸爸' },
    mum: { x: 104, y: 130, g: 'f', age: 'mid', label: '妈妈' },
    gugu: { spot: 'gugu', x: 196, y: 130, g: 'f', age: 'mid' },
    gufu: { spot: 'gufu', x: 250, y: 130, g: 'm', age: 'mid' },
    me: { x: 77, y: 220, g: 'm', age: 'young', label: '我', me: true },
    biaoge: { spot: 'biaoge', x: 196, y: 220, g: 'm', age: 'young' },
    biaomei: { spot: 'biaomei', x: 250, y: 220, g: 'f', age: 'young' },
  },
  couples: [
    ['yeye', 'nainai'],
    ['dad', 'mum'],
    ['gugu', 'gufu'],
  ],
  kids: [
    { of: ['yeye', 'nainai'], kids: ['dad', 'gugu'] },
    { of: ['dad', 'mum'], kids: ['me'] },
    { of: ['gugu', 'gufu'], kids: ['biaoge', 'biaomei'] },
  ],
  spots: {
    gugu: {
      names: n('姑姑|gū gu', '姑妈|gū mā', '书:姑母|gū mǔ', '敬:令姑|lìng gū', '口:姑|gū'),
      hint: '爸爸的姐妹',
    },
    gufu: {
      names: n('姑父|gū fu', '书:姑丈|gū zhàng', '口:姑夫|gū fu', '方:姑爹|gū diē'),
      hint: '姑姑的老公',
    },
    biaoge: {
      names: n('表哥|biǎo gē', '书:表兄|biǎo xiōng', '方:老表|lǎo biǎo#南方：表兄弟姐妹都可以叫老表'),
      hint: '姑姑家的儿子，比我大',
    },
    biaomei: {
      names: n('表妹|biǎo mèi', '方:老表|lǎo biǎo'),
      hint: '姑姑家的女儿，比我小',
    },
  },
}

export const MUM_SIDE: Tree = {
  id: 'mum',
  name: '妈妈家',
  blurb: '外公外婆、舅舅舅妈、姨妈姨父、表兄弟姐妹',
  w: 334,
  h: 374,
  people: {
    tailaoye: { spot: 'tailaoye', x: 167, y: 40, g: 'm', age: 'elder' },
    tailaolao: { spot: 'tailaolao', x: 221, y: 40, g: 'f', age: 'elder' },
    waigong: { spot: 'waigong', x: 140, y: 130, g: 'm', age: 'old' },
    waipo: { spot: 'waipo', x: 194, y: 130, g: 'f', age: 'old' },
    jiujiu: { spot: 'jiujiu', x: 30, y: 220, g: 'm', age: 'mid' },
    jiuma: { spot: 'jiuma', x: 84, y: 220, g: 'f', age: 'mid' },
    mum: { spot: 'mum', x: 140, y: 220, g: 'f', age: 'mid' },
    dad: { spot: 'dad', x: 194, y: 220, g: 'm', age: 'mid' },
    yima: { spot: 'yima', x: 250, y: 220, g: 'f', age: 'mid' },
    yifu: { spot: 'yifu', x: 304, y: 220, g: 'm', age: 'mid' },
    biaoge: { spot: 'biaoge', x: 30, y: 310, g: 'm', age: 'young' },
    biaojie: { spot: 'biaojie', x: 84, y: 310, g: 'f', age: 'young' },
    me: { x: 167, y: 310, g: 'm', age: 'young', label: '我', me: true },
    biaodi: { spot: 'biaodi', x: 250, y: 310, g: 'm', age: 'young' },
    biaomei: { spot: 'biaomei', x: 304, y: 310, g: 'f', age: 'young' },
  },
  couples: [
    ['tailaoye', 'tailaolao'],
    ['waigong', 'waipo'],
    ['jiujiu', 'jiuma'],
    ['mum', 'dad'],
    ['yima', 'yifu'],
  ],
  kids: [
    { of: ['tailaoye', 'tailaolao'], kids: ['waipo'] },
    { of: ['waigong', 'waipo'], kids: ['jiujiu', 'mum', 'yima'] },
    { of: ['jiujiu', 'jiuma'], kids: ['biaoge', 'biaojie'] },
    { of: ['mum', 'dad'], kids: ['me'] },
    { of: ['yima', 'yifu'], kids: ['biaodi', 'biaomei'] },
  ],
  spots: {
    tailaoye: {
      names: n('太姥爷|tài lǎo ye', '太外公|tài wài gōng', '书:外曾祖父|wài zēng zǔ fù'),
      hint: '外婆的爸爸',
    },
    tailaolao: {
      names: n('太姥姥|tài lǎo lao', '太外婆|tài wài pó', '书:外曾祖母|wài zēng zǔ mǔ'),
      hint: '外婆的妈妈',
    },
    waigong: {
      names: n('外公|wài gōng#南方多说外公', '姥爷|lǎo ye#北方多说姥爷', '书:外祖父|wài zǔ fù', '敬:令外祖父|lìng wài zǔ fù', '方:阿公|ā gōng#粤语'),
      hint: '妈妈的爸爸',
    },
    waipo: {
      names: n('外婆|wài pó#南方多说外婆', '姥姥|lǎo lao#北方多说姥姥', '书:外祖母|wài zǔ mǔ', '敬:令外祖母|lìng wài zǔ mǔ', '方:阿婆|ā pó#粤语', '方:家婆|jiā pó#湖南、江西一带'),
      hint: '妈妈的妈妈',
    },
    jiujiu: {
      names: n('舅舅|jiù jiu', '书:舅父|jiù fù', '敬:令舅|lìng jiù', '谦:家舅|jiā jiù', '口:舅|jiù', '方:娘舅|niáng jiù#上海话、江浙', '方:阿舅|ā jiù'),
      hint: '妈妈的兄弟',
    },
    jiuma: {
      names: n('舅妈|jiù mā', '书:舅母|jiù mǔ', '方:妗子|jìn zi#北方', '方:舅娘|jiù niáng'),
      hint: '舅舅的老婆',
    },
    mum: MOTHER,
    dad: FATHER,
    yima: {
      names: n('姨妈|yí mā', '大姨|dà yí#比妈妈大的', '小姨|xiǎo yí#比妈妈小的', '书:姨母|yí mǔ', '口:姨|yí', '方:阿姨|ā yí#有的地方专指妈妈的姐妹'),
      hint: '妈妈的姐妹',
    },
    yifu: {
      names: n('姨父|yí fu', '书:姨丈|yí zhàng', '口:姨夫|yí fu'),
      hint: '姨妈的老公',
    },
    biaoge: {
      names: n('表哥|biǎo gē', '书:表兄|biǎo xiōng', '方:老表|lǎo biǎo'),
      hint: '舅舅家的儿子，比我大',
    },
    biaojie: {
      names: n('表姐|biǎo jiě', '书:表姊|biǎo zǐ', '方:老表|lǎo biǎo'),
      hint: '舅舅家的女儿，比我大',
    },
    biaodi: {
      names: n('表弟|biǎo dì', '方:老表|lǎo biǎo'),
      hint: '姨妈家的儿子，比我小',
    },
    biaomei: {
      names: n('表妹|biǎo mèi', '方:老表|lǎo biǎo'),
      hint: '姨妈家的女儿，比我小',
    },
  },
}

export const OLDER: Tree = {
  id: 'older',
  name: '哥哥姐姐',
  blurb: '嫂子、姐夫、侄子侄女、外甥外甥女',
  w: 300,
  h: 284,
  people: {
    dad: { x: 123, y: 40, g: 'm', age: 'old', label: '爸爸' },
    mum: { x: 177, y: 40, g: 'f', age: 'old', label: '妈妈' },
    gege: { spot: 'gege', x: 35, y: 130, g: 'm', age: 'mid' },
    saozi: { spot: 'saozi', x: 89, y: 130, g: 'f', age: 'mid' },
    jiejie: { spot: 'jiejie', x: 145, y: 130, g: 'f', age: 'mid' },
    jiefu: { spot: 'jiefu', x: 199, y: 130, g: 'm', age: 'mid' },
    me: { x: 265, y: 130, g: 'm', age: 'young', label: '我', me: true },
    zhizi: { spot: 'zhizi', x: 35, y: 220, g: 'm', age: 'kid' },
    zhinv: { spot: 'zhinv', x: 89, y: 220, g: 'f', age: 'kid' },
    waisheng: { spot: 'waisheng', x: 145, y: 220, g: 'm', age: 'kid' },
    waishengnv: { spot: 'waishengnv', x: 199, y: 220, g: 'f', age: 'kid' },
  },
  couples: [
    ['dad', 'mum'],
    ['gege', 'saozi'],
    ['jiejie', 'jiefu'],
  ],
  kids: [
    { of: ['dad', 'mum'], kids: ['gege', 'jiejie', 'me'] },
    { of: ['gege', 'saozi'], kids: ['zhizi', 'zhinv'] },
    { of: ['jiejie', 'jiefu'], kids: ['waisheng', 'waishengnv'] },
  ],
  spots: {
    gege: {
      names: n('哥哥|gē ge', '书:兄长|xiōng zhǎng', '敬:令兄|lìng xiōng', '谦:家兄|jiā xiōng', '口:哥|gē', '口:老哥|lǎo gē', '方:阿哥|ā gē'),
      hint: '比我大的兄弟',
    },
    saozi: {
      names: n('嫂子|sǎo zi', '书:嫂嫂|sǎo sao', '敬:令嫂|lìng sǎo', '谦:家嫂|jiā sǎo', '方:阿嫂|ā sǎo'),
      hint: '哥哥的老婆',
    },
    jiejie: {
      names: n('姐姐|jiě jie', '书:姊|zǐ', '敬:令姐|lìng jiě', '谦:家姐|jiā jiě', '口:姐|jiě', '口:老姐|lǎo jiě', '方:阿姐|ā jiě'),
      hint: '比我大的姐妹',
    },
    jiefu: { names: n('姐夫|jiě fu', '书:姐丈|jiě zhàng'), hint: '姐姐的老公' },
    zhizi: {
      names: n('侄子|zhí zi', '书:侄儿|zhí ér', '敬:令侄|lìng zhí', '谦:舍侄|shè zhí'),
      hint: '兄弟的儿子',
    },
    zhinv: {
      names: n('侄女|zhí nǚ', '敬:令侄女|lìng zhí nǚ'),
      hint: '兄弟的女儿',
    },
    waisheng: {
      names: n('外甥|wài sheng', '书:甥|shēng', '敬:令甥|lìng shēng', '谦:舍甥|shè shēng'),
      hint: '姐妹的儿子',
    },
    waishengnv: { names: n('外甥女|wài sheng nǚ'), hint: '姐妹的女儿' },
  },
}

export const YOUNGER: Tree = {
  id: 'younger',
  name: '弟弟妹妹',
  blurb: '弟妹、妹夫、他们的孩子',
  w: 300,
  h: 284,
  people: {
    dad: { x: 123, y: 40, g: 'm', age: 'old', label: '爸爸' },
    mum: { x: 177, y: 40, g: 'f', age: 'old', label: '妈妈' },
    me: { x: 35, y: 130, g: 'm', age: 'mid', label: '我', me: true },
    didi: { spot: 'didi', x: 101, y: 130, g: 'm', age: 'young' },
    dimei: { spot: 'dimei', x: 155, y: 130, g: 'f', age: 'young' },
    meimei: { spot: 'meimei', x: 211, y: 130, g: 'f', age: 'young' },
    meifu: { spot: 'meifu', x: 265, y: 130, g: 'm', age: 'young' },
    zhizi: { spot: 'zhizi', x: 128, y: 220, g: 'm', age: 'kid' },
    waishengnv: { spot: 'waishengnv', x: 238, y: 220, g: 'f', age: 'kid' },
  },
  couples: [
    ['dad', 'mum'],
    ['didi', 'dimei'],
    ['meimei', 'meifu'],
  ],
  kids: [
    { of: ['dad', 'mum'], kids: ['me', 'didi', 'meimei'] },
    { of: ['didi', 'dimei'], kids: ['zhizi'] },
    { of: ['meimei', 'meifu'], kids: ['waishengnv'] },
  ],
  spots: {
    didi: {
      names: n('弟弟|dì di', '敬:令弟|lìng dì', '谦:舍弟|shè dì#跟别人说自己的弟弟', '口:老弟|lǎo dì', '方:细佬|xì lǎo#粤语'),
      hint: '比我小的兄弟',
    },
    dimei: {
      names: n('弟妹|dì mei', '弟媳|dì xí', '口:弟媳妇儿|dì xí fur'),
      hint: '弟弟的老婆',
    },
    meimei: {
      names: n('妹妹|mèi mei', '敬:令妹|lìng mèi', '谦:舍妹|shè mèi', '口:老妹儿|lǎo mèir#东北', '方:阿妹|ā mèi'),
      hint: '比我小的姐妹',
    },
    meifu: { names: n('妹夫|mèi fu', '书:妹婿|mèi xù'), hint: '妹妹的老公' },
    zhizi: {
      names: n('侄子|zhí zi', '书:侄儿|zhí ér', '敬:令侄|lìng zhí', '谦:舍侄|shè zhí'),
      hint: '兄弟的儿子',
    },
    waishengnv: { names: n('外甥女|wài sheng nǚ'), hint: '姐妹的女儿' },
  },
}

export const CHILDREN: Tree = {
  id: 'children',
  name: '儿孙',
  blurb: '儿子女儿、儿媳女婿、孙子外孙、亲家',
  w: 310,
  h: 284,
  people: {
    me: { x: 84, y: 40, g: 'm', age: 'old', label: '我', me: true },
    spouse: { x: 138, y: 40, g: 'f', age: 'old', label: '老伴' },
    qjg: { spot: 'qjg', x: 222, y: 40, g: 'm', age: 'old' },
    qjm: { spot: 'qjm', x: 276, y: 40, g: 'f', age: 'old' },
    son: { spot: 'son', x: 57, y: 130, g: 'm', age: 'mid' },
    dil: { spot: 'dil', x: 111, y: 130, g: 'f', age: 'mid' },
    daughter: { spot: 'daughter', x: 195, y: 130, g: 'f', age: 'mid' },
    sil: { spot: 'sil', x: 249, y: 130, g: 'm', age: 'mid' },
    sunzi: { spot: 'sunzi', x: 57, y: 220, g: 'm', age: 'kid' },
    sunnv: { spot: 'sunnv', x: 111, y: 220, g: 'f', age: 'kid' },
    waisun: { spot: 'waisun', x: 195, y: 220, g: 'm', age: 'kid' },
    waisunnv: { spot: 'waisunnv', x: 249, y: 220, g: 'f', age: 'kid' },
  },
  couples: [
    ['me', 'spouse'],
    ['qjg', 'qjm'],
    ['son', 'dil'],
    ['daughter', 'sil'],
  ],
  kids: [
    { of: ['me', 'spouse'], kids: ['son', 'daughter'] },
    { of: ['qjg', 'qjm'], kids: ['sil'] },
    { of: ['son', 'dil'], kids: ['sunzi', 'sunnv'] },
    { of: ['daughter', 'sil'], kids: ['waisun', 'waisunnv'] },
  ],
  spots: {
    son: {
      names: n('儿子|ér zi', '书:子|zǐ', '敬:令郎|lìng láng#说别人的儿子', '敬:公子|gōng zǐ', '谦:犬子|quǎn zǐ#跟别人说自己的儿子', '谦:小儿|xiǎo ér', '俚:小子|xiǎo zi', '方:仔|zǎi#粤语：我个仔'),
      hint: '我的孩子，男的',
    },
    daughter: {
      names: n('女儿|nǚ ér', '敬:令爱|lìng ài#也写作令嫒', '敬:千金|qiān jīn', '谦:小女|xiǎo nǚ', '口:闺女|guī nü#北方', '方:囡囡|nān nan#江浙沪', '方:丫头|yā tou'),
      hint: '我的孩子，女的',
    },
    dil: {
      names: n('儿媳妇|ér xí fu', '儿媳|ér xí', '敬:令媳|lìng xí', '口:媳妇儿|xí fur#也可能指老婆'),
      hint: '儿子的老婆',
    },
    sil: {
      names: n('女婿|nǚ xu', '书:婿|xù', '敬:令婿|lìng xù', '口:姑爷|gū ye#娘家人这样叫', '古:东床|dōng chuáng#王羲之“东床坦腹”的故事', '古:半子|bàn zǐ#女婿算半个儿子'),
      hint: '女儿的老公',
    },
    qjg: {
      names: n('亲家公|qìng jia gōng', '亲家|qìng jia#两家父母互相叫亲家'),
      hint: '女婿的爸爸（儿媳的爸爸也是）',
    },
    qjm: {
      names: n('亲家母|qìng jia mǔ', '亲家|qìng jia'),
      hint: '女婿的妈妈（儿媳的妈妈也是）',
    },
    sunzi: {
      names: n('孙子|sūn zi', '书:孙儿|sūn ér', '敬:令孙|lìng sūn', '谦:小孙|xiǎo sūn'),
      hint: '儿子的儿子',
    },
    sunnv: {
      names: n('孙女|sūn nǚ', '敬:令孙女|lìng sūn nǚ'),
      hint: '儿子的女儿',
    },
    waisun: { names: n('外孙|wài sūn'), hint: '女儿的儿子' },
    waisunnv: { names: n('外孙女|wài sūn nǚ'), hint: '女儿的女儿' },
  },
}

export const WIFE_SIDE: Tree = {
  id: 'wife',
  name: '老婆家',
  blurb: '我是男的：岳父岳母、大舅子小舅子、舅嫂、内侄',
  w: 300,
  h: 284,
  people: {
    yuefu: { spot: 'yuefu', x: 119, y: 40, g: 'm', age: 'old' },
    yuemu: { spot: 'yuemu', x: 173, y: 40, g: 'f', age: 'old' },
    dajiuzi: { spot: 'dajiuzi', x: 30, y: 130, g: 'm', age: 'mid' },
    jiusao: { spot: 'jiusao', x: 84, y: 130, g: 'f', age: 'mid' },
    wife: { spot: 'wife', x: 140, y: 130, g: 'f', age: 'mid' },
    me: { x: 194, y: 130, g: 'm', age: 'mid', label: '我', me: true },
    xiaojiuzi: { spot: 'xiaojiuzi', x: 266, y: 130, g: 'm', age: 'young' },
    neizhi: { spot: 'neizhi', x: 30, y: 220, g: 'm', age: 'kid' },
    neizhinv: { spot: 'neizhinv', x: 84, y: 220, g: 'f', age: 'kid' },
  },
  couples: [
    ['yuefu', 'yuemu'],
    ['dajiuzi', 'jiusao'],
    ['wife', 'me'],
  ],
  kids: [
    { of: ['yuefu', 'yuemu'], kids: ['dajiuzi', 'wife', 'xiaojiuzi'] },
    { of: ['dajiuzi', 'jiusao'], kids: ['neizhi', 'neizhinv'] },
  ],
  spots: {
    wife: {
      names: n(
        '老婆|lǎo po',
        '妻子|qī zi',
        '爱人|ài ren',
        '太太|tài tai',
        '书:妻|qī',
        '敬:夫人|fū rén#说别人的老婆，也说尊夫人',
        '敬:尊夫人|zūn fū rén',
        '谦:内人|nèi rén#跟别人说自己的老婆',
        '谦:拙荆|zhuō jīng#很老派的谦称',
        '谦:贱内|jiàn nèi#旧时的谦称，现在多半是开玩笑',
        '口:媳妇儿|xí fur#北方',
        '口:孩子他妈|hái zi tā mā',
        '口:老伴儿|lǎo bànr#老夫老妻',
        '方:堂客|táng ke#湖南、湖北',
        '方:老婆子|lǎo pó zi',
        '古:娘子|niáng zǐ',
        '古:内子|nèi zǐ',
      ),
      hint: '我的老婆',
    },
    yuefu: {
      names: n('岳父|yuè fù#当面一般也叫“爸”', '敬:令岳|lìng yuè', '书:岳丈|yuè zhàng', '口:老丈人|lǎo zhàng ren', '口:丈人|zhàng ren', '古:泰山|tài shān#岳父的雅称'),
      hint: '老婆的爸爸',
    },
    yuemu: {
      names: n('岳母|yuè mǔ#当面一般也叫“妈”', '口:丈母娘|zhàng mu niáng', '古:泰水|tài shuǐ#岳母的雅称'),
      hint: '老婆的妈妈',
    },
    dajiuzi: {
      names: n('大舅子|dà jiù zi', '口:大舅哥|dà jiù gē', '书:内兄|nèi xiōng'),
      hint: '老婆的哥哥',
    },
    xiaojiuzi: {
      names: n('小舅子|xiǎo jiù zi', '书:内弟|nèi dì'),
      hint: '老婆的弟弟',
    },
    jiusao: {
      names: n('舅嫂|jiù sǎo', '口:大舅子媳妇|dà jiù zi xí fu'),
      hint: '大舅子的老婆',
    },
    neizhi: {
      names: n('内侄|nèi zhí', '口:侄子|zhí zi'),
      hint: '老婆的兄弟的儿子',
    },
    neizhinv: {
      names: n('内侄女|nèi zhí nǚ', '口:侄女|zhí nǚ'),
      hint: '老婆的兄弟的女儿',
    },
  },
}

export const WIFE_SISTERS: Tree = {
  id: 'wife-sisters',
  name: '老婆的姐妹',
  blurb: '我是男的：大姨子、小姨子、连襟',
  w: 334,
  h: 194,
  people: {
    yuefu: { x: 140, y: 40, g: 'm', age: 'old' },
    yuemu: { x: 194, y: 40, g: 'f', age: 'old' },
    dayizi: { spot: 'dayizi', x: 30, y: 130, g: 'f', age: 'mid' },
    lianjin: { spot: 'lianjin', x: 84, y: 130, g: 'm', age: 'mid' },
    wife: { x: 140, y: 130, g: 'f', age: 'mid', label: '老婆' },
    me: { x: 194, y: 130, g: 'm', age: 'mid', label: '我', me: true },
    xiaoyizi: { spot: 'xiaoyizi', x: 250, y: 130, g: 'f', age: 'young' },
    lianjin2: { spot: 'lianjin', x: 304, y: 130, g: 'm', age: 'young' },
  },
  couples: [
    ['yuefu', 'yuemu'],
    ['dayizi', 'lianjin'],
    ['wife', 'me'],
    ['xiaoyizi', 'lianjin2'],
  ],
  kids: [{ of: ['yuefu', 'yuemu'], kids: ['dayizi', 'wife', 'xiaoyizi'] }],
  spots: {
    dayizi: {
      names: n('大姨子|dà yí zi', '书:妻姐|qī jiě'),
      hint: '老婆的姐姐',
    },
    xiaoyizi: {
      names: n('小姨子|xiǎo yí zi', '书:妻妹|qī mèi'),
      hint: '老婆的妹妹',
    },
    lianjin: {
      names: n('连襟|lián jīn#姐妹的老公之间互相叫连襟', '方:担挑|dān tiāo#北方', '方:一担挑|yì dān tiāo'),
      hint: '老婆的姐妹的老公',
    },
  },
}

export const HUSBAND_SIDE: Tree = {
  id: 'husband',
  name: '老公家',
  blurb: '我是女的：公公婆婆、大伯子小叔子、妯娌',
  w: 334,
  h: 194,
  people: {
    gonggong: { spot: 'gonggong', x: 140, y: 40, g: 'm', age: 'old' },
    popo: { spot: 'popo', x: 194, y: 40, g: 'f', age: 'old' },
    dabaizi: { spot: 'dabaizi', x: 30, y: 130, g: 'm', age: 'mid' },
    zhouli: { spot: 'zhouli', x: 84, y: 130, g: 'f', age: 'mid' },
    husband: { spot: 'husband', x: 140, y: 130, g: 'm', age: 'mid' },
    me: { x: 194, y: 130, g: 'f', age: 'mid', label: '我', me: true },
    xiaoshuzi: { spot: 'xiaoshuzi', x: 250, y: 130, g: 'm', age: 'young' },
    zhouli2: { spot: 'zhouli', x: 304, y: 130, g: 'f', age: 'young' },
  },
  couples: [
    ['gonggong', 'popo'],
    ['dabaizi', 'zhouli'],
    ['husband', 'me'],
    ['xiaoshuzi', 'zhouli2'],
  ],
  kids: [{ of: ['gonggong', 'popo'], kids: ['dabaizi', 'husband', 'xiaoshuzi'] }],
  spots: {
    husband: {
      names: n(
        '老公|lǎo gōng',
        '丈夫|zhàng fu',
        '爱人|ài ren',
        '先生|xiān sheng#也用来说别人的老公：“您先生”',
        '书:夫|fū',
        '谦:外子|wài zǐ#跟别人说自己的老公，很老派',
        '谦:拙夫|zhuō fū',
        '口:孩子他爸|hái zi tā bà',
        '口:老头子|lǎo tóu zi#老夫老妻',
        '口:老伴儿|lǎo bànr',
        '口:当家的|dāng jiā de',
        '方:老倌|lǎo guān#湖南',
        '古:夫君|fū jūn',
        '古:相公|xiàng gong',
        '古:官人|guān rén',
        '古:郎君|láng jūn',
      ),
      hint: '我的老公',
    },
    gonggong: {
      names: n('公公|gōng gong#当面一般叫“爸”', '书:公爹|gōng diē', '口:老公公|lǎo gōng gong', '古:翁|wēng#古时候公婆合称“翁姑”'),
      hint: '老公的爸爸',
    },
    popo: {
      names: n('婆婆|pó po#当面一般叫“妈”', '书:婆母|pó mǔ', '口:老婆婆|lǎo pó po', '古:姑|gū#古时候公婆合称“翁姑”'),
      hint: '老公的妈妈',
    },
    dabaizi: {
      names: n('大伯子|dà bǎi zi', '口:大伯哥|dà bǎi gē', '书:夫兄|fū xiōng'),
      hint: '老公的哥哥',
    },
    xiaoshuzi: {
      names: n('小叔子|xiǎo shū zi', '书:夫弟|fū dì'),
      hint: '老公的弟弟',
    },
    zhouli: {
      names: n('妯娌|zhóu li#兄弟的老婆之间互相叫妯娌：大伯子的老婆是大嫂，小叔子的老婆是弟妹'),
      hint: '老公的兄弟的老婆',
    },
  },
}

export const HUSBAND_SISTERS: Tree = {
  id: 'husband-sisters',
  name: '老公的姐妹',
  blurb: '我是女的：大姑子、小姑子',
  w: 300,
  h: 194,
  people: {
    gonggong: { x: 123, y: 40, g: 'm', age: 'old' },
    popo: { x: 177, y: 40, g: 'f', age: 'old' },
    daguzi: { spot: 'daguzi', x: 45, y: 130, g: 'f', age: 'mid' },
    husband: { x: 120, y: 130, g: 'm', age: 'mid', label: '老公' },
    me: { x: 174, y: 130, g: 'f', age: 'mid', label: '我', me: true },
    xiaoguzi: { spot: 'xiaoguzi', x: 255, y: 130, g: 'f', age: 'young' },
  },
  couples: [
    ['gonggong', 'popo'],
    ['husband', 'me'],
  ],
  kids: [{ of: ['gonggong', 'popo'], kids: ['daguzi', 'husband', 'xiaoguzi'] }],
  spots: {
    daguzi: {
      names: n('大姑子|dà gū zi', '口:大姑姐|dà gū jiě', '书:夫姐|fū jiě'),
      hint: '老公的姐姐',
    },
    xiaoguzi: {
      names: n('小姑子|xiǎo gū zi', '书:夫妹|fū mèi'),
      hint: '老公的妹妹',
    },
  },
}
