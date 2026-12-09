import type { QuizApp } from '../types.ts'
import { toScene } from './tree.tsx'
import { CHILDREN, DAD_SIDE, GUGU_SIDE, HUSBAND_SIDE, HUSBAND_SISTERS, MUM_SIDE, OLDER, WIFE_SIDE, WIFE_SISTERS, YOUNGER } from './data.tsx'

export const FAMILY: QuizApp = {
  key: 'zgt-family',
  title: '叫亲戚',
  intro: '爸爸家、妈妈家、老婆家、老公家，每个亲戚怎么叫：常用的、书面的、敬称谦称、口语方言、古时候的叫法。',
  color: '#2BAE85',
  ask: '这是谁？怎么叫？',
  modes: ['指着一个亲戚，你写称呼', '告诉你称呼，你在家谱上点'],
  scenes: [DAD_SIDE, GUGU_SIDE, MUM_SIDE, OLDER, YOUNGER, CHILDREN, WIFE_SIDE, WIFE_SISTERS, HUSBAND_SIDE, HUSBAND_SISTERS].map(toScene),
  kinds: [
    { id: 'common', name: '常用', ask: '平时怎么叫？', tags: ['常用'] },
    { id: 'formal', name: '书面', ask: '书面上怎么说？', tags: ['书面'] },
    { id: 'polite', name: '敬称', ask: '说别人家的这位，敬称是？', tags: ['敬称'] },
    { id: 'humble', name: '谦称', ask: '跟别人说自己家的这位，谦称是？', tags: ['谦称'] },
    { id: 'slang', name: '口语俚语', ask: '口语里还能怎么叫？', tags: ['口语', '俚语'] },
    { id: 'dialect', name: '方言', ask: '方言里怎么叫？', tags: ['方言'] },
    { id: 'old', name: '古称', ask: '古时候怎么叫？', tags: ['古称'] },
  ],
  tagNames: { 常用: '常用', 书面: '书面', 敬称: '敬称', 谦称: '谦称', 口语: '口语', 俚语: '俚语', 方言: '方言', 古称: '古称' },
}
