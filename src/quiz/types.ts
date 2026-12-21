import type { ReactNode } from 'react'

/** Where something is on a picture: a circle, an ellipse (with a turn in degrees) or a path. */
export type Shape = { c: [x: number, y: number, r: number] } | { e: [cx: number, cy: number, rx: number, ry: number, deg?: number] } | { d: string }

/** One way of saying it. `tag` is the kind of word: 口语, 书面, 敬称, 谦称, 方言… */
export interface Name {
  w: string
  tag?: string
  /** pinyin with tone marks, where pinyin-pro gets it wrong */
  py?: string
  /** a short note on when it's used */
  note?: string
}

/** One thing on a picture the quiz can ask about. The first name is the main one. */
export interface Spot {
  id: string
  names: Name[]
  shape: Shape | Shape[]
  /** a clue you can ask for: 爸爸的哥哥 */
  hint?: string
}

export interface Scene {
  id: string
  name: string
  /** a line under its name on the home screen */
  blurb: string
  /** the picture's own coordinates: x, y, width, height */
  box: [number, number, number, number]
  art: ReactNode
  spots: Spot[]
  /** mark spots with a ring instead of a tint (faces on the family trees) */
  ring?: boolean
}

/** A way of narrowing the questions to one kind of word (亲戚: 敬称, 谦称…). */
export interface Kind {
  id: string
  name: string
  /** the 写名字 question */
  ask: string
  /** which tags count */
  tags: string[]
}

export interface QuizApp {
  /** localStorage key prefix */
  key: string
  title: string
  /** home screen line */
  intro: string
  color: string
  /** the 写名字 question when no kind is picked */
  ask: string
  scenes: Scene[]
  kinds?: Kind[]
  /** under 写名字 and 点图片 on the home screen */
  modes: [name: string, find: string]
  /** tag → its name on the answer card, in display order */
  tagNames?: Record<string, string>
}
