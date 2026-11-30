// Sample data for the prototype. Names follow the portfolio mockups; numbers are illustrative.
const COLORS = ['#5b6cf9','#f26b3a','#2fb67c','#e64b6b','#1f8ef1','#f2b632','#8b5cf6','#14b8a6','#ef4444','#0ea5e9','#a855f7','#22c55e'];

const COMPANIES = [
  { id:'socar', name:'Socar', sub:'Coupang', type:'Startup', ind:'Mobility', desc:'Car sharing and mobility platform', round:'Series D', raised:'$420M', inv:'SK Holdings +3', founded:2011, emp:'1,200', news:'Mirae Asset Venture Investment’s competitor ‘Cohere’ backs mobility data', newT:true, trend:[3,4,4,5,6,6,8,9], c:0 },
  { id:'geoyoung', name:'GeoYoung', sub:'Munpia', type:'Startup', ind:'Travel', desc:'Travel booking for groups and companies', round:'Series B', raised:'$85M', inv:'IMM Investment +2', founded:2015, emp:'340', news:'GeoYoung opens corporate travel desk in Busan', newT:true, trend:[8,7,7,6,5,5,4,3], c:1 },
  { id:'townmining', name:'Town Mining Company', sub:'Krafton', type:'Startup', ind:'Gaming', desc:'Location based mobile games', round:'Series A', raised:'$22M', inv:'Krafton +1', founded:2019, emp:'64', news:'Town Mining tops local game charts for 3 weeks', trend:[2,3,3,4,4,5,6,7], c:2 },
  { id:'42dot', name:'FortyTwoDot', sub:'Krafton', type:'Startup', ind:'Mobility', desc:'Autonomous taxi hailing service', round:'Series B', raised:'$40M', inv:'Hyundai Motor Group +2', founded:2019, emp:'510', news:'42dot expands self driving pilot to Pangyo', trend:[7,7,6,6,5,5,4,4], c:3 },
  { id:'coupang', name:'Coupang', sub:'Ruid', type:'Private Equity Firm', ind:'Commerce', desc:'E commerce and same day delivery', round:'Post IPO', raised:'$3.4B', inv:'SoftBank Vision Fund +5', founded:2010, emp:'70,000', news:'Coupang posts record quarterly revenue', trend:[3,4,5,5,6,7,7,8], c:4 },
  { id:'toss', name:'Viva Republica', sub:'Wonder Holdings', type:'Startup', ind:'Fintech', desc:'Easy remittance, asset management, loans', round:'Pre IPO', raised:'$120M', inv:'Sequoia Capital +2', founded:2013, emp:'2,100', news:'Toss Bank passes 10M accounts', trend:[4,4,5,6,6,7,8,9], c:5 },
  { id:'tving', name:'TVING', sub:'Smart Score', type:'Startup', ind:'Content', desc:'Video streaming for Korean series and sports', round:'Series C', raised:'$180M', inv:'CJ ENM +1', founded:2010, emp:'420', news:'TVING signs baseball streaming rights', trend:[3,3,4,5,5,6,7,8], c:6 },
  { id:'kakaobank', name:'Kakao Bank', sub:'D&D Pharmatech', type:'Venture Capital', ind:'Finance', desc:'Mobile first bank', round:'IPO', raised:'$1.1B', inv:'Kakao +2', founded:2016, emp:'1,500', news:'Kakao Bank launches business accounts', trend:[4,5,5,6,6,7,7,8], c:7 },
  { id:'contentwave', name:'Content Wave', sub:'Job Korea', type:'Accelerator', ind:'Content', desc:'Webtoon and web novel studio', round:'Series A', raised:'$15M', inv:'Kakao Ventures +1', founded:2018, emp:'90', news:'Content Wave adapts hit webtoon to drama', trend:[8,7,6,6,5,4,4,3], c:8 },
  { id:'cognex', name:'Cognex Korea', sub:'Naver Z', type:'Venture Capital', ind:'AI', desc:'Machine vision for factories', round:'Series B', raised:'$48M', inv:'Naver D2SF +2', founded:2016, emp:'150', news:'Cognex Korea partners with Samsung SDI', trend:[2,3,4,4,5,6,6,8], c:9 },
  { id:'woowa', name:'Woowa Brothers', sub:'Baedal Minjok', type:'Startup', ind:'AI / Logistics', desc:'AI optimized system semiconductor design', round:'Series C', raised:'$55M', inv:'Altos Ventures +2', founded:2010, emp:'2,000', news:'Woowa tests robot delivery in apartments', trend:[3,4,4,5,6,6,7,8], c:10 },
  { id:'kakaoent', name:'Kakao Entertainment', sub:'Kakao Page', type:'Startup', ind:'Content', desc:'Webtoon and web novel platform', round:'Series D', raised:'$80M', inv:'Kakao Ventures +2', founded:2004, emp:'3,000', news:'Kakao Page launches English webtoon app', trend:[5,5,6,6,7,7,8,8], c:11 },
  { id:'linenext', name:'Line Next', sub:'City', type:'Startup', ind:'Web3', desc:'A platform that allows companies and creators to build NFT communities', round:'Series A', raised:'$30M', inv:'Hashed +2', founded:2021, emp:'120', news:'Line Next opens creator studio', trend:[6,6,5,5,4,4,5,5], c:0 },
  { id:'dambase', name:'dambase', sub:'Treequote', type:'Startup', ind:'SaaS', desc:'Data warehouse for SMB finance teams', round:'Series D', raised:'$120M', inv:'Treequote +2', founded:2017, emp:'260', news:'dambase hits 5,000 business customers', trend:[3,4,5,6,6,7,8,9], c:2 },
  { id:'neurologic', name:'NeuroLogic', sub:'HealthTech', type:'Startup', ind:'Bio/Medical', desc:'AI powered diagnostic tools', round:'Series B', raised:'$25M', inv:'Altos Ventures +1', founded:2018, emp:'80', news:'NeuroLogic raises $25M for Southeast Asia', trend:[2,3,3,4,5,6,6,7], c:3 },
  { id:'urbanloop', name:'UrbanLoop', sub:'Mobility', type:'Startup', ind:'Mobility', desc:'First mile and last mile micromobility', round:'Series A', raised:'$12M', inv:'Kakao Ventures +1', founded:2020, emp:'45', news:'UrbanLoop expands e scooter pilot', trend:[4,4,5,5,5,6,6,7], c:4 },
];
const CO = Object.fromEntries(COMPANIES.map(c => [c.id, c]));

