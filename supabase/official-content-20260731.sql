-- 首批权威公开资料。正文为平台摘要，source_url/file_url 指向原始发布机构。

update public.content_items
set
  is_published = false,
  review_status = 'draft',
  status = coalesce(status, '历史演示数据')
where source_url is null;

insert into public.content_items (
  type, slug, title, summary, content, category, status, price,
  image_url, file_url, source_url, keywords, published_at,
  sort_order, is_published, review_status
)
values
(
  'regulation',
  'ccar-139b-2025',
  '《运输机场运行安全管理规定》（CCAR-139B）',
  '交通运输部令2025年第5号，自2026年7月1日起施行，系统规定运输机场运行安全责任和鸟击及动物侵入防范要求。',
  '新版《运输机场运行安全管理规定》于2025年11月公布，自2026年7月1日起施行。规定将机场运营人、航空运输企业、空中交通管理机构等单位纳入协同运行安全责任体系。

鸟击及动物侵入防范部分要求机场建立协调机制，配备与生态环境、保障模式和运行量相适应的人员及设施设备，制定并落实防范方案。

机场还需持续开展生态环境调研和鸟情分析，掌握鸟类种类、数量、空间分布和活动规律，结合风险状况采取针对性治理措施。平台仅提供信息索引，具体执行以民航局正式文件为准。',
  '民航规章',
  '现行有效（2026-07-01施行）',
  '公开资料',
  null,
  'https://www.caac.gov.cn/XXGK/XXGK/MHGZ/202512/P020251201579890911902.pdf',
  'https://www.caac.gov.cn/PHONE/XXGK_17/XXGK/MHGZ/202512/t20251201_229272.html',
  array['CCAR-139B','运输机场','运行安全','鸟击防范','动物侵入'],
  '2025-11-05',
  1,
  true,
  'published'
),
(
  'regulation',
  'airport-wildlife-plan-template-2024',
  '《运输机场鸟击及动物侵入防范方案（范本）》',
  '民航局机场司发布的方案编写范本，覆盖风险目标、生态调研、危险源管控、巡视驱除和事件报告等环节。',
  '该范本由民航局机场司于2024年发布，用于指导运输机场规范编制鸟击及动物侵入防范方案。

内容框架包括安全目标、组织机构、生态环境调研及治理、资源配置、危险源识别与管控、危险鸟种防范、巡视驱除、信息管理、撞击事件确认与报告以及年度评估。

机场可结合自身生态环境、跑道构型、运行量和历史鸟击记录，对范本内容进行本地化。使用时应同步核对现行规章和民航局最新要求。',
  '咨询通告',
  '有效',
  '公开资料',
  null,
  'https://www.caac.gov.cn/XXGK/XXGK/GFXWJ/202405/P020240521500915855531.pdf',
  'https://www.caac.gov.cn/PHONE/XXGK_17/XXGK/GFXWJ/202405/t20240521_224231.html',
  array['方案范本','生态环境调研','巡视驱鸟','风险评估'],
  '2024-05-07',
  2,
  true,
  'published'
),
(
  'regulation',
  'airport-wildlife-management-2022',
  '《运输机场鸟击及动物侵入防范管理办法》',
  '规范运输机场鸟击及动物侵入防范体系、人员配置、生态治理、信息报告和持续改进。',
  '民航局于2022年发布本办法，适用于运输机场及军民合用机场民用部分的鸟击和动物侵入防范管理。

办法强调采取综合措施并持续完善防范体系，鼓励应用新技术；要求机场明确责任部门和专业人员，建立生态环境调研、鸟情巡视、驱除、信息分析、物种鉴定和事件报告制度。

实际工作中应将本办法与现行《运输机场运行安全管理规定》及机场自身防范方案配套使用。',
  '规范性文件',
  '现行参考',
  '公开资料',
  null,
  'https://www.caac.gov.cn/PHONE/XXGK_17/XXGK/GFXWJ/202201/P020220209322797315356.pdf',
  'https://www.caac.gov.cn/PHONE/XXGK_17/XXGK/GFXWJ/202201/P020220209322797315356.pdf',
  array['管理办法','鸟击','动物侵入','生态治理'],
  '2022-01-13',
  3,
  true,
  'published'
),
(
  'regulation',
  'dangerous-bird-species-catalogue-2022',
  '《运输机场鸟击航空器防范危险鸟种目录》',
  '按照鸟种体重和集群活动划分危险程度，为机场物种风险评价和精准资源投放提供参考。',
  '目录将鸟种按体重划分为不同危险等级，并对鸟群集群活动的风险升级作出说明。

机场不能只按单只鸟的体重判断风险，还应结合生态调研、日常巡视、历史鸟击记录和残留物鉴定结果，综合评价本场及周边活动鸟种的风险。

该目录适合用于建立重点危险鸟种清单、“一鸟一策”和季节性动态防范措施。',
  '技术目录',
  '现行参考',
  '公开资料',
  null,
  'https://www.caac.gov.cn/XXGK/XXGK/GFXWJ/202205/P020220523403364558208.pdf',
  'https://www.caac.gov.cn/XXGK/XXGK/GFXWJ/202205/P020220523403364558208.pdf',
  array['危险鸟种','风险分级','鸟群','物种鉴定'],
  '2022-05-23',
  4,
  true,
  'published'
),
(
  'regulation',
  'wildlife-protection-law-2022',
  '《中华人民共和国野生动物保护法》',
  '2022年修订，自2023年5月1日起施行，为机场鸟击防范中的野生动物保护和依法处置提供上位法依据。',
  '修订后的《中华人民共和国野生动物保护法》自2023年5月1日起施行。

机场开展生态环境治理、鸟类驱离、鸟巢处置、物种鉴定以及与地方林草部门协同时，应当依法兼顾航空运行安全与野生动物保护。

涉及国家重点保护野生动物或依法需要审批的措施，应咨询当地主管部门并履行相应程序。',
  '国家法律',
  '现行有效',
  '公开资料',
  null,
  null,
  'https://www.npc.gov.cn/c2/c30834/202212/t20221230_321016.html',
  array['野生动物保护法','生态保护','依法处置'],
  '2022-12-30',
  5,
  true,
  'published'
),
(
  'news',
  'xian-one-bird-one-plan-2026',
  '陕西监管局指导西安机场加强“一鸟一策”动态管理',
  '西安机场根据迁徙预报、残留物鉴定和重点鸟种活动，动态优化“一鸟一策”与“一类一策”。',
  '民航陕西监管局2026年6月指导西安机场完善鸟击防范动态管理。

工作重点包括每周开展周边生态环境调研和鸟情观察，根据迁徙预报动态调整措施；依据鸟击残留物鉴定结果提升相关鸟种防控等级；针对柳莺迁徙期和环颈雉等重点鸟种制定专项策略。

该实践体现了鸟防工作从固定方案向数据驱动、物种分级和季节动态调整转变。',
  '行业动态',
  '最新发布',
  null,
  null,
  null,
  'https://www.caac.gov.cn/local/XBGLJ/XB_XXGK/XB_GZDT/202606/t20260618_231115.html',
  array['西安机场','一鸟一策','柳莺','环颈雉','动态管理'],
  '2026-06-18',
  1,
  true,
  'published'
),
(
  'news',
  'changchun-special-inspection-2026',
  '吉林监管局对长春机场鸟击防范工作进行专项检查',
  '检查覆盖残留物鉴定、危险鸟种研判、生态治理、设备运维、植被管控和地方协同。',
  '2026年6月，吉林监管局对长春机场开展鸟击防范专项检查。

检查内容包括鸟击残留物鉴定分析、危险鸟种和热点时空区域研判、季节驱鸟方案、鸟情数据平台记录、飞行区及邻近区生态治理、设备运维和植被管控。

监管要求强调从经验驱动转向数据精准防控，并通过地方联动、源头生态治理和软硬件协同提升综合防范能力。',
  '监管动态',
  '最新发布',
  null,
  null,
  null,
  'https://db.caac.gov.cn/DB_XXGK/DB_GZDT/202606/t20260611_231017.html',
  array['长春机场','专项检查','残留物鉴定','数据精准防控'],
  '2026-06-05',
  2,
  true,
  'published'
),
(
  'news',
  'yunnan-spring-migration-2026',
  '云南监管局深入开展春季候鸟迁徙风险防范工作',
  '围绕迁徙态势、重点鸟类路线和新跑道投运风险，组织突击抽查与辖区总体研判。',
  '云南监管局在2026年春季候鸟迁徙关键期组织开展鸟防监管。

工作覆盖迁徙季鸟情研判、针对性措施落实、飞行区及周边生态环境整治、地方政府协同、除草碾压、残留物鉴定以及新跑道投运前的人员培训和设备布局。

对机场而言，迁徙期防范需要把区域预报、本场观测和运行变化结合起来，形成持续更新的风险图谱。',
  '迁徙期预警',
  '最新发布',
  null,
  null,
  null,
  'https://www.caac.gov.cn/big5/xn.caac.gov.cn/XN_XXGK/XN_AQGL/202604/t20260408_230498.html',
  array['云南','春季迁徙','候鸟','风险研判'],
  '2026-04-08',
  3,
  true,
  'published'
),
(
  'report',
  'faa-wildlife-strikes-1990-2024',
  '美国民用航空器野生动物撞击报告（1990—2024）',
  'FAA国家野生动物撞击数据库第31号系列报告，汇总1990至2024年美国民航野生动物撞击数据。',
  '报告由美国联邦航空管理局与美国农业部相关机构发布，基于国家野生动物撞击数据库梳理长期趋势。

资料可用于了解撞击报告数量、物种构成、航空器损伤、运行阶段和机场风险管理等国际实践。

不同国家的报告制度和运行环境存在差异，使用其中数据进行国内机场比较时应说明统计口径。',
  '国际公开报告',
  '公开发布',
  '免费公开',
  null,
  null,
  'https://www.faa.gov/airports/airport_safety/wildlife/wildlife-strike-report-1990-2024',
  array['FAA','野生动物撞击','统计报告','1990-2024'],
  '2025-06-01',
  1,
  true,
  'published'
),
(
  'report',
  'icao-apac-whm-2025',
  'ICAO亚太野生动物危害管理工作组第七次会议报告',
  '汇集亚太地区机场野生动物危害管理、生态治理、驱离措施和风险评估实践。',
  'ICAO亚太地区工作组会议报告收录多个国家和机场的野生动物危害管理实践。

案例关注机场内外环境治理、植被和废弃物管理、围界防护、主动驱离设备以及重点物种差异化措施。

报告适合作为国际经验参考。具体设备或措施在国内使用前，应结合中国法规、机场运行条件和生态影响开展论证。',
  'ICAO亚太资料',
  '公开发布',
  '免费公开',
  null,
  'https://www.icao.int/sites/default/files/APAC/Meetings/2025/2025%20APWHMWG7/1-Report/-Final-Report-of-AP-WHM-WG-7.pdf',
  'https://www.icao.int/sites/default/files/APAC/Meetings/2025/2025%20APWHMWG7/1-Report/-Final-Report-of-AP-WHM-WG-7.pdf',
  array['ICAO','亚太','野生动物危害管理','机场生态'],
  '2025-05-09',
  2,
  true,
  'published'
),
(
  'device',
  'bird-detection-radar',
  '机场鸟情探测雷达',
  '用于连续监测鸟群位置、航迹、高度和活动趋势，为重点时空风险研判提供数据支持。',
  '鸟情探测雷达适合承担较大范围连续监测任务，可与人工巡视、视频识别和历史鸟情数据结合。

设备选型应重点比较探测距离、低空小目标识别能力、航迹稳定性、虚警控制、数据接口、环境适应性和售后维护。

雷达不能替代生态调研和现场驱离，应作为综合鸟防体系中的感知设备使用。实际配置与价格需要根据机场范围和接口需求询价。',
  '监测设备',
  '方案选型',
  '按项目询价',
  null,
  null,
  'https://www.caac.gov.cn/PHONE/XXGK_17/XXGK/GFXWJ/202201/P020220209322797315356.pdf',
  array['鸟情雷达','轨迹监测','低空目标','风险预警'],
  '2026-07-31',
  1,
  true,
  'published'
),
(
  'device',
  'intelligent-visual-monitoring',
  '智能视频鸟情识别系统',
  '通过可见光或热成像视频辅助识别鸟类活动，适用于重点区域值守和鸟情事件回溯。',
  '智能视频系统可用于跑道端、草地、水体、围界等重点区域的持续观察。

选型时应关注夜间与逆光性能、小目标识别距离、物种识别准确率、告警延迟、数据留存、隐私合规和与现有平台的兼容性。

自动识别结果应由专业人员复核，并通过持续标注本场鸟种数据改善模型效果。',
  '监测设备',
  '方案选型',
  '按项目询价',
  null,
  null,
  'https://www.caac.gov.cn/PHONE/XXGK_17/XXGK/GFXWJ/202405/P020240521500915855531.pdf',
  array['视频识别','热成像','鸟情监测','智能告警'],
  '2026-07-31',
  2,
  true,
  'published'
),
(
  'device',
  'integrated-bird-deterrent-system',
  '综合驱鸟设备联动系统',
  '将声学、光学和现场处置设备纳入统一策略，依据鸟种、时段和区域动态组合使用。',
  '单一驱离手段长期重复使用可能出现适应性下降。综合联动系统的价值在于按鸟种、区域、天气和运行阶段调整策略。

选型应关注设备安全边界、机场运行协调、策略编排、人工确认、日志记录和效果评估，避免将设备数量等同于防范效果。

涉及强光、声响、弹药或其他特殊设备时，应严格遵守机场运行、治安和生态保护相关规定。',
  '驱离设备',
  '方案选型',
  '按项目询价',
  null,
  null,
  'https://www.caac.gov.cn/PHONE/XXGK_17/XXGK/GFXWJ/202201/P020220209322797315356.pdf',
  array['综合驱鸟','设备联动','效果评估','动态策略'],
  '2026-07-31',
  3,
  true,
  'published'
)
on conflict (slug) do update
set
  title = excluded.title,
  summary = excluded.summary,
  content = excluded.content,
  category = excluded.category,
  status = excluded.status,
  price = excluded.price,
  image_url = excluded.image_url,
  file_url = excluded.file_url,
  source_url = excluded.source_url,
  keywords = excluded.keywords,
  published_at = excluded.published_at,
  sort_order = excluded.sort_order,
  is_published = excluded.is_published,
  review_status = excluded.review_status,
  updated_at = now();

