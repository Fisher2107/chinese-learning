---
id: ming
name: 明
dates: 公元1368—1644年
book: 1
song: 宋元明清后，王朝至此完。
seal: 明
color: "#A23B2A"
image: 八达岭长城
hook: 一个要过饭的和尚，当上了皇帝
stories: [ zhuyuanzhang, mingxiaoling, zhuozhengyuan ]
map:
  box: [ 95, 15, 128, 46 ]
  capitals:
    - { name: 北京, at: &a1 [ 116.4, 39.9 ] }
    - { name: 南京, at: [ 118.78, 32.06 ] }
  states:
    - { name: 明, provinces: [ beijing, tianjin, hebei, shanxi, shandong, henan, shaanxi, ningxia, jiangsu, shanghai, zhejiang, anhui, fujian, jiangxi, hubei, hunan, guangdong, guangxi, hainan, chongqing, sichuan, guizhou, yunnan, liaoning, xianggang, aomen ], cities: [ lanzhou, tianshui, dingxi, longnan, qingyang, pingliang, linxia, baiyin, wuwei, zhangye, jiuquan, jiayuguan, jinchang, xining, haidong ] }
    - { name: 蒙古, provinces: [ neimenggu ], countries: [ MNG ] }
    - { name: 女真诸部, provinces: [ jilin, heilongjiang ] }
    - { name: 乌思藏, provinces: [ xizang ], cities: [ yushu, guoluo, huangnan, hainanzhou, haixi, haibei ] }
    - { name: 叶尔羌等, provinces: [ xinjiang ] }
  routes:
    - { name: 郑和下西洋（1405—1433年）, line: [ [ 118.78, 32.06 ], [ 121.1, 31.45 ], [ 119.52, 25.96 ], [ 109.2, 13.77 ], [ 106.8, 10.2 ], [ 104.75, -2.98 ], [ 112.75, -7.25 ], [ 102.25, 2.19 ], [ 95.3, 5.6 ], [ 80.2, 6.03 ], [ 75.78, 11.25 ], [ 56.27, 27.1 ], [ 45.34, 2.04 ], [ 40.12, -3.22 ] ] }
    - { name: 明长城（大致）, line: [ [ 98.29, 39.77 ], [ 100.45, 38.93 ], [ 102.64, 37.93 ], [ 106.27, 38.47 ], [ 109.73, 38.28 ], [ 111.5, 39.44 ], [ 113.3, 40.3 ], [ 116, 40.36 ], [ 119.75, 40 ], [ 121.13, 41.1 ], [ 123.4, 42 ], [ 124.39, 40.13 ] ] }
  neighbours:
    - name: 朝鲜
      at: [ 127, 38.6 ]
      note: 1392年李成桂建立朝鲜王朝，是明朝最亲近的藩属国。1592年日本入侵朝鲜，明朝出兵援朝。
    - name: 日本
      at: [ 135.8, 34.8 ]
      note: 明朝中期倭寇在东南沿海很猖獗，戚继光就是因为打倭寇出名的。
    - name: 琉球
      at: [ 127.8, 26.4 ]
      note: 明朝的藩属国，1372年开始向明朝朝贡。
    - name: 台湾
      at: [ 121, 23.8 ]
      note: 1624年荷兰人占了台湾南部，1662年郑成功打败荷兰人，收复了台湾。
    - name: 吕宋
      at: [ 121.1, 16.6 ]
      note: 今天菲律宾的吕宋岛，1571年被西班牙占领。西班牙人用美洲的白银来买中国的丝绸和瓷器。
    - name: 安南
      at: [ 105.8, 21.2 ]
      note: 今天越南北部。1407年明朝出兵占领安南，二十年后黎利起兵，明军退出，安南又独立了。
    - name: 占城
      at: [ 108.8, 14 ]
      note: 今天越南中南部的国家。郑和下西洋，第一站就是占城。
    - name: 暹罗
      at: [ 100.5, 15.5 ]
      note: 今天的泰国，那时是阿瑜陀耶王朝，常派使者来明朝。
    - name: 缅甸
      at: [ 96, 21.5 ]
      note: 东吁王朝强大起来以后，常和明朝在云南边境打仗。
    - name: 澜沧
      at: [ 102.5, 19.8 ]
      note: 今天的老挝。“澜沧”的意思是“百万头大象”。
people:
  hongwu:
    name: 朱元璋
    role: 发起北伐并建立明朝的明太祖
  yuqian:
    name: 于谦
    role: 在英宗被俘后组织北京防守的明朝大臣
timeline:
  - date: 公元1367—1368年
    title: 明军北伐与元廷北退
    place: 南京至大都（今北京）
    at: *a1
    figures: [ hongwu ]
    story: 朱元璋以南京为根据地，派徐达等人北伐。1368年，他建立明朝，明军同年攻占元大都。元朝皇室退到北方草原，明控制了北方大片地区。
    sources:
      - { title: 故宫博物院｜洪武皇帝朱元璋, url: https://www.dpm.org.cn/court/lineage/226244.html }
      - { title: 故宫博物院｜徐达, url: https://www.dpm.org.cn/lemmas/245152.html }
  - date: 公元1449年
    title: 土木堡之变与北京保卫战
    place: 土木堡（今河北怀来）与北京
    at: [ 115.5, 40.4 ]
    figures: [ yuqian ]
    story: 明英宗率军与瓦剌交战，在土木堡战败被俘。瓦剌军队随后逼近北京，于谦等人组织防守。明保住了首都，北方防线在危机后得到加强。
    sources:
      - { title: 故宫博物院｜正统皇帝与土木堡之变, url: https://www.dpm.org.cn/court/lineage/226258.html }
      - { title: 北京市科普网站｜于谦与北京保卫战, url: https://www.bjskpj.cn/beijing/27-architecture/18450-2023-06-09-08-15-31 }
---
元末各地起事，朱元璋在南京建立明朝，又派兵向北攻取大都。后来明朝迁都北京，北方草原势力一直给明朝带来压力。