const ROUNDS = ['Seed','Pre-A','Series A','Series B','Series C','Series D','M&A','Pre-IPO','IPO','Post-IPO'];
const TICKER = ROUNDS.map((r, i) => ({ r, n: [11,32,21,10,9,9,4,12,24,12][i], yoy: [10,13,12,-4,12,12,-4,-5,12,10][i] }));

const DEALS = [
  { d:'March 10, 2024', co:'woowa', round:'Series C', amt:'$55M', inv:'Altos Ventures +2' },
  { d:'March 9, 2024', co:'kakaoent', round:'Series D', amt:'$80M', inv:'Kakao Ventures +2' },
  { d:'March 8, 2024', co:'42dot', round:'Series B', amt:'$40M', inv:'Hyundai Motor Group +2' },
  { d:'March 8, 2024', co:'linenext', round:'Series A', amt:'$30M', inv:'Hashed +2' },
  { d:'March 8, 2024', co:'toss', round:'Pre-IPO', amt:'$120M', inv:'Sequoia Capital +2' },
  { d:'March 7, 2024', co:'neurologic', round:'Series B', amt:'$25M', inv:'Altos Ventures +1' },
  { d:'March 7, 2024', co:'urbanloop', round:'Seed', amt:'$3M', inv:'Kakao Ventures' },
  { d:'March 6, 2024', co:'cognex', round:'Series B', amt:'$48M', inv:'Naver D2SF +2' },
  { d:'March 6, 2024', co:'contentwave', round:'Pre-A', amt:'$6M', inv:'Kakao Ventures +1' },
  { d:'March 5, 2024', co:'townmining', round:'Series A', amt:'$22M', inv:'Krafton +1' },
  { d:'March 5, 2024', co:'dambase', round:'Series D', amt:'$120M', inv:'Treequote +2' },
  { d:'March 4, 2024', co:'geoyoung', round:'M&A', amt:'Undisclosed', inv:'IMM Investment' },
  { d:'March 4, 2024', co:'tving', round:'Series C', amt:'$180M', inv:'CJ ENM +1' },
  { d:'March 3, 2024', co:'socar', round:'Post-IPO', amt:'$60M', inv:'SK Holdings +3' },
  { d:'March 2, 2024', co:'kakaobank', round:'IPO', amt:'$1.1B', inv:'Kakao +2' },
  { d:'March 1, 2024', co:'coupang', round:'Post-IPO', amt:'$300M', inv:'SoftBank Vision Fund +5' },
];

