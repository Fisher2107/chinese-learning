---
id: tang
name: 唐
dates: 公元618—907年
book: 1
song: 南北朝并立，隋唐五代传。
seal: 唐
color: "#C9A227"
image: 大雁塔
hook: 长安是当时世界上最大的城市
stories: [ libai, dufu, baijuyi, shudaonan, dufu-caotang, leshan-dafo, hanshansi ]
map:
  box: [ 70, 15, 135, 50 ]
  capitals:
    - { name: 长安, at: [ 108.94, 34.34 ] }
  states:
    - name: 唐
      provinces: [ beijing, tianjin, hebei, shanxi, shandong, henan, shaanxi, ningxia, jiangsu, shanghai, zhejiang, anhui, fujian, jiangxi, hubei, hunan, guangdong, guangxi, hainan, chongqing, xianggang, aomen, gansu, liaoning, guizhou ]
      cities: [ chengdu, nanchong, dazhou, yibin, mianyang, luzhou, guangan, deyang, neijiang, bazhong, suining, leshan, meishan, zigong, ziyang, guangyuan, yaan, huhehaote, baotou, eerduosi, bayannaoer, wulanchabu, wuhai ]
      outlines:
        - { outline: [ [ 102.5, 22.8 ], [ 106.6, 22.95 ], [ 108.1, 21.5 ], [ 106.8, 19.9 ], [ 105.8, 18.4 ], [ 104.4, 18.9 ], [ 103.1, 20.6 ], [ 102.1, 21.9 ] ], abroad: true }
    - name: 安西都护府
      provinces: [ xinjiang ]
      outlines:
        - { outline: [ [ 68.5, 43.8 ], [ 76, 45.8 ], [ 80.5, 45.3 ], [ 80.5, 41.8 ], [ 78, 40.3 ], [ 73.5, 39.3 ], [ 70.8, 40.1 ], [ 68.5, 41.5 ] ], abroad: true }
    - { name: 吐蕃, provinces: [ xizang, qinghai ], cities: [ ganzi, aba ] }
    - { name: 南诏, provinces: [ yunnan ] }
    - { name: 回纥, countries: [ MNG ], cities: [ xilinguole, hulunbeier, xingan ] }
    - { name: 渤海, provinces: [ jilin, heilongjiang ] }
  routes:
    - { name: 玄奘西行（629—645年）, line: [ [ 108.94, 34.34 ], [ 105.72, 34.58 ], [ 103.83, 36.06 ], [ 102.64, 37.93 ], [ 95.78, 40.5 ], [ 93.5, 42.8 ], [ 89.19, 42.95 ], [ 86.57, 42.06 ], [ 82.96, 41.72 ], [ 75.3, 42.8 ], [ 66.96, 39.65 ], [ 66.9, 36.76 ], [ 67.83, 34.82 ], [ 71.58, 34 ], [ 85.44, 25.13 ] ] }
    - { name: 鉴真东渡（753年）, line: [ [ 119.42, 32.39 ], [ 121, 31.6 ], [ 122.2, 30 ], [ 127.7, 26.3 ], [ 130.3, 31.4 ], [ 130.55, 31.6 ], [ 133, 34 ], [ 135.8, 34.69 ] ] }
    - { name: 文成公主入藏（641年）, line: [ [ 108.94, 34.34 ], [ 103.83, 36.06 ], [ 101.78, 36.62 ], [ 99, 35 ], [ 96, 33.5 ], [ 92, 31.5 ], [ 91.13, 29.65 ] ] }
  neighbours:
    - name: 新罗
      at: [ 128.3, 36.1 ]
      note: 朝鲜半岛上的王国。它和唐朝联手灭了百济和高句丽，676年统一了半岛的大部分。
    - name: 日本
      at: [ 135.9, 35.1 ]
      note: 日本前后派了十几次遣唐使来学习。奈良的平城京和京都的平安京，都是照着长安建的。
    - name: 天竺
      at: [ 79, 23.5 ]
      note: 今天的印度一带。玄奘就是从长安出发，到天竺去取经的。
    - name: 大食
      at: [ 62, 36 ]
      note: 阿拉伯帝国。751年唐军在怛罗斯被大食打败，据说造纸术就是那时候传到西方的。
    - name: 骠国
      at: [ 95.8, 21.5 ]
      note: 今天的缅甸一带。802年骠国派乐队到长安表演，白居易为此写了《骠国乐》。
    - name: 林邑
      at: [ 108.3, 15.6 ]
      note: 今天越南中南部占婆人的王国，唐朝后来也叫它环王国。
    - name: 黠戛斯
      at: [ 92, 51.5 ]
      note: 住在叶尼塞河上游的部落。840年黠戛斯打败了回纥，回纥人从此离开了蒙古草原。
    - name: 契丹
      at: [ 119, 43.9 ]
      note: 在今天内蒙古东部的西拉木伦河一带放牧，唐朝灭亡后建立了辽朝。
    - name: 室韦
      at: [ 118.6, 51.8 ]
      note: 额尔古纳河和大兴安岭一带的部落。一般认为，蒙古人的祖先就是其中的“蒙兀室韦”。
people:
  taizong:
    name: 唐太宗李世民
    role: 派兵攻打东突厥的唐朝皇帝
  guoziyi:
    name: 郭子仪
    role: 参与收复长安、洛阳的唐军将领
timeline:
  - date: 公元629—630年
    title: 唐击败东突厥
    place: 唐朝北部边境至漠南
    at: [ 110, 41 ]
    figures: [ taizong ]
    story: 唐太宗派李靖等将领出兵，东突厥的颉利可汗被俘。部分草原首领开始承认唐太宗的地位，唐在北方草原的影响因此扩大。
    sources:
      - { title: 剑桥大学出版社｜唐太宗与草原各部, url: https://assets.cambridge.org/97810092/14643/excerpt/9781009214643_excerpt.pdf }
      - { title: 中国文化研究院｜唐太宗, url: https://chiculture.org.hk/sites/mainsite/files/2021-07/0108_tangtaizong_yuanwen_cn.pdf }
  - date: 公元755—763年
    title: 安史之乱
    place: 河北、洛阳与长安
    at: [ 116.4, 39.9 ]
    figures: [ guoziyi ]
    story: 掌握北方军队的安禄山起兵，先后攻下洛阳和长安。唐军后来收复两座都城，叛乱平息。战后，一些地方将领仍掌握军队和财政，朝廷很难再像以前那样管理这些地方。
    sources:
      - { title: 故宫博物院｜郭子仪, url: https://www.dpm.org.cn/lemmas/239706.html }
      - { title: 香港教育局｜安史之乱教学资料, url: https://www.edb.gov.hk/attachment/sc/curriculum-development/kla/pshe/references-and-resources/chinese-history/war4_sc.pdf }
    rank: 5
    hook: 唐朝收回了两座都城，为什么还是失去了对一些地方的控制？
---
唐前期的影响向北和向西扩大。武则天在690年改国号为周，705年恢复唐。后来，安史之乱让朝廷对地方的控制越来越弱。
