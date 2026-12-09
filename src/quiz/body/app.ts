import type { QuizApp } from '../types.ts'
import { BACK, FRONT } from './figure.tsx'
import { CLOSEUP, FACE } from './head.tsx'
import { FEET, HANDS } from './limbs.tsx'
import { ORGANS, SKELETON } from './inside.tsx'

export const BODY: QuizApp = {
  key: 'zgt-body',
  title: '认身体',
  intro: '从头发到脚趾，从心肝脾肺到骨头，身体的每个部位用中文怎么说。',
  color: '#ED5126',
  ask: '这是什么？',
  modes: ['指着一个部位，你写名字', '告诉你名字，你在图上点'],
  scenes: [FRONT, BACK, FACE, CLOSEUP, HANDS, FEET, ORGANS, SKELETON],
  tagNames: { 口语: '口语', 书面: '书面', 方言: '方言', 医学: '医学', 中医: '中医', 旧称: '旧称' },
}