const AREAS = [
  { n:'Blockchain', deals:458, ch:5.0, c:'#f2b632' }, { n:'Bio/Medical', deals:189, ch:5.0, c:'#5b6cf9' },
  { n:'Content', deals:86, ch:-1.0, c:'#ef4444' }, { n:'Food/Restaurant', deals:157, ch:3.0, c:'#e5e7eb' },
  { n:'B2B', deals:56, ch:-2.0, c:'#9ca3af' }, { n:'Finance', deals:48, ch:5.0, c:'#f59e0b' },
];
// Monthly investment, $B
const INV = {
  2023: [1.62,1.48,1.55,1.41,1.33,1.30,1.22,1.18,1.10,1.07,1.05,1.02],
  2024: [1.38,1.30,1.21,1.12,1.17,1.05,0.98,1.01,0.94,0.90,0.97,0.88],
};
const AREA_SPLIT = { Blockchain:.32, 'Bio/Medical':.14, Content:.07, 'Food/Restaurant':.12, B2B:.05, Finance:.04 };

const FEED = [
  ['2 min ago','42dot','profile unlocked by VC user.'],
  ['5 min ago','toss','added to 12 collections today.'],
  ['9 min ago','neurologic','closed a Series B round.'],
  ['14 min ago','tving','IR deck updated.'],
  ['21 min ago','socar','profile unlocked by VC user.'],
];

const NEWS = [
  { d:'Feb 10, 2024', t:'AI Startup NeuroLogic Raises $25M to Expand into Southeast Asia', p:'The Seoul based startup specializing in AI powered diagnostic tools secured $25 million in Series B funding, led by Altos Ventures. The company aims to accelerate hospital integrations.', co:'neurologic', tag:'HealthTech' },
  { d:'Feb 10, 2024', t:'UrbanLoop Expands Pilot with Local Government Deals', p:'UrbanLoop, a micromobility startup focused on first mile and last mile solutions, announced new public private partnerships to expand electric scooter services into three new Korean cities.', co:'urbanloop', tag:'Mobility' },
  { d:'Feb 10, 2024', t:'EdTech Startup Langly Hits 2M Users, Launches AI Language Coach', p:'Langly, known for gamified English learning, introduced a real time AI tutor to support user retention and deepen learning personalization.', co:'contentwave', tag:'EdTech' },
  { d:'Feb 10, 2024', t:'OneCard Cleared to Launch Digital Lending Platform', p:'The Korean startup received approval from the Financial Supervisory Service to launch its SME focused lending product, expected to unlock access for over 10,000 small businesses.', co:'toss', tag:'FinTech' },
  { d:'Feb 9, 2024', t:'Cognex Korea Partners with Battery Makers on Vision QA', p:'Machine vision startup Cognex Korea will deploy inspection systems across two battery plants, its largest contract to date.', co:'cognex', tag:'AI' },
  { d:'Feb 9, 2024', t:'TVING Signs Five Year Baseball Streaming Deal', p:'The streaming platform secured digital rights to the Korean professional baseball league, aiming to grow paid subscribers.', co:'tving', tag:'Content' },
  { d:'Feb 8, 2024', t:'dambase Crosses 5,000 Business Customers', p:'The finance data startup said growth came from mid sized retailers moving off spreadsheets.', co:'dambase', tag:'SaaS' },
  { d:'Feb 8, 2024', t:'42dot Expands Self Driving Pilot to Pangyo', p:'The autonomous mobility company will run 20 robotaxis in Pangyo Techno Valley through the summer.', co:'42dot', tag:'Mobility' },
  { d:'Feb 7, 2024', t:'Kakao Page Launches English Webtoon App', p:'Kakao Entertainment is bringing its webtoon catalog to North America with a new app and local creator program.', co:'kakaoent', tag:'Content' },
  { d:'Feb 7, 2024', t:'Line Next Opens Creator Studio for Brands', p:'The Web3 platform introduced a no code studio so companies can launch membership communities.', co:'linenext', tag:'Web3' },
  { d:'Feb 6, 2024', t:'Town Mining Tops Local Game Charts', p:'The location based game stayed at number one on Korean app stores for three weeks after launch.', co:'townmining', tag:'Gaming' },
  { d:'Feb 6, 2024', t:'Kakao Bank Launches Business Accounts', p:'The mobile bank now lets sole proprietors open accounts in minutes, without a branch visit.', co:'kakaobank', tag:'Finance' },
];

