---
id: qing
name: 清
dates: 公元1644—1840年
book: 1
song: 宋元明清后，王朝至此完。
seal: 清
color: "#D4A017"
image: 颐和园
hook: 一部宫斗剧，让全中国都学会了“本宫”
stories: [ qianlong, caoxueqin, hongloumeng ]
map:
  box: [ 70, 15, 140, 56 ]
  capitals:
    - { name: 北京, at: &a1 [ 116.4, 39.9 ] }
  states:
    - name: 清
      note: 1820年前后的疆域（大致）
      provinces: [ beijing, tianjin, hebei, shanxi, neimenggu, liaoning, jilin, heilongjiang, shanghai, jiangsu, zhejiang, anhui, fujian, jiangxi, shandong, henan, hubei, hunan, guangdong, guangxi, hainan, chongqing, sichuan, guizhou, yunnan, xizang, shaanxi, gansu, qinghai, ningxia, xinjiang, xianggang, aomen, taiwan ]
      countries: [ MNG ]
      outlines:
        - { outline: [ [ 119.5, 53.6 ], [ 127, 56.3 ], [ 135.5, 55.8 ], [ 141.6, 53.4 ], [ 141.2, 48.4 ], [ 139.2, 46.6 ], [ 136.8, 44.6 ], [ 133.2, 42.6 ], [ 130.4, 42.2 ], [ 126.5, 49.5 ], [ 121.5, 53.4 ] ], abroad: true }
        - { outline: [ [ 73.6, 46.6 ], [ 78.5, 49.3 ], [ 84, 49.6 ], [ 87.3, 49.1 ], [ 85.5, 47 ], [ 83, 47 ], [ 80, 45 ], [ 78.5, 42.6 ], [ 75.5, 42.1 ], [ 73.6, 43.2 ] ], abroad: true }
  routes:
    - name: 乾隆下江南（大致）
      line:
        - *a1
        - [ 117.2, 39.13 ]
        - [ 116.36, 37.44 ]
        - [ 116.59, 35.41 ]
        - [ 119, 33.6 ]
        - [ 119.42, 32.39 ]
        - [ 119.45, 32.2 ]
        - [ 120.62, 31.3 ]
        - [ 120.16, 30.27 ]
  pins:
    - { name: 承德避暑山庄, at: [ 117.93, 40.97 ] }
  neighbours:
    - name: 俄罗斯
      at: [ 100, 54.5 ]
      note: 沙俄一路向东扩张到了黑龙江。1689年中俄签了《尼布楚条约》，划定了东段边界。
    - name: 哈萨克
      at: [ 66, 47 ]
      note: 中亚草原上的哈萨克人，分成大、中、小三个玉兹，乾隆时有的向清朝称臣。
    - name: 浩罕
      at: [ 71.5, 40.6 ]
      note: 中亚费尔干纳盆地的汗国，乾隆时向清朝朝贡，后来常插手新疆的事。
    - name: 朝鲜
      at: [ 127, 38.6 ]
      note: 清朝最重要的藩属国，每年派使者到北京朝贡。
    - name: 日本
      at: [ 138, 36.2 ]
      note: 江户幕府实行“锁国”，只让中国和荷兰的商船到长崎做生意。
    - name: 琉球
      at: [ 127.8, 26.4 ]
      note: 向清朝朝贡的王国，同时又受日本萨摩藩控制，被称为“两属”。
    - name: 越南
      at: [ 105.8, 21.2 ]
      note: 1802年阮福映统一了全国，后来清朝把它的国号定为“越南”。
    - name: 暹罗
      at: [ 100.5, 15.5 ]
      note: 今天的泰国。1782年起是曼谷王朝，一直向清朝朝贡。
    - name: 缅甸
      at: [ 96, 21.5 ]
      note: 1765年到1769年，清朝和缅甸打了四年仗，最后议和。
    - name: 南掌
      at: [ 102.5, 19.8 ]
      note: 今天的老挝，清朝时叫南掌，也向清朝朝贡。
    - name: 廓尔喀
      at: [ 84.5, 28.2 ]
      note: 今天的尼泊尔。1791年廓尔喀入侵西藏，第二年清军翻过喜马拉雅山把它打败了。
    - name: 印度
      at: [ 79, 23 ]
      note: 莫卧儿帝国慢慢衰落，英国东印度公司一步步控制了印度，后来把鸦片运到中国来卖。
    - name: 阿富汗
      at: [ 66, 33.5 ]
      note: 1747年建立的杜兰尼王朝。乾隆时叫“爱乌罕”，曾派使者到北京。
people:
  kangxi:
    name: 康熙
    role: 下令撤藩，并派施琅攻打郑氏政权的清朝皇帝
  qianlong:
    name: 乾隆
    role: 下令向准噶尔和天山南部出兵的清朝皇帝
timeline:
  - date: 公元1673—1683年
    title: 三藩之乱与台湾政局改变
    place: 云南等南方地区、福建沿海与台湾
    at: [ 102.7, 25.04 ]
    figures: [ kangxi ]
    story: 康熙决定撤掉南方几个拥有军队的藩王，吴三桂等人起兵反抗。清军到1681年平定三藩。1683年，清军在澎湖打败郑氏军队，郑氏投降，台湾随后由清朝设府管理。
    sources:
      - { title: 故宫博物院｜康熙年表, url: https://www.dpm.org.cn/court/lineage/226256.html }
      - { title: 台北故宫博物院｜清初施琅奏疏与台湾政策, url: https://www.npm.gov.tw/NewChineseArtDownload.ashx?bid=2856 }
  - date: 公元1755—1759年
    title: 清军进入天山南北
    place: 伊犁与塔里木盆地
    at: [ 81.3, 43.9 ]
    figures: [ qianlong ]
    story: 准噶尔内部争权时，乾隆派清军西进。准噶尔政权灭亡，战争和疾病让当地人口大量减少。清军随后控制天山南部的主要绿洲，清朝的控制范围向西扩大。
    sources:
      - { title: 中国国家博物馆｜准噶尔战争, url: https://www.chnmuseum.cn/yj/xscg/xslw/201812/t20181224_33271.shtml }
      - { title: 神户大学｜清朝在天山南北的扩张, url: https://da.lib.kobe-u.ac.jp/da/kernel/81009892/81009892.pdf }
---
清朝在1636年定国号，1644年入关并定都北京。康熙和乾隆时期，清巩固南方，并向海上和西北扩展。19世纪，鸦片走私、列强争取更多通商权和国内战争，先后改变了清朝对各地的控制。
