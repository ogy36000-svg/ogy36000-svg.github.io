export const title='特种纸与包装防伪研究工作台';
export const labels={tech:'技术',case:'案例',road:'学习任务',lab:'实验计划',source:'资料'};
export const statuses=['未开始','进行中','待核验','待补充','待试验','已完成'];
export const categories=['纸币防伪','特种纸','烟酒包装','印刷工艺','材料与设备','质量检测','案例国家与品牌'];
export const stages=['入门认知','资料核验','对比评估','打样试验','复盘归档'];
const sources={
 ecb:'https://www.ecb.europa.eu/euro/banknotes/production/html/index.en.html',
 eu:'https://health.ec.europa.eu/tobacco/product-regulation/systems-tobacco-traceability-and-security-features_en',
 uk:'https://www.gov.uk/guidance/security-features-for-tobacco-track-and-trace',
 ca:'https://www.canada.ca/en/revenue-agency/services/tax/technical-information/excise-duty/excise-stamps-information-consumers.html',
 maotai:'https://www.ctaac.org/details/31',
 paper:'https://specialpapers.fedrigoni.com/wp-content/uploads/2021/09/MATERICA-5.pdf',
 gs1:'https://support.gs1.org/support/solutions/articles/43000734152-how-can-i-measure-the-quality-of-my-printed-barcodes-',
 crt:'https://www.crt.org.mx/organismo-de-certificacion/',
 guala:'https://www.gualaclosures.com/',
};
const cash=[
 ['us','美国','USD','美国货币教育项目','100 美元（2013 年版式）','倾斜观察蓝色动态安全带，官方页面附有局部图解。','https://www.uscurrency.gov/denominations/100','https://www.uscurrency.gov/educational-materials/training-course/security','https://www.uscurrency.gov/sites/default/files/styles/unscaled/public/denominations/hundred2013_securityribbon.jpg.jpg?itok=bLEZDI9h'],
 ['jp','日本','JPY','日本银行','2024 年版 10,000 日元','对照触感印刷、水印与倾斜可见的立体全息特征。','https://www.boj.or.jp/en/note_tfjgs/note/n_note/security.htm'],
 ['gb','英国','GBP','英格兰银行','聚合物 20 英镑','对比透明窗口和箔片的观察条件。','https://www.bankofengland.co.uk/banknotes/polymer-20-pound-note?sf179844720=1'],
 ['ca','加拿大','CAD','加拿大银行','竖版 20 加元设计资料','对照设计页的凸起油墨与聚合物透明区。实际发行及样品流通情况待确认。','https://www.bankofcanada.ca/banknotes/vertical-20-note-security-features/'],
 ['au','澳大利亚','AUD','澳大利亚储备银行','新版 50 澳元','官方图册标示贯通透明窗和倾斜时可见的动态表现。','https://brs.banknotes.rba.gov.au/assets/pdf/ngb50-security-features-flyer.pdf'],
 ['ch','瑞士','CHF','瑞士国家银行','第九系列 100 瑞郎','观察安全条随观看角度变化的效果。','https://www.snb.ch/en/the-snb/mandates-goals/cash/series-9'],
 ['cn','中国大陆','CNY','中国人民银行','2019 年版第五套人民币 50 元','公告列出光变面额数字和动感开窗安全线。','https://www.pbc.gov.cn/rmyh/2019rmb/RMB2019.pdf'],
 ['hk','中国香港','HKD','香港金融管理局','2018 系列港钞','按发钞银行和面额核对图例，记录时应注明银行与版别。','https://www.hkma.gov.hk/eng/key-functions/money/hong-kong-currency/notes/design-and-security-features-of-currency-notes/'],
 ['tw','中国台湾','TWD','中央银行','新台币 1,000 元券','官方图解可作为防伪特征识别清单的入口。','https://www.cbc.gov.tw/tw/public/Attachment/9531157771.PDF'],
 ['kr','韩国','KRW','韩国银行','50,000 韩元券','官方版别页列出全息条、水印及触感印刷。','https://www.bok.or.kr/eng/main/contents.do?menuNo=400172','','https://www.bok.or.kr/static/eng/img/cts/old/five_1swf.jpg'],
 ['sg','新加坡','SGD','新加坡金融管理局','肖像系列新加坡元','官方索引用于定位版别。不同面额的基材与特征待逐一确认。','https://www.mas.gov.sg/currency/circulation-currency/circulation-currency-notes'],
 ['nz','新西兰','NZD','新西兰储备银行','Brighter Money 50 新西兰元','公开鉴别视频演示全息窗口与倾斜观察方式。','https://www.rbnz.govt.nz/money-and-cash/banknotes-and-coins/how-to-spot-a-fake-banknote-or-coin','https://www.rbnz.govt.nz/money-and-cash/banknotes-and-coins/how-to-spot-a-fake-banknote-or-coin'],
 ['np','尼泊尔','NPR','尼泊尔央行','1,000 尼泊尔卢比','官方图解介绍杜鹃花水印、触感印刷和安全线。','https://www.nrb.org.np/banknotes-security-features/'],
 ['id','印度尼西亚','IDR','印度尼西亚银行','2022 年版印尼盾系列','官方通告可确认发行系列，逐面额特征待补充。','https://www.bi.go.id/en/publikasi/ruang-media/news-release/Pages/sp_2421922.aspx'],
 ['in','印度','INR','印度储备银行','圣雄甘地系列公开鉴别资料','官方资料列有水印和安全线，汇总前应区分面额与版本。','https://www.rbi.org.in/commonman/English/Currency/scripts/Sec_fea_Rs20.html'],
 ['my','马来西亚','MYR','马来西亚国家银行','50 林吉特','以官方页面核对票面和公开防伪项目。','https://www.bnm.gov.my/-/currency/banknotes/rm50'],
 ['th','泰国','THB','泰国银行','第 16 系列 1,000 泰铢','历史发行资料介绍透光水印等辨识特征。','https://www.bot.or.th/content/dam/bot/documents/en/news-and-media/news-pdf/2015/n4158e.pdf'],
 ['za','南非','ZAR','南非储备银行','升级版南非兰特系列','先以发行机构的升级版介绍定位具体面额。','https://resbank.co.za/en/home/what-we-do/banknotes-and-coin'],
 ['br','巴西','BRL','巴西中央银行','第二系列 100 雷亚尔','官方鉴别资料介绍水印、隐藏数字与高面额全息条。','https://www.bcb.gov.br/cedulasemoedas/cedulassuspeitas/https%3A/www3.bcb.gov.br/mec-circulante'],
 ['mx','墨西哥','MXN','墨西哥银行','G 系列 500 墨西哥比索','官方海报标注动感条、光变面额、水印与触感特征。','https://www.banxico.org.mx/billetes-y-monedas/d/%7BC554C63B-0316-EF4B-8F4D-319380C6BD97%7D.pdf'],
 ['cl','智利','CLP','智利中央银行','20,000 智利比索','面额页按观察、倾斜和触摸组织鉴别信息。','https://www.bcentral.cl/contenido/-/details/informacion-billetes-de-20-mil'],
 ['de','德国','EUR','德国联邦银行','欧罗巴系列 20 欧元','欧元区共用版别的德国鉴别资料，以摸、看、倾斜为顺序。','https://www.bundesbank.de/en/tasks/cash-management/counterfeit-money/counterfeit-detection'],
 ['pl','波兰','PLN','波兰国家银行','100 兹罗提','官方图解并列展示透光可见的肖像水印和面额水印。','https://static.nbp.pl/strony/bezpiecznepieniadze/100.html'],
 ['cz','捷克','CZK','捷克国家银行','2007 版 2,000 捷克克朗','官方详图区分水印、微缩文字、彩色纤维和安全条。','https://www.cnb.cz/cs/bankovky-a-mince/bankovky/ochranne-prvky-2000-kc/'],
 ['se','瑞典','SEK','瑞典央行','100 瑞典克朗','央行页面展示倾斜时变化的安全条和变色图案。','https://www.riksbank.se/en-gb/payments--cash/notes--coins/notes/valid-banknotes/100-krona-banknote/'],
 ['no','挪威','NOK','挪威央行','第八系列 100 挪威克朗','官方图文列出透光、倾斜与触摸下可核对的特征。','https://www.norges-bank.no/en/topics/notes-and-coins/legal-tender-notes-coins/100-krone-note/','https://www.norges-bank.no/en/topics/notes-and-coins/legal-tender-notes-coins/100-krone-note/'],
 ['il','以色列','ILS','以色列银行','第二系列 100 新谢克尔','历史系列样本，需与后续系列分开建档。','https://boi.org.il/en/economic-roles/banknotes-and-coins/second-series-nis/'],
];
const pack=[
 ['eu-tobacco','欧盟','欧洲委员会','烟草包装追溯与安全特征','烟盒','监管机构分别介绍单位包装识别码及安全特征。','烟酒包装',sources.eu,'各市场的适用范围及配套要求待确认。'],
 ['gb-tobacco','英国','HMRC','烟草包装安全标签','烟盒','官方指引列出包装安全标签特征类别。','烟酒包装',sources.uk,'进一步核对大不列颠与北爱尔兰的适用条件。'],
 ['ca-tobacco','加拿大','加拿大税务局','烟草消费税票','烟盒','税务局提供消费者识别税票的公开指南。','烟酒包装',sources.ca,'按产品类别与辖区核对。'],
 ['cn-maotai','中国大陆','贵州茅台','飞天茅台酒瓶口 RFID 溯源','酒瓶与瓶盖','行业协会介绍瓶口胶帽中的 RFID 标签；具体批次与实物待确认。','烟酒包装',sources.maotai,'以授权样品及公开查询方式记录。'],
 ['mx-crt','墨西哥','龙舌兰酒监管委员会','龙舌兰酒瓶标与生产者登记号','酒瓶与瓶盖','认证机构介绍瓶标、NOM 标识与授权生产者登记信息。','烟酒包装',sources.crt,'品牌及批次实际情况待确认。'],
 ['it-cap','意大利','Guala Closures','烈酒瓶盖供应商方案','酒瓶与瓶盖','供应商公开介绍瓶盖产品，具体型号、报价和开封表现待确认。','材料与设备',sources.guala],
 ['it-paper','意大利','Fedrigoni','Materica 非涂布纸与纸板','通用纸样','供应商规格表含定量、粗糙度、挺度和纸纹方向。','特种纸',sources.paper],
];
const technologies=[
 ['watermark','透光水印',0,'欧盟','纸币','纸页局部透光差异形成明暗特征。','对照发行机构图例记录透光与反射光下的观察差异。','透射光台与合法样品',sources.ecb,'需专业机构评估','待核验'],
 ['optical','光变视觉特征',0,'中国大陆','纸币','标记随观察角度呈现不同视觉效果。','记录样本的光源与观察角度。','可调角支架与相机',cash[6][6],'需专业机构评估','待核验'],
 ['paper','非涂布特种纸与触感',1,'意大利','礼盒','纤维与表面状态影响图文呈现及后加工表现。','用同版图稿对照不同纸样的印刷、折线与表面效果。','测厚仪、称量设备、纸样册',sources.paper,'可自行评估','待补充'],
 ['seal','一次性启封标签',2,'','酒盒','首次开启后出现留痕或材料破坏。','使用无品牌纸盒对比纸面、启封留痕与误损。','授权封签、空白纸盒、相机','','需供应商打样','待试验'],
 ['qr','序列化二维码与追溯',3,'','标签与封签','单件标识关联查询记录，支持查询生产与流转信息。','用自有测试数据记录赋码、读取与异常提示。','可变数据印刷设备、验证仪、追溯系统',sources.eu,'需供应商打样','进行中'],
 ['rfid','RFID 标签与瓶口溯源',4,'中国大陆','酒瓶与瓶盖','无线标签承载可关联的单品标识。','以授权样品观察金属、液体和摆放对读取的影响。','配套读写器或兼容移动设备',sources.maotai,'需供应商打样','待核验'],
 ['qc','二维条码印刷质量验证',5,'','标签与封签','校准验证仪测量条码印刷质量。','对照同批样品覆膜与磨损前后的报告。','符合适用要求的条码验证仪',sources.gs1,'需供应商打样','待试验'],
 ['stamp','烟盒税票与安全标签',6,'加拿大','烟盒','监管标识与公开查验资料构成一条辨识线索。','记录税务用途、辖区、版别与公开辨识方式。','公开指南与合规样品',sources.ca,'需专业机构评估','待核验'],
 ['emboss','压凹凸与纸面表现',3,'','礼盒','纸面起伏提供触感与侧光可见特征。','用自有图案在空白纸样对照耐磨和折线外观。','纸样及压纹供应商','','需供应商打样','未开始'],
];
export const seeds=[
 ...technologies.map(([id,name,c,country,packaging,principle,process,equipment,refs,feasible,status])=>({
  kind:'tech',id:'tech-'+id,name,category:categories[c],country,packaging,principle,process,equipment,refs,feasible,status,maturity:'已商用',
  stage:status==='待试验'?stages[3]:status==='待核验'?stages[1]:stages[0],
 })),
 ...cash.map(([id,country,code,brand,name,scenario,refs,video,detailImage])=>({
  kind:'case',id:'case-'+id,country,code,brand,name,scenario,refs,video,detailImage,detailLink:refs,category:categories[0],packaging:'纸币',status:'待核验',stage:stages[1],
  compliance:'查阅发行机构的图像使用与复制要求。打样使用独立图案和空白纸样。',
 })),
 ...pack.map(([id,country,brand,name,packaging,scenario,category,refs,compliance])=>({
  kind:'case',id:'case-'+id,country,brand,name,packaging,scenario,category,refs,detailLink:refs,compliance,status:'待核验',stage:stages[1],
 })),
 ...[
  ['terms','建立鉴别方法与材料术语表','记录透光、侧光、倾斜、触摸、扫码五种查验方法。','进行中','按方法记录可观察现象与对应来源。'],
  ['evidence','核验案例版本与供应商资料','核对实物版别、品牌、批次、原始出处及图片许可。','待核验','带证据链接的案例卡片。'],
  ['compare','建立同盒型技术对比','统一批量、报价口径、目标盒型和验收条件。','未开始','至少两项候选技术的对比表。'],
  ['sample','开展空白包装打样','记录试样、对照组、观察条件与实测结果。','待试验','样品照片与打样记录。'],
  ['archive','归档证据与未解决问题','记录结论适用范围和可复测条件。','未开始','带样品编号的阶段报告。'],
 ].map(([id,name,steps,status,result],i)=>({kind:'road',id:'road-'+id,name,steps,status,result,stage:stages[i]})),
 {kind:'lab',id:'lab-seal',name:'酒盒封签启封留痕对照',goal:'比较哑粉纸与纹理纸的开启留痕。',sample:'空白盒、授权商用封签。',variables:'纸面、储存环境、封签规格。逐项改变。',steps:'拍摄开启前后现象，记录留痕可辨性与误破损。',criteria:'记录是否能识别首次开启，验收阈值待确认。',status:'待试验',stage:stages[3]},
 {kind:'lab',id:'lab-barcode',name:'纸面和覆膜对二维条码的影响',goal:'用自有测试码评估纸面与覆膜读码差异。',sample:'自有测试码、纸样和校准验证仪。',variables:'纸张、覆膜、磨损程度。',steps:'按批次比较覆膜前后及磨损后的验证报告。',criteria:'验证等级与样本数量待确认。',status:'未开始',stage:stages[3]},
 ...[
  ['ecb','欧洲央行｜纸币生产与纸基特征','发行机构','欧盟',0,sources.ecb],
  ['us','美国货币教育项目｜公开鉴别课程','教程／课程','美国',0,cash[0][7]],
  ['nz','新西兰储备银行｜纸币鉴别视频','教程／课程','新西兰',0,cash[11][7]],
  ['eu','欧盟委员会｜烟草追溯与安全特征','监管机构','欧盟',2,sources.eu],
  ['uk','英国 HMRC｜烟草包装安全指引','监管机构','英国',2,sources.uk],
  ['paper','Fedrigoni｜Materica 数据表','供应商','意大利',1,sources.paper],
  ['gs1','GS1｜印刷条码质量验证','标准组织','',5,sources.gs1],
 ].map(([id,name,sourceType,country,c,refs])=>({kind:'source',id:'source-'+id,name,sourceType,country,category:categories[c],refs,status:'待核验'})),
];