const IR = [
  { co:'neurologic', round:'Series C', goal:60, pct:42, days:18 },
  { co:'urbanloop', round:'Series A', goal:20, pct:65, days:9 },
  { co:'townmining', round:'Series B', goal:35, pct:28, days:24 },
  { co:'cognex', round:'Series C', goal:80, pct:51, days:13 },
  { co:'contentwave', round:'Series A', goal:18, pct:80, days:5 },
  { co:'linenext', round:'Series B', goal:45, pct:33, days:21 },
  { co:'geoyoung', round:'Series C', goal:90, pct:19, days:30 },
  { co:'dambase', round:'Series E', goal:150, pct:47, days:16 },
];

const TOPFUND = {
  Fundraising: [['dambase','$120M','Series D'],['toss','$120M','Pre-IPO'],['kakaoent','$80M','Series D'],['woowa','$55M','Series C'],['cognex','$48M','Series B']],
  'Capital Deployment': [['kakaobank','$310M','12 deals'],['coupang','$240M','9 deals'],['socar','$95M','7 deals'],['tving','$60M','4 deals'],['42dot','$44M','5 deals']],
};

/* ---------- Grants ---------- */
const G_FILTERS = {
  'Program Details': {
    sector: ['Sector', ['AI / Data','Bio / Healthcare','Climate / Energy','Content / Design','Manufacturing','Mobility','Urban Tech','Tourism']],
    goal: ['Program Goal', ['Commercialization','Early Stage Acceleration','Global Expansion','Regional Activation','R&D','Hiring']],
    support: ['Support Type', ['Funding','Office Space','Mentoring','Export Voucher','Loan','Facility / R&D']],
  },
  'Eligibility': {
    stage: ['Startup Stage', ['Pre startup','Under 3 years','3 to 7 years','Over 7 years']],
    applicant: ['Applicant Type', ['Individual','Corporation','Youth (under 39)','Women founders']],
    min: ['Minimum Amount', ['Under 10M KRW','10M to 50M KRW','50M to 100M KRW','Over 100M KRW']],
    max: ['Maximum Amount', ['Up to 50M KRW','Up to 100M KRW','Up to 300M KRW','Over 300M KRW']],
    region: ['Region', ['Seoul','Busan','Gyeonggi','Incheon','Daejeon','Gwangju','Jeonbuk','Jeju','Nationwide']],
  },
  'Timeline': {
    published: ['Published Date', ['Last 7 days','Last 30 days','Last 90 days']],
    start: ['Program Start Date', ['This month','Next month','Later']],
    deadline: ['Application Deadline', ['Within 7 days','Within 14 days','Within 30 days','Closed']],
  },
};

