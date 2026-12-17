(function(){
    const STORAGE_KEY = 'aero-era-lang';
    const DEFAULT_LANG = 'zh';
    let currentLang = DEFAULT_LANG;

    const i18nMap = {
        "航纪源科技有限公司 - 无人机解决方案专家": "AERO-ERA Technology Co., Ltd. - UAV Solutions Expert",
        "航纪源科技": "AERO-ERA Technology",
        "航纪源科技有限公司": "AERO-ERA Technology Co., Ltd.",
        "首页": "Home",
        "植保机": "Plant Protection",
        "FPV整机": "FPV Drones",
        "FPV零部件": "FPV Parts",
        "智慧云航": "Smart Sky",
        "联系我们": "Contact Us",
        "点击复制电话": "Click to copy phone number",
        "无人机解决方案专家": "UAV Solutions Expert",
        "开启智慧航测": "Start the",
        "新纪元": "New Era of Smart Aerial Survey",
        "专注于植保无人机、FPV无人机及智慧云航解决方案，": "Specializing in plant protection drones, FPV drones and Smart Sky solutions,",
        "为农业现代化与行业发展提供专业技术支持": "providing professional technical support for agricultural modernization and industry development",
        "了解更多": "Learn More",
        "向下滚动": "Scroll Down",
        "核心业务": "Core Business",
        "三大业务板块": "Three Business Sectors",
        "涵盖植保无人机、FPV无人机及智慧云航平台的全方位解决方案": "Comprehensive solutions covering plant protection drones, FPV drones and the Smart Sky platform",
        "植保机业务": "Plant Protection",
        "基于大疆T100S旗舰级农业无人机，提供喷洒、播撒、吊运等多场景解决方案，助力农业现代化生产。": "Based on the DJI T100S flagship agricultural drone, providing multi-scenario solutions for spraying, spreading and lifting to empower modern agriculture.",
        "了解详情": "View Details",
        "FPV业务": "FPV Business",
        "提供FPV整机及全系列零部件产品，涵盖RTF到手飞无人机、穿越机配件等，满足专业玩家需求。": "Providing FPV drones and a full range of parts, including RTF drones and racing drone accessories, to meet professional users' needs.",
        "AI Sky Platform智慧云航平台，融合云计算、数据网络与无人机系统，打造智能化航测解决方案。": "The AI Sky Platform integrates cloud computing, data networks and drone systems to build intelligent aerial survey solutions.",
        "服务承诺": "Service Commitment",
        "为什么选择航纪源": "Why Choose AERO-ERA",
        "从设备选型到售后支持，我们提供全链路专业服务": "From equipment selection to after-sales support, we provide full-chain professional services",
        "正品保障": "Genuine Guarantee",
        "大疆官方授权渠道，原厂设备与配件，品质可溯源": "DJI official authorized channel, original equipment and accessories, traceable quality",
        "专业团队": "Professional Team",
        "资深飞手与工程师团队，提供技术培训与作业指导": "Experienced pilots and engineers providing technical training and operational guidance",
        "定制方案": "Customized Solutions",
        "根据作业场景与预算，量身定制无人机解决方案": "Tailored drone solutions based on operation scenarios and budget",
        "售后无忧": "Worry-free After-sales",
        "完善的维修、保养与配件供应体系，快速响应": "Complete maintenance, repair and parts supply system with rapid response",
        "专注于无人机技术应用与服务的科技企业": "A technology enterprise focused on UAV technology application and services",
        "我们整合植保无人机、FPV无人机及智慧云航平台三大核心业务，致力于为农业现代化和行业发展提供创新解决方案，为客户提供从设备供应、技术支持到整体解决方案的全方位服务。": "We integrate three core businesses—plant protection drones, FPV drones and the Smart Sky platform—committed to providing innovative solutions for agricultural modernization and industry development, offering comprehensive services from equipment supply and technical support to total solutions.",
        "专业技术支持": "Professional Technical Support",
        "品质保障": "Quality Assurance",
        "全方位服务": "All-round Service",
        "创新解决方案": "Innovative Solutions",
        "核心能力": "Core Capabilities",
        "大疆 T100S 一机全场景": "DJI T100S: One Drone, All Scenarios",
        "旗舰级农业无人机，集喷洒、播撒、吊运与安全感知于一体，满足现代农业多元作业需求": "Flagship agricultural drone integrating spraying, spreading, lifting and safety perception to meet diverse modern agricultural operation needs",
        "智能喷洒系统": "Intelligent Spraying System",
        "85L 大容量药箱，双喷头变量喷洒，作业均匀、省药高效": "85L large-capacity tank, dual-nozzle variable spraying, uniform and efficient",
        "精准播撒系统": "Precision Spreading System",
        "大容量播撒箱，支持颗粒肥料与种子，均匀播撒不卡料": "Large-capacity spreader supporting granular fertilizer and seeds, evenly without clogging",
        "重载吊运能力": "Heavy Lifting Capability",
        "95kg 额定吊运载重，适配山地、果园等复杂场景物资运输": "95kg rated lifting load, suitable for material transport in complex scenarios such as mountains and orchards",
        "全方位安全感知": "All-round Safety Perception",
        "激光雷达与视觉融合避障，前后左右全向感知，飞行更安心": "LiDAR and vision fusion obstacle avoidance, omnidirectional perception for safer flight",
        "旗舰产品": "Flagship Products",
        "明星产品推荐": "Featured Product Recommendations",
        "精选行业领先的无人机产品与解决方案，覆盖农业、工业及智能化管理多场景": "Selected industry-leading drone products and solutions covering agriculture, industry and intelligent management",
        "旗舰新品": "Flagship New",
        "查看详情": "View Details",
        "农业无人机": "Agricultural Drone",
        "大疆 T100S": "DJI T100S",
        "农业无人飞机": "Agricultural Drone",
        "全能高手，安全无忧 | 一机全场景，旗舰硬实力": "All-round expert, safe and worry-free | One drone for all scenarios, flagship strength",
        "95kg 吊运载重": "95kg Lifting Load",
        "强劲动力系统": "Powerful propulsion system",
        "10m/s 电线全保": "10m/s Wire Protection",
        "全方位安全防护": "All-round safety protection",
        "85L 喷洒容量": "85L Spray Capacity",
        "高效作业能力": "High-efficiency operation",
        "边飞边散热": "Cooling While Flying",
        "DB2122智能电池": "DB2122 Smart Battery",
        "工业级无人机": "Industrial Drone",
        "ARC 系列工业级重载无人机平台，8\" 至 15\" 多规格可选": "ARC series industrial heavy-lift drone platform, 8\" to 15\" multiple specs available",
        "8\" - 15\" 多规格": "8\" - 15\" Multi-spec",
        "覆盖从轻载到重载全场景": "Covering all scenarios from light to heavy load",
        "最大载重 10-13kg": "Max Payload 10-13kg",
        "工业级重载作业能力": "Industrial heavy-lift capability",
        "RTF 到手飞": "RTF Ready-to-Fly",
        "快速部署，即买即用": "Quick deployment, ready to use",
        "折叠旗舰架构": "Foldable Flagship Frame",
        "紧凑便携，快速展开": "Compact, portable and quick to deploy",
        "详细查看": "View Details",
        "工业级平台": "Industrial Platform",
        "全系列配套": "Full Series Accessories",
        "核心零部件": "Core Parts",
        "FPV零部件": "FPV Parts",
        "飞控、电调、电机、动力套装等全系列零部件": "Full range of parts including flight controllers, ESCs, motors and power combos",
        "BX-F7 / BX-F405 飞控": "BX-F7 / BX-F405 Flight Controller",
        "工业级8S飞控系统": "Industrial-grade 8S flight control system",
        "AM32 电调系列": "AM32 ESC Series",
        "60A - 120A 高压电调": "60A - 120A high-voltage ESCs",
        "重载电机系列": "Heavy-lift Motor Series",
        "2810/3115/4215/4720 型号": "Models 2810/3115/4215/4720",
        "动力套装": "Power Combo",
        "预配置飞控+电调+电机": "Pre-configured FC+ESC+motor",
        "无人机云平台": "Drone Cloud Platform",
        "AI Sky Platform 融合云计算、数据网络与无人机系统": "AI Sky Platform integrates cloud computing, data networks and drone systems",
        "智能航线规划": "Intelligent Route Planning",
        "AI算法三维航线自动规划": "AI 3D route automatic planning",
        "实时数据监控": "Real-time Data Monitoring",
        "飞行状态实时回传可视化": "Real-time flight status visualization",
        "云端数据处理": "Cloud Data Processing",
        "自动拼接，AI智能分析": "Auto stitching and AI analysis",
        "多机协同调度": "Multi-drone Coordination",
        "智能分配作业区域": "Intelligent task area allocation",
        "AI Sky Platform": "AI Sky Platform",
        "即将推出：吊运业务": "Coming Soon: Lifting Service",
        "基于T100S强大的95kg吊运载重能力，我们即将推出无人机吊运服务，敬请期待": "Based on the powerful 95kg lifting capacity of T100S, we will soon launch drone lifting services. Stay tuned.",
        "植保机业务": "Plant Protection Business",
        "大疆 T100S 农业无人飞机": "DJI T100S Agricultural Drone",
        "全能高手，安全无忧": "All-round expert, safe and worry-free",
        "一机全场景，旗舰硬实力": "One drone for all scenarios, flagship strength",
        "核心优势": "Core Advantages",
        "重新定义农业无人机": "Redefining Agricultural Drones",
        "T100S 定义农业无人机中的\"六边形战士\"": "T100S defines the \"hexagonal warrior\" of agricultural drones",
        "稳定、效率、智能、安全、多场景、性价比全面提升": "Stability, efficiency, intelligence, safety, multi-scenario and cost-effectiveness fully improved",
        "喷洒作业": "Spraying Operation",
        "85升大容量药箱，40L/min大流量，雾滴最细至10微米，叶背覆盖率提升50%，喷洒效率大幅提升。": "85L large-capacity tank, 40L/min high flow, droplets as fine as 10 microns, 50% increased back-leaf coverage, greatly improved spraying efficiency.",
        "播撒作业": "Spreading Operation",
        "126升超大容积，90kg播撒载重，400kg/min超大流量，支持多种物料精准播撒。": "126L super-large volume, 90kg spreading load, 400kg/min ultra-high flow, supporting precise spreading of multiple materials.",
        "吊运作业": "Lifting Operation",
        "95kg最大吊运载重，满载垂直升降速度4m/s，全新货物避障算法与自动消摆功能。": "95kg max lifting load, 4m/s full-load vertical lift speed, new cargo obstacle avoidance algorithm and automatic swing damping.",
        "安全系统": "Safety System",
        "让安全，更周全": "Making Safety More Comprehensive",
        "全新升级的安全系统，为飞行作业提供全方位保障": "The upgraded safety system provides all-round protection for flight operations",
        "256线激光雷达": "256-line LiDAR",
        "点云密度提升153%，对细小障碍物探测距离提升5倍，电线避障更精准。": "Point cloud density increased by 153%, detection distance for small obstacles increased 5 times, more precise wire avoidance.",
        "毫米波雷达": "Millimeter-wave Radar",
        "收发天线数量提升130%，点云密度25万点/秒，无惧雨雾，全天候保障。": "Transmit/receive antennas increased by 130%, 250,000 points/sec point cloud density, all-weather protection regardless of rain or fog.",
        "四目鱼眼视觉系统": "Quad Fisheye Vision System",
        "顶部三颗摄像头+FPV低光全彩相机，水平360度行人车辆检测。": "Three top cameras + FPV low-light full-color camera, 360-degree pedestrian and vehicle detection.",
        "技术参数": "Technical Parameters",
        "详细规格": "Detailed Specifications",
        "参数项目": "Parameter",
        "规格数据": "Specification",
        "空机重量（含电池）": "Airframe Weight (with battery)",
        "57kg（标配两喷头 + 85L药箱 + DB2212电池）": "57kg (standard 2 nozzles + 85L tank + DB2212 battery)",
        "最大起飞重量": "Max Takeoff Weight",
        "149.9kg（装配播撒系统/吊运系统）": "149.9kg (with spreading/lifting system)",
        "最大轴距（对角线）": "Max Wheelbase (diagonal)",
        "2415mm": "2415mm",
        "外形尺寸": "Dimensions",
        "机臂展开：3190mm × 3570mm × 934mm": "Arms unfolded: 3190mm × 3570mm × 934mm",
        "水箱容积": "Tank Volume",
        "85L": "85L",
        "最大喷洒流量": "Max Spray Flow",
        "40L/min（标配2喷），50L/min（选配4喷）": "40L/min (standard 2 nozzles), 50L/min (optional 4 nozzles)",
        "播撒器容积": "Spreader Volume",
        "126L": "126L",
        "最大排料量": "Max Discharge Rate",
        "400kg/min": "400kg/min",
        "吊运载荷": "Lifting Payload",
        "95kg": "95kg",
        "最大可承受风速": "Max Wind Resistance",
        "6m/s": "6m/s",
        "工作环境温度": "Operating Temperature",
        "0℃至40℃": "0℃ to 40℃",
        "有效避障绕行速度": "Effective Obstacle Avoidance Speed",
        "≤13.8m/s": "≤13.8m/s",
        "m/s 避障速度": "m/s Avoidance Speed",
        "药箱容量": "Tank Capacity",
        "播撒容积": "Spreader Volume",
        "mm 最大轴距": "mm Max Wheelbase",
        "FPV无人机产品": "FPV Drone Products",
        "RTF到手飞系列 & 穿越机组装配件": "RTF Ready-to-Fly Series & Racing Drone Accessories",
        "全部产品": "All Products",
        "RTF无人机": "RTF Drones",
        "穿越机": "Racing Drones",
        "航拍机": "Cinema Drones",
        "RTF到手飞": "RTF Ready-to-Fly",
        "灵活商用平台，367mm 轴距，6S 动力系统，空载续航 30 分钟": "Agile commercial platform, 367mm wheelbase, 6S power system, 30min no-load endurance",
        "标准重载主力，427mm 轴距，额定载重 3.5kg，极速 145km/h": "Standard heavy-duty workhorse, 427mm wheelbase, 3.5kg rated payload, top speed 145km/h",
        "高效重载提升者，598mm 轴距，8S 动力，额定载重 6kg": "High-efficiency heavy-lifter, 598mm wheelbase, 8S power, 6kg rated payload",
        "航拍机": "Cinema Drone",
        "工业级重载主力，677mm 轴距，额定载重 8kg，空载续航 40 分钟": "Industrial heavy-lift workhorse, 677mm wheelbase, 8kg rated payload, 40min no-load endurance",
        "全系列零部件支持": "Full Range Parts Support",
        "点击查看FPV全系列零部件产品": "Click to browse all FPV parts products",
        "浏览FPV零部件": "Browse FPV Parts",
        "FPV全系列零部件": "Full Range FPV Parts",
        "飞行类 | 影像类 | 图传类 | 遥控类 | 机身类 | 电池类 | 充电器类 | 配件类": "Flight | Imaging | Video Transmission | Remote Control | Airframe | Battery | Charger | Accessories",
        "全部": "All",
        "飞控系统": "Flight Controller",
        "电调系统": "ESC",
        "电机系统": "Motor",
        "工业级 8S 飞控，双路高压 BEC，免焊快速部署，AERO 自研工程保障极致可靠性": "Industrial-grade 8S flight controller, dual high-voltage BEC, solder-free quick deployment, AERO self-developed engineering ensures ultimate reliability",
        "可靠的主力飞控，稳固 8S 电源设计，双路优质 BEC，AERO 自研工程": "Reliable main flight controller, stable 8S power design, dual high-quality BEC, AERO self-developed engineering",
        "12S 高压分散式重载架构，分散热管理，集成重型 PDB": "12S high-voltage distributed heavy-load architecture, distributed thermal management, integrated heavy-duty PDB",
        "搭载 AM32 120MHz AT32 MCU，支持最高 8S 高压，BX60A/BX80A/BX120A 可选": "Equipped with AM32 120MHz AT32 MCU, supports up to 8S high voltage, BX60A/BX80A/BX120A options",
        "成熟 BLHeli-S 架构，60A-120A 大电流扩展，通用飞控栈匹配": "Mature BLHeli-S architecture, 60A-120A high-current expansion, universal flight control stack matching",
        "High-Performance Heavy-Lift Motor Series": "High-Performance Heavy-Lift Motor Series",
        "2810/3115/4215/4720 工业级重载电机，与 AERO 电调无缝协同，经过严格推力测试": "2810/3115/4215/4720 industrial heavy-lift motors, seamlessly coordinated with AERO ESCs, rigorously thrust-tested",
        "Heavy-Lift Propulsion Ecosystem": "Heavy-Lift Propulsion Ecosystem",
        "重载动力生态快速选型指南，飞控+电调+电机预配置，8\"/10\"/13\"/15\" 平台全覆盖": "Heavy-lift propulsion ecosystem quick selection guide, pre-configured FC+ESC+motor, full coverage of 8\"/10\"/13\"/15\" platforms",
        "Intelligent Flight Stack Architecture": "Intelligent Flight Stack Architecture",
        "智能飞控栈架构，飞控与 AM32 电调无缝集成，单线连接，免焊快速部署": "Intelligent flight stack architecture, flight controller seamlessly integrated with AM32 ESC, single-wire connection, solder-free quick deployment",
        "航纪源科技自主研发的无人机综合管理平台": "AERO-ERA's self-developed integrated drone management platform",
        "融合云计算、大数据网络与无人机系统，打造智能化航测解决方案": "Integrating cloud computing, big data networks and drone systems to build intelligent aerial survey solutions",
        "云-网-端架构": "Cloud-Network-End Architecture",
        "构建低空智联网体系": "Building a Low-Altitude Intelligent Network System",
        "云计算中心、数据网络与无人机系统深度协同，实现智能决策到精准执行的一体化闭环": "Cloud computing center, data network and drone system deeply collaborate to achieve an integrated closed loop from intelligent decision-making to precise execution",
        "云计算中心": "Cloud Computing Center",
        "基于云端算力，提供航线规划、数据处理、飞行监控等核心服务支持": "Based on cloud computing power, providing core services such as route planning, data processing and flight monitoring",
        "数据网络": "Data Network",
        "5G/4G实时图传，RTK精准定位，数据安全加密传输": "5G/4G real-time video transmission, RTK precise positioning, secure encrypted data transmission",
        "多机型适配，智能避障，自主飞行，全场景作业能力": "Multi-model adaptation, intelligent obstacle avoidance, autonomous flight, all-scenario operation capability",
        "数据流转": "Data Flow",
        "云-网-端一体化协同": "Cloud-Network-End Integrated Collaboration",
        "从云端智能决策到终端精准执行，数据无缝流转，业务高效协同": "From intelligent cloud decision-making to precise terminal execution, data flows seamlessly and business collaborates efficiently",
        "AI决策与数据处理": "AI decision-making and data processing",
        "5G/RTK实时传输": "5G/RTK real-time transmission",
        "精准执行作业任务": "Precise execution of tasks",
        "作业现场": "Operation Site",
        "数据采集与反馈": "Data collection and feedback",
        "核心功能": "Core Functions",
        "平台能力": "Platform Capabilities",
        "全栈式无人机云平台能力，覆盖从航线规划到数据分析的完整作业链路": "Full-stack drone cloud platform capabilities covering the complete operation chain from route planning to data analysis",
        "基于AI算法的三维航线自动规划，支持复杂地形仿地飞行，一键生成最优作业路径，节省80%规划时间": "3D route automatic planning based on AI algorithms, supports terrain-following flight in complex terrain, one-click generation of optimal operation paths, saving 80% planning time",
        "飞行状态实时回传，数据可视化大屏，多机协同监控，作业进度一目了然，异常情况即时告警": "Real-time flight status feedback, data visualization dashboard, multi-drone collaborative monitoring, operation progress at a glance, instant anomaly alerts",
        "航测数据自动拼接，AI智能分析，点云建模，快速生成专业作业报告，支持多格式导出": "Aerial survey data auto stitching, AI intelligent analysis, point cloud modeling, quickly generate professional operation reports, support multi-format export",
        "支持多架无人机任务协同，智能分配作业区域，实时避碰协调，大幅提升编队作业效率": "Support multi-drone mission collaboration, intelligent task area allocation, real-time collision avoidance coordination, greatly improving fleet operation efficiency",
        "技术优势": "Technical Advantages",
        "为什么选择智慧云航": "Why Choose Smart Sky",
        "融合云计算、边缘计算与终端感知，构建完整的低空智联网体系": "Integrating cloud computing, edge computing and terminal sensing to build a complete low-altitude intelligent network system",
        "20km+ 超视距作业": "20km+ Beyond Visual Line of Sight",
        "支持20公里以上超视距作业距离，覆盖更大范围": "Supports beyond visual line of sight operation distances over 20km, covering larger areas",
        "99.9% 数据可靠性": "99.9% Data Reliability",
        "云端多副本存储，数据安全加密，保障业务连续性": "Cloud multi-copy storage, data security encryption, ensuring business continuity",
        "<100ms 低延迟传输": "<100ms Low Latency",
        "5G网络加持，端到端延迟低于100毫秒，实时操控": "With 5G network, end-to-end latency below 100ms, real-time control",
        "应用场景": "Application Scenarios",
        "行业解决方案": "Industry Solutions",
        "智慧农业": "Smart Agriculture",
        "精准农业管理，作物健康监测，智能植保作业": "Precision agriculture management, crop health monitoring, intelligent plant protection operations",
        "地理测绘": "Geographic Mapping",
        "高精度地形测绘，三维建模，国土资源调查": "High-precision terrain mapping, 3D modeling, land resource survey",
        "应急救援": "Emergency Rescue",
        "快速响应，实时搜救，灾害评估": "Rapid response, real-time search and rescue, disaster assessment",
        "期待与您合作": "Looking Forward to Working with You",
        "如果您对我们的产品或服务有任何疑问，欢迎随时联系我们": "If you have any questions about our products or services, please feel free to contact us",
        "联系方式": "Contact Information",
        "航纪源科技有限公司专注于无人机技术应用与服务，为客户提供专业解决方案。": "AERO-ERA Technology Co., Ltd. focuses on UAV technology application and services, providing professional solutions for customers.",
        "手机 / WhatsApp": "Mobile / WhatsApp",
        "电子邮箱": "Email",
        "官方网站": "Official Website",
        "公司地址": "Company Address",
        "广州市白云区钟落潭镇广从九路1038号3栋3416-4室": "Room 3416-4, Building 3, No. 1038, Guangcong 9th Road, Zhongluotan Town, Baiyun District, Guangzhou",
        "工作时间": "Working Hours",
        "周一至周五 9:00-18:00": "Monday to Friday 9:00-18:00",
        "扫码关注 / 联系": "Scan to Follow / Contact",
        "在线咨询": "Online Inquiry",
        "您的姓名": "Your Name",
        "联系电话": "Phone Number",
        "留言内容": "Message",
        "请输入您的姓名": "Please enter your name",
        "请输入您的电话": "Please enter your phone number",
        "请输入您想咨询的内容...": "Please enter your inquiry...",
        "提交咨询": "Submit Inquiry",
        "航纪源科技有限公司是一家专注于无人机技术应用与服务的科技企业，致力于为农业现代化和行业发展提供创新解决方案。": "AERO-ERA Technology Co., Ltd. is a technology enterprise focusing on UAV technology application and services, committed to providing innovative solutions for agricultural modernization and industry development.",
        "业务导航": "Business Navigation",
        "产品分类": "Product Categories",
        "大疆T100S": "DJI T100S",
        "ARC RTF整机": "ARC RTF Drones",
        "BX 飞控/电调": "BX FC/ESC",
        "手机/WhatsApp：+86 15625259812": "Mobile/WhatsApp: +86 15625259812",
        "邮箱：amonyyang@gmail.com": "Email: amonyyang@gmail.com",
        "官网：www.aero-era.cn": "Official Website: www.aero-era.cn",
        "地址：广州市白云区": "Address: Guangzhou Baiyun District",
        "© 2025 航纪源科技有限公司 版权所有": "© 2025 AERO-ERA Technology Co., Ltd. All Rights Reserved",
        "技术支持：航纪源科技": "Technical Support: AERO-ERA Technology",
        "复制电话": "Copy Phone",
        "复制邮箱": "Copy Email",
        "关闭": "Close",
        "联系与关注": "Contact & Follow",
        "扫码关注 / 联系": "Scan to Follow / Contact"
    };

    const attrMap = {
        "点击复制电话": "Click to copy phone number",
        "请输入11位手机号码": "Please enter an 11-digit mobile number",
        "查看大疆T100S详情": "View DJI T100S details",
        "查看FPV整机详情": "View FPV drone details",
        "查看FPV零部件详情": "View FPV parts details",
        "查看智慧云航详情": "View Smart Sky details",
        "航纪源科技": "AERO-ERA Technology",
        "植保无人机": "Plant Protection Drone",
        "FPV无人机": "FPV Drone",
        "智慧云航": "Smart Sky",
        "大疆T100S": "DJI T100S",
        "FPV整机": "FPV Drones",
        "FPV零部件": "FPV Parts",
        "关闭": "Close",
        "联系与关注": "Contact & Follow",
        "扫码关注 / 联系": "Scan to Follow / Contact"
    };

    const textOrig = new WeakMap();
    const attrOrig = new WeakMap();

    function capture(root){
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
        let node;
        while((node = walker.nextNode())){
            const parent = node.parentElement;
            if(!parent) continue;
            if(parent.closest('.lang-switch')) continue;
            const tag = parent.tagName;
            if(tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') continue;
            if(!textOrig.has(node)) textOrig.set(node, node.textContent);
        }
        document.querySelectorAll('[placeholder],[title],[alt],[aria-label]').forEach(function(el){
            ['placeholder','title','alt','aria-label'].forEach(function(attr){
                const val = el.getAttribute(attr);
                if(val && attrMap[val]){
                    let store = attrOrig.get(el);
                    if(!store){ store = {}; attrOrig.set(el, store); }
                    if(store[attr] === undefined) store[attr] = val;
                }
            });
        });
    }

    function applyTextNodes(root, lang){
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
        let node;
        while((node = walker.nextNode())){
            const parent = node.parentElement;
            if(!parent) continue;
            if(parent.closest('.lang-switch')) continue;
            const tag = parent.tagName;
            if(tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') continue;
            const orig = textOrig.has(node) ? textOrig.get(node) : node.textContent;
            if(lang === 'zh'){
                node.textContent = orig;
                continue;
            }
            const trimmed = orig.trim();
            if(i18nMap[trimmed]){
                const leading = orig.match(/^\s*/)[0];
                const trailing = orig.match(/\s*$/)[0];
                node.textContent = leading + i18nMap[trimmed] + trailing;
            }
        }
    }

    function applyAttributes(lang){
        document.querySelectorAll('[placeholder],[title],[alt],[aria-label]').forEach(function(el){
            ['placeholder','title','alt','aria-label'].forEach(function(attr){
                const store = attrOrig.get(el);
                const orig = store && store[attr] !== undefined ? store[attr] : el.getAttribute(attr);
                if(!orig) return;
                if(lang === 'zh'){
                    el.setAttribute(attr, orig);
                    return;
                }
                if(attrMap[orig]) el.setAttribute(attr, attrMap[orig]);
            });
        });
    }

    function applyTitle(lang){
        const titleEl = document.querySelector('title');
        if(!titleEl) return;
        const key = '航纪源科技有限公司 - 无人机解决方案专家';
        if(lang === 'en' && i18nMap[key]) titleEl.textContent = i18nMap[key];
        else titleEl.textContent = key;
    }

    function updateSwitcher(){
        const switcher = document.getElementById('langSwitch');
        if(!switcher) return;
        switcher.querySelectorAll('.lang-btn').forEach(function(btn){
            btn.classList.toggle('active', btn.dataset.lang === currentLang);
        });
    }

    function applyLang(lang){
        currentLang = lang;
        document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
        localStorage.setItem(STORAGE_KEY, lang);
        applyTextNodes(document.body, lang);
        applyAttributes(lang);
        applyTitle(lang);
        updateSwitcher();
    }

    function patchDynamicMessages(){
        if(typeof window.showToast === 'function' && !window.__toastPatched){
            const orig = window.showToast;
            window.showToast = function(msg){
                if(currentLang === 'en' && typeof msg === 'string'){
                    const map = {
                        '已复制：': 'Copied: ',
                        '复制失败，请手动复制': 'Copy failed, please copy manually',
                        '请输入您的姓名': 'Please enter your name',
                        '请输入正确的11位手机号码': 'Please enter a valid 11-digit mobile number',
                        '提交成功！我们会尽快与您联系': 'Submitted successfully! We will contact you soon'
                    };
                    for(const cn in map){
                        if(msg.indexOf(cn) === 0){
                            msg = map[cn] + msg.slice(cn.length);
                            break;
                        }
                    }
                }
                return orig(msg);
            };
            window.__toastPatched = true;
        }
        const submitBtn = document.getElementById('formSubmitBtn');
        if(submitBtn && !submitBtn.__submitPatched){
            const observer = new MutationObserver(function(){
                if(currentLang === 'en' && submitBtn.textContent.trim() === '提交中...'){
                    submitBtn.textContent = 'Submitting...';
                }
            });
            observer.observe(submitBtn, {childList: true, subtree: true, characterData: true});
            submitBtn.__submitPatched = true;
        }
    }

    function init(){
        capture(document.body);
        const saved = localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG;
        applyLang(saved === 'en' ? 'en' : 'zh');
        const switcher = document.getElementById('langSwitch');
        if(switcher){
            switcher.querySelectorAll('.lang-btn').forEach(function(btn){
                btn.addEventListener('click', function(){ applyLang(btn.dataset.lang); });
            });
        }
        patchDynamicMessages();
    }

    if(document.readyState === 'loading'){
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
