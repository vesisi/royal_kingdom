'use strict';
window.RK = {};
const RK=window.RK;
RK.resources={gold:['금화','🪙'],food:['식량','🌾'],wood:['목재','🪵'],stone:['석재','🪨'],iron:['철광석','⛏️']};
RK.buildings={
 castle:{name:'왕궁',icon:'🏰',desc:'왕국의 중심. 세금과 인구 한도를 증가시킵니다.',cost:{gold:500,wood:160,stone:180},max:8},
 farm:{name:'농장',icon:'🌾',desc:'백성과 병사의 식량을 생산합니다.',cost:{gold:100,wood:75},max:10},
 lumber:{name:'벌목장',icon:'🪵',desc:'건설에 필요한 목재를 생산합니다.',cost:{gold:125,food:40,wood:45},max:10},
 quarry:{name:'채석장',icon:'🪨',desc:'건축용 석재를 생산합니다.',cost:{gold:150,wood:100},max:10},
 mine:{name:'철광산',icon:'⛏️',desc:'연구와 군사 훈련에 필요한 철광석을 생산합니다.',cost:{gold:230,wood:160,stone:90},req:2,max:10},
 house:{name:'주택',icon:'🏠',desc:'인구 수용 한도를 12명씩 늘립니다.',cost:{gold:100,wood:100,stone:25},max:10},
 market:{name:'시장',icon:'⚖️',desc:'매초 금화를 얻고 교역 조건을 개선합니다.',cost:{gold:250,wood:150,stone:60},req:2,max:10},
 barracks:{name:'병영',icon:'⚔️',desc:'병사 훈련 시설 및 군사 수용량을 늘립니다.',cost:{gold:300,wood:140,stone:100},max:10},
 wall:{name:'성채',icon:'🛡️',desc:'왕국 방어력을 늘리고 민심을 안정시킵니다.',cost:{gold:220,wood:80,stone:200},req:2,max:10},
 academy:{name:'왕립 학당',icon:'📚',desc:'연구를 해금하고 민심을 높입니다.',cost:{gold:350,wood:160,stone:120},req:2,max:10},
 warehouse:{name:'창고',icon:'📦',desc:'자원 최대 저장량을 늘립니다.',cost:{gold:180,wood:160,stone:60},max:10}
};
RK.research=[
 {id:'agriculture',name:'윤작법',icon:'🌿',desc:'식량 생산 +35%',cost:{gold:300,food:220},req:1},
 {id:'woodcraft',name:'정밀 벌목술',icon:'🪓',desc:'목재 생산 +35%',cost:{gold:450,wood:250},req:1},
 {id:'masonry',name:'석조 공학',icon:'⚒️',desc:'석재 생산 +35%',cost:{gold:550,stone:220},req:1},
 {id:'metallurgy',name:'제철 기술',icon:'⛏️',desc:'철 생산 +50%',cost:{gold:750,iron:100},req:2},
 {id:'commerce',name:'황금 교역로',icon:'⚖️',desc:'금화 생산 +25%',cost:{gold:800,food:400,wood:150},req:2},
 {id:'strategy',name:'제국의 군사학',icon:'⚔️',desc:'부대 공격력 +30%',cost:{gold:1000,iron:180,food:300},req:2},
 {id:'civil',name:'백성의 헌장',icon:'📜',desc:'민심 +8, 인구 성장 속도 +50%',cost:{gold:1200,stone:300},req:3},
 {id:'engineering',name:'제국 건축술',icon:'🏛️',desc:'모든 건설·강화 비용 −15%',cost:{gold:1600,wood:450,stone:450,iron:100},req:3}
];
RK.units={
 infantry:{name:'보병',icon:'⚔️',power:5,cost:{gold:30,food:35,wood:10},need:1,desc:'병영 1단계'},
 archer:{name:'궁병',icon:'🏹',power:8,cost:{gold:45,food:40,wood:30},need:2,desc:'병영 2단계'},
 knight:{name:'기사',icon:'🐎',power:18,cost:{gold:100,food:85,iron:35},need:3,desc:'병영 3단계'}
};
RK.territories=[
 {name:'녹풍 마을',icon:'🌾',power:25,cost:120,reward:{gold:360,food:450},income:{food:2.5}},
 {name:'안개 숲',icon:'🌲',power:65,cost:220,reward:{gold:500,wood:700},income:{wood:3}},
 {name:'회색 협곡',icon:'⛰️',power:120,cost:350,reward:{gold:800,stone:900},income:{stone:3.5}},
 {name:'은빛 광맥',icon:'⛏️',power:200,cost:500,reward:{gold:1200,iron:450},income:{iron:2.5}},
 {name:'붉은 성채',icon:'🏯',power:320,cost:700,reward:{gold:2200,stone:1200},income:{gold:5}},
 {name:'금빛 왕도',icon:'👑',power:500,cost:1000,reward:{gold:4000,food:3000,iron:700},income:{gold:9,food:5}}
];
RK.quests=[
 {name:'왕국의 기초',desc:'주택을 1개 건설하세요.',test:s=>s.tiles.some(t=>t?.type==='house'),reward:{gold:250,wood:120}},
 {name:'풍요의 대지',desc:'농장 총 레벨을 3 이상으로 높이세요.',test:s=>RK.level('farm',s)>=3,reward:{gold:350,food:400,wood:160}},
 {name:'왕의 권위',desc:'왕궁을 2레벨로 강화하세요.',test:s=>RK.level('castle',s)>=2,reward:{gold:500,stone:200}},
 {name:'왕국 수호대',desc:'보병·궁병·기사 총 10명을 모집하세요.',test:s=>RK.armyCount(s)>=10,reward:{gold:600,food:500}},
 {name:'첫 번째 영토',desc:'녹풍 마을을 정복하세요.',test:s=>s.conquered>=1,reward:{gold:750,wood:250,stone:250}},
 {name:'지식의 시대',desc:'연구를 3개 완료하세요.',test:s=>s.research.length>=3,reward:{gold:1200,iron:250}},
 {name:'대제국의 탄생',desc:'6개 영토를 모두 정복하세요.',test:s=>s.conquered>=6,reward:{gold:8000,food:4000,stone:3000}}
];