const ORGS = { 'Seoul Bio Hub':'#ef4444','Busan Creative Center':'#f2b632','Funding Gwangju AI Hub':'#9ca3af','Daejeon Techno Park':'#e5e7eb','Jeonbuk Center for Creative Economy':'#facc15','Middle aged Technology Startup Center':'#e5e7eb','Seoul Tech Hub':'#e5e7eb','Busan Startup Campus':'#22c55e','Gyeonggi Creative Center':'#e5e7eb','Incheon Innovation Base':'#3b82f6','Korea AI Hub':'#a855f7','KOTRA':'#ef4444','Seoul Business Agency':'#f97316','Jeju Green Energy Center':'#14b8a6','Daejeon Smart Lab':'#e5e7eb','Gwangju AI Center':'#ef4444' };

const RAW = [
  ['Support Program for Commercializing Prototype Products by Bio Startups Operating in Seoul’s Innovation Districts','Commercialization','Seoul Bio Hub','Bio / Healthcare','Commercialization','Funding','Seoul',31,'Feb 14',112,'K-Startup',{ad:1}],
  ['Office Space Grant for Early Stage Creative Startups Seeking Business Expansion within the Busan Metropolitan Area','Space','Busan Creative Center','Content / Design','Regional Activation','Office Space','Busan',30,'Feb 17',98,'BizInfo',{nw:1}],
  ['2023 Gwangju Grant for AI Startups Developing and Testing Proof of Concept (PoC) Technologies in Emerging Markets','AI Innovation','Funding Gwangju AI Hub','AI / Data','R&D','Funding','Gwangju',20,'Feb 20',187,'K-Startup'],
  ['Funding Program Aimed at Supporting SMEs in Daejeon with Converting Prototypes into Market Ready Products through R&D','Commercialization','Daejeon Techno Park','Manufacturing','Commercialization','Facility / R&D','Daejeon',15,'Feb 25',205,'Others'],
  ['Infrastructure Support Initiative for Young Entrepreneurs Establishing Startup Operations in the Jeonbuk Province','Startup Support','Jeonbuk Center for Creative Economy','Urban Tech','Regional Activation','Office Space','Jeonbuk',10,'Feb 28',141,'BizInfo'],
  ['Incheon Based Program for Process Innovation and Manufacturing Efficiency Improvements in Sustainability Oriented SMEs','Loan','Middle aged Technology Startup Center','Manufacturing','R&D','Loan','Incheon',2,'Mar 2',176,'Others'],
  ['Seoul Bio Startup Campus 2023 Winter Batch Recruitment for Early Stage Teams','Space','Seoul Bio Hub','Bio / Healthcare','Early Stage Acceleration','Office Space','Seoul',32,'Feb 12',233,'K-Startup'],
  ['[Chungbuk] 2023 Advanced Manufacturing Pilot Support Program for Small Manufacturers','R&D Funding','Daejeon Techno Park','Manufacturing','R&D','Facility / R&D','Nationwide',30,'Feb 13',164,'BizInfo'],
  ['2023 Korea AI Flagship Project Acceleration Grant for Growth Stage Teams','AI Innovation','Korea AI Hub','AI / Data','Early Stage Acceleration','Funding','Nationwide',15,'Feb 18',402,'K-Startup'],
  ['Gyeonggi 2023 Mobility Startup Global Expansion Voucher Program','Export Voucher','Gyeonggi Creative Center','Mobility','Global Expansion','Export Voucher','Gyeonggi',12,'Feb 21',129,'Others'],
  ['Jeju Island Green Energy Startup Support Fund for Renewable Prototype Development','Green Energy','Jeju Green Energy Center','Climate / Energy','Commercialization','Funding','Jeju',5,'Feb 22',97,'BizInfo'],
  ['AI Startup Support Grant 2024 Smart Tech Challenge','AI, Smart Tech','Korea AI Hub','AI / Data','Commercialization','Funding','Seoul',7,'Feb 14',112,'K-Startup'],
  ['Green Innovation Program Sustainable Solutions Track','Climate, Energy','KOTRA','Climate / Energy','Global Expansion','Funding','Nationwide',15,'Feb 25',205,'K-Startup'],
  ['Global Expansion Voucher K-Startup Go Global','Global Marketing','KOTRA','AI / Data','Global Expansion','Export Voucher','Nationwide',3,'Mar 2',176,'K-Startup'],
  ['Digital Commerce Support 2024 E-Commerce Acceleration Grant','SaaS, Commerce','Seoul Business Agency','Content / Design','Commercialization','Mentoring','Seoul',10,'Feb 14',112,'BizInfo'],
  ['[Seoul Innovation Center] 2023 Urban Tech Incubation Program','Office','Seoul Tech Hub','Urban Tech','Early Stage Acceleration','Office Space','Seoul',8,'Feb 14',112,'Others'],
  ['[Busan Industry Foundation] 2023 AI Startup Pilot Grant','Office','Busan Startup Campus','AI / Data','R&D','Funding','Busan',5,'Feb 1',98,'BizInfo'],
  ['[Gyeonggi CCEI] 2023 Global Expansion Support for Green Startups','Office','Gyeonggi Creative Center','Climate / Energy','Global Expansion','Export Voucher','Gyeonggi',3,'Jan 27',131,'K-Startup'],
  ['[Incheon Tech] 2023 Smart Manufacturing Commercialization Grant','Office','Incheon Innovation Base','Manufacturing','Commercialization','Facility / R&D','Incheon',2,'Feb 10',89,'Others'],
  ['[Daejeon Innovation Center] Smart City Startup Acceleration Grant','Urban Tech','Daejeon Smart Lab','Urban Tech','Early Stage Acceleration','Mentoring','Daejeon',-4,'Feb 8',74,'BizInfo'],
  ['[Gwangju AI Center] 2023 AI Prototype Development Program','AI','Gwangju AI Center','AI / Data','R&D','Funding','Gwangju',-2,'Jan 30',105,'K-Startup'],
  ['[Korea Tourism Org] Youth Led Tourism Startup Grant 2023','Tourism','Seoul Business Agency','Tourism','Regional Activation','Funding','Nationwide',-6,'Feb 15',91,'Others'],
  ['[Busan CCEI] Creative Economy X Space Support Program','Space','Busan Creative Center','Content / Design','Regional Activation','Office Space','Busan',-3,'Feb 5',83,'BizInfo'],
  ['Women Founders Seed Grant for Climate Tech Hardware Prototypes','Green Energy','KOTRA','Climate / Energy','Early Stage Acceleration','Funding','Nationwide',22,'Feb 26',152,'K-Startup'],
  ['Hiring Support Program for Deep Tech Startups Adding Engineering Roles','Employment','Seoul Business Agency','AI / Data','Hiring','Funding','Seoul',18,'Feb 24',188,'BizInfo'],
  ['Spring Round Business Incubation Program for Women Entrepreneurs Launching Startups in Tourism','Startup Support','Jeju Green Energy Center','Tourism','Early Stage Acceleration','Mentoring','Jeju',26,'Mar 1',61,'Others'],
  ['Mobility Data Sandbox Access Program for Early Stage Teams','Mobility','Gyeonggi Creative Center','Mobility','R&D','Facility / R&D','Gyeonggi',40,'Feb 27',73,'K-Startup'],
  ['Bio Startup Clinical Validation Voucher for Seoul Based Teams','Bio','Seoul Bio Hub','Bio / Healthcare','R&D','Export Voucher','Seoul',43,'Feb 9',143,'BizInfo'],
  ['Content Studio Production Support for Webtoon and Game IP Startups','Content','Seoul Business Agency','Content / Design','Commercialization','Funding','Seoul',17,'Feb 19',224,'K-Startup'],
  ['Low Interest Growth Loan for Manufacturing SMEs Over 7 Years','Loan','Middle aged Technology Startup Center','Manufacturing','Commercialization','Loan','Nationwide',28,'Feb 23',58,'Others'],
];
const STAGES = ['Pre startup','Under 3 years','3 to 7 years','Over 7 years'];
const APPS = ['Individual','Corporation','Youth (under 39)','Women founders'];
const MINS = ['Under 10M KRW','10M to 50M KRW','50M to 100M KRW','Over 100M KRW'];
const MAXS = ['Up to 50M KRW','Up to 100M KRW','Up to 300M KRW','Over 300M KRW'];
const PUBS = ['Last 7 days','Last 30 days','Last 90 days'];
const STARTS = ['This month','Next month','Later'];
const GRANTS = RAW.map((r, i) => {
  const [title, tag, org, sector, goal, support, region, dday, posted, views, source, fl = {}] = r;
  const deadline = dday < 0 ? 'Closed' : dday <= 7 ? 'Within 7 days' : dday <= 14 ? 'Within 14 days' : dday <= 30 ? 'Within 30 days' : 'Later';
  return { id: 'g' + i, title, tag, org, sector, goal, support, region, dday, posted: posted + ', 2024', views, source, ad: !!fl.ad, nw: !!fl.nw,
    stage: STAGES[i % 4], applicant: APPS[(i * 3) % 4], min: MINS[(i * 5) % 4], max: MAXS[(i * 7) % 4], published: PUBS[i % 3], start: STARTS[(i * 2) % 3], deadline,
    due: (() => { const d = new Date(2024, 2, 1); d.setDate(d.getDate() + Math.max(dday, -10) + 14); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); })(),
    pop: views + (i % 5) * 40 };
});

