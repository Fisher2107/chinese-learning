---
id: east-han
name: 东汉
dates: 公元25—220年
book: 1
song: 春秋和战国，一统秦两汉。
seal: 东汉
color: "#A93226"
image: 铜奔马
hook: 一个太监改进了纸，改变了世界
map:
  box: [ 72, 17, 128, 46 ]
  capitals:
    - { name: 洛阳, at: &a1 [ 112.45, 34.62 ] }
  states:
    - name: 汉
      provinces: [ shaanxi, ningxia, shanxi, hebei, beijing, tianjin, shandong, henan, hubei, hunan, jiangxi, anhui, jiangsu, shanghai, zhejiang, fujian, guangdong, guangxi, hainan, chongqing, liaoning, xianggang, aomen, gansu, guizhou ]
      cities: [ chengdu, nanchong, dazhou, yibin, mianyang, luzhou, guangan, deyang, neijiang, bazhong, suining, leshan, meishan, zigong, ziyang, guangyuan, yaan, huhehaote, baotou, eerduosi, bayannaoer, wulanchabu, wuhai, kunming, qujing, yuxi, chuxiong, zhaotong, honghe, dali, baoshan ]
      outlines:
        - { outline: [ [ 124.1, 40.1 ], [ 126.6, 40.5 ], [ 128.3, 39.6 ], [ 127.2, 38.5 ], [ 125, 37.8 ], [ 124.2, 38.7 ] ], abroad: true }
        - { outline: [ [ 102.5, 22.8 ], [ 106.6, 22.95 ], [ 108.1, 21.5 ], [ 106.8, 19.9 ], [ 105.8, 18.4 ], [ 104.4, 18.9 ], [ 103.1, 20.6 ], [ 102.1, 21.9 ] ], abroad: true }
    - { name: 西域, note: 班超让西域各国重新归附汉朝, provinces: [ xinjiang ] }
    - { name: 鲜卑, countries: [ MNG ], cities: [ xilinguole, hulunbeier ] }
  neighbours:
    - name: 乌孙
      at: [ 77, 43.4 ]
      note: 天山北边、伊犁河一带的游牧国家。
    - name: 贵霜
      at: [ 69, 35.5 ]
      note: 大月氏人建立的大帝国，在今天的阿富汗、巴基斯坦和印度北部。佛教就是经过这里传到中国的。
    - name: 天竺
      at: [ 79, 23 ]
      note: 今天的印度。东汉时佛教传进中国，洛阳建起了白马寺。
    - name: 安息
      at: [ 55, 34 ]
      note: 今天的伊朗一带。东汉的甘英想去大秦（罗马），走到海边被安息人劝了回来。
    - name: 羌
      at: [ 92, 34 ]
      note: 青藏高原上的羌人。东汉和羌人打了几十年仗，花了很多钱，国力因此变弱。
    - name: 高句丽
      at: [ 126.3, 41.6 ]
      note: 东北和朝鲜半岛北部的国家，越来越强大。
    - name: 夫余
      at: [ 125.3, 44.5 ]
      note: 今天吉林一带的国家，和东汉关系不错，常派使者到洛阳。
    - name: 三韩
      at: [ 127.8, 36 ]
      note: 朝鲜半岛南部的马韩、辰韩、弁韩，合称三韩。
    - name: 倭
      at: [ 131, 33.3 ]
      note: 今天的日本。公元57年，光武帝送给倭奴国国王一枚金印，1784年在日本福冈出土。
people:
  liuxiu:
    name: 刘秀
    role: 建立东汉并主持统一的汉光武帝
  caocao:
    name: 曹操
    role: 控制北方并领军南下的一方首领
  sunquan:
    name: 孙权
    role: 决定与刘备联合，派军抵抗曹操
  liubei:
    name: 刘备
    role: 与孙权结盟抗曹的一方首领
  zhouyu:
    name: 周瑜
    role: 受孙权派遣，在赤壁指挥孙军
timeline:
  - date: 公元25—36年
    title: 刘秀建东汉、统一各地
    place: 洛阳至今四川一带
    at: *a1
    figures: [ liuxiu ]
    story: 新朝灭亡后，各地有自己的武装和首领。刘秀称帝并定都洛阳，此后陆续击败各地对手。到36年，四川的公孙述兵败，东汉基本完成统一。
    sources:
      - { title: 《后汉书·光武帝纪》, url: https://www.shidianguji.com/book/HY2111/chapter/1krcayme00x7q }
      - { title: 中央纪委国家监委网站｜东汉建立与统一, url: https://m.ccdi.gov.cn/content/41/a8/57067.html }
  - date: 公元208年
    title: 赤壁之战
    place: 长江中游赤壁（今湖北境内，具体地点有争议）
    at: [ 113.9, 29.72 ]
    figures: [ caocao, sunquan, liubei, zhouyu ]
    story: 曹操控制北方后南下，孙权和刘备联合反抗。周瑜率孙权的部队与刘备一方合作，击退曹军。曹操退回北方，孙、刘两方得以在南方继续发展，为后来的三国局面打下基础。
    sources:
      - { title: 澳大利亚国立大学研究库｜赤壁与孙权, url: https://openresearch-repository.anu.edu.au/server/api/core/bitstreams/d476f712-37d8-4366-ab10-3d98d017a9ff/content }
      - { title: 博睿学术出版社｜208年的赤壁, url: https://brill.com/previewpdf/book/9789004188303/Bej.9789004185227.i-554_008.xml }
    rank: 1
    hook: 《三国演义》把赤壁写得很热闹。回到历史，曹操为什么没能把南北一起统一？
---
刘秀在战乱后重建汉朝，把都城设在洛阳。到了东汉末年，朝廷失去对许多地区的控制，地方将领在黄河和长江流域争夺地盘。