const TRENDING = {
  Daily: [['Digital Twin',3],['Youth Entrepreneurship',2],['ESG Grant',0],['Space Voucher',-1],['AI Startup Korea',1],['Climate Hardware',4],['Export Voucher',-2],['Bio Validation',1],['Women Founders',2],['Smart Factory',0]],
  Weekly: [['AI Startup Korea',2],['ESG Grant',1],['Office Space',3],['Global Expansion',-1],['Digital Twin',0],['R&D Funding',2],['Mobility Data',1],['Tourism',-2],['Webtoon IP',1],['Loans',0]],
  Monthly: [['R&D Funding',4],['AI Startup Korea',0],['Export Voucher',2],['ESG Grant',-1],['Office Space',1],['Hiring Support',3],['Bio Validation',0],['Youth Entrepreneurship',-2],['Climate Hardware',1],['Smart City',2]],
  Annually: [['AI Startup Korea',0],['R&D Funding',1],['Office Space',-1],['Global Expansion',2],['ESG Grant',0],['Commercialization',1],['Export Voucher',-1],['Youth Entrepreneurship',0],['Loans',1],['Bio',2]],
};
const KW_MATCH = { 'Digital Twin':'Urban Tech','Youth Entrepreneurship':'Youth','ESG Grant':'Climate','Space Voucher':'Space','AI Startup Korea':'AI','Climate Hardware':'Climate','Export Voucher':'Export','Bio Validation':'Bio','Women Founders':'Women','Smart Factory':'Manufacturing','Office Space':'Office','Global Expansion':'Global','R&D Funding':'R&D','Mobility Data':'Mobility','Tourism':'Tourism','Webtoon IP':'Content','Loans':'Loan','Hiring Support':'Hiring','Smart City':'Smart City','Commercialization':'Commercializ','Bio':'Bio' };

const SAVED_FILTERS = [
  { name:'Green Tech', f:{ sector:['Climate / Energy'], support:['Funding','Export Voucher','Facility / R&D'] } },
  { name:'Office', f:{ support:['Office Space'], region:['Seoul','Busan','Jeonbuk'] } },
  { name:'AI', f:{ sector:['AI / Data'], support:['Funding','Mentoring'] } },
  { name:'Workation', f:{ region:['Jeju','Busan'], goal:['Regional Activation','Early Stage Acceleration'] } },
];
const ICONS = ['\u{1F7E1}','\u{1F4A1}','\u{1F9EA}','\u{1F4E3}','\u{1F3E2}','\u{1F3E0}'];
const CCOLORS = ['#6d5efc','#31c46f','#ef5350','#f2b84b','#ec4899','#4f7cff'];
