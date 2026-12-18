'use strict';
RK.fresh=()=>{
 const tiles=Array(36).fill(null); [[14,'castle'],[28,'farm'],[19,'lumber'],[10,'quarry']].forEach(([i,type])=>tiles[i]={type,level:1});
 return {version:1,name:'황실 왕국',resources:{gold:650,food:450,wood:390,stone:270,iron:60},tiles,pop:18,happiness:80,tax:1,research:[],army:{infantry:0,archer:0,knight:0},conquered:0,allies:[],claimed:[],age:0,nextEvent:130,event:null,logs:[{age:0,text:'왕국이 건국되었습니다. 전하의 위대한 여정을 시작하세요.'}],savedAt:Date.now(),paused:false};
};
RK.state=RK.fresh();
RK.level=(type,s=RK.state)=>s.tiles.reduce((a,t)=>a+(t?.type===type?t.level:0),0);
RK.maxLevel=(type,s=RK.state)=>Math.max(0,...s.tiles.filter(t=>t?.type===type).map(t=>t.level));
RK.armyCount=(s=RK.state)=>Object.values(s.army).reduce((a,b)=>a+b,0);
RK.cap=(s=RK.state)=>2200+RK.level('castle',s)*1000+RK.level('warehouse',s)*3000+500*s.conquered;
RK.popCap=(s=RK.state)=>25+RK.level('castle',s)*15+RK.level('house',s)*12;
RK.armyCap=(s=RK.state)=>RK.level('barracks',s)*15;
RK.power=(s=RK.state)=>Math.floor(Object.keys(RK.units).reduce((a,k)=>a+s.army[k]*RK.units[k].power,0)*(s.research.includes('strategy')?1.3:1));
RK.defense=(s=RK.state)=>RK.level('wall',s)*18+RK.level('castle',s)*10+Math.floor(RK.power(s)*.45);
RK.rates=(s=RK.state)=>{
 const L=t=>RK.level(t,s), R=id=>s.research.includes(id), army=RK.armyCount(s), happy=.65+.35*s.happiness/100;
 const rates={gold:(L('castle')*1.8+s.pop*.055*s.tax+L('market')*2.4)*(R('commerce')?1.25:1),food:L('farm')*4.2*(R('agriculture')?1.35:1),wood:L('lumber')*2.8*(R('woodcraft')?1.35:1),stone:L('quarry')*2.1*(R('masonry')?1.35:1),iron:L('mine')*1.65*(R('metallurgy')?1.5:1)};
 for(let i=0;i<s.conquered;i++)for(const [k,v] of Object.entries(RK.territories[i].income))rates[k]+=v;
 for(const i of s.allies) rates.gold+=1.1;
 Object.keys(rates).forEach(k=>rates[k]*=happy);
 rates.food-=s.pop*.045+army*.055;rates.gold-=army*.045;
 return rates;
};
RK.add=(rewards,s=RK.state)=>Object.entries(rewards).forEach(([k,v])=>s.resources[k]=Math.max(0,Math.min(RK.cap(s),s.resources[k]+v)));
RK.can=(cost,s=RK.state)=>Object.entries(cost).every(([k,v])=>s.resources[k]+1e-7>=v);
RK.pay=(cost,s=RK.state)=>{if(!RK.can(cost,s))return false;RK.add(Object.fromEntries(Object.entries(cost).map(([k,v])=>[k,-v])),s);return true;};
RK.cost=(type,level=0,s=RK.state)=>Object.fromEntries(Object.entries(RK.buildings[type].cost).map(([k,v])=>[k,Math.ceil(v*(level?1.1*Math.pow(1.55,level-1):1)*(s.research.includes('engineering')?.85:1))]));
RK.log=(text,s=RK.state)=>{s.logs.unshift({age:s.age,text});s.logs=s.logs.slice(0,50);};
RK.build=(index,type)=>{
 const s=RK.state,d=RK.buildings[type];if(!d||type==='castle'||!Number.isInteger(index)||index<0||index>=36||s.tiles[index]||RK.level('castle')<(d.req||1))return '건설할 수 없는 부지입니다.';
 if(!RK.pay(RK.cost(type)))return '자원이 부족합니다.';
 s.tiles[index]={type,level:1};RK.log(d.name+' 건설 완료');return true;
};
RK.upgrade=(index)=>{
 const s=RK.state,t=s.tiles[index];if(!t)return '건물이 없습니다.';const d=RK.buildings[t.type];if(t.level>=d.max)return '최대 레벨입니다.';
 if(!RK.pay(RK.cost(t.type,t.level)))return '자원이 부족합니다.';
 t.level++;RK.log(d.name+' Lv.'+t.level+' 강화 완료');return true;
};
RK.study=id=>{
 const s=RK.state,d=RK.research.find(r=>r.id===id);if(!d||s.research.includes(id)||RK.maxLevel('academy')<d.req)return '연구 조건이 부족합니다.';
 if(!RK.pay(d.cost))return '자원이 부족합니다.';s.research.push(id);if(id==='civil')s.happiness=Math.min(100,s.happiness+8);RK.log(d.name+' 연구 완료');return true;
};
RK.train=(type,num)=>{
 const s=RK.state,d=RK.units[type];if(!d||![1,5,10].includes(num)||RK.maxLevel('barracks')<d.need)return '병영 조건이 부족합니다.';
 if(RK.armyCount()+num>RK.armyCap()||RK.armyCount()+num>Math.floor(s.pop))return '병영 수용량 또는 인구가 부족합니다.';
 if(!RK.pay(Object.fromEntries(Object.entries(d.cost).map(([k,v])=>[k,v*num]))))return '자원이 부족합니다.';
 s.army[type]+=num;RK.log(d.name+' '+num+'명 모집 완료');return true;
};
RK.release=(type)=>{if(!RK.units[type]||RK.state.army[type]<1)return '해산할 병사가 없습니다.';RK.state.army[type]--;RK.log(RK.units[type].name+' 1명 해산');return true;};
RK.claim=i=>{
 const s=RK.state,q=RK.quests[i];if(!q||s.claimed.includes(i)||!q.test(s))return '아직 달성하지 못한 임무입니다.';
 s.claimed.push(i);RK.add(q.reward);RK.log('임무 완료: '+q.name);return true;
};
RK.attack=i=>{
 const s=RK.state,t=RK.territories[i];if(!t||i!==s.conquered)return '인접한 다음 영토만 정복할 수 있습니다.';
 if(RK.power()<t.power)return '공격력이 부족합니다.';
 if(!RK.pay({food:t.cost}))return '원정 식량이 부족합니다.';
 // Stronger armies lose fewer units; always preserve at least one if possible.
 let remaining=Math.min(Math.max(0,RK.armyCount()-1),Math.floor(RK.armyCount()*Math.max(.04,.20-(RK.power()/t.power-1)*.10))),lost=remaining;
 for(const k of ['infantry','archer','knight']){const n=Math.min(s.army[k],remaining);s.army[k]-=n;remaining-=n;}
 s.conquered++;s.allies=s.allies.filter(a=>a!==i);RK.add(t.reward);s.happiness=Math.min(100,s.happiness+5);RK.log(t.name+' 정복 성공! 병사 '+lost+'명 손실.');return true;
};
RK.trade=(direction,resource,qty)=>{
 if(!['buy','sell'].includes(direction)||resource==='gold'||!RK.resources[resource]||![50,100,250].includes(qty))return '교역 설정을 확인하세요.';
 const base={food:1,wood:1.5,stone:2,iron:3}[resource],discount=Math.max(.7,1-RK.level('market')*.03),fee=direction==='buy'?Math.ceil(qty*base*1.35*discount):Math.floor(qty*base*.7/discount);
 const cost=direction==='buy'?{gold:fee}:{[resource]:qty},gain=direction==='buy'?{[resource]:qty}:{gold:fee};
 if(Object.entries(gain).some(([k,v])=>RK.state.resources[k]+v>RK.cap()))return '저장 공간이 부족합니다.';
 if(!RK.pay(cost))return '교역 자원이 부족합니다.';RK.add(gain);RK.log('교역: '+RK.resources[resource][0]+' '+qty+' '+(direction==='buy'?'구매':'판매'));return true;
};
RK.ally=i=>{const s=RK.state,t=RK.territories[i];if(!t||i<s.conquered||s.allies.includes(i))return '협약할 수 없습니다.';if(!RK.pay({gold:200+i*150}))return '협약 금화가 부족합니다.';s.allies.push(i);RK.log(t.name+'과 교역 협약 체결');return true;};
RK.EVENTS=[
 {name:'풍년의 축복',icon:'🌾',desc:'올해 곡식이 풍성합니다. 왕실 창고를 채울까요, 백성에게 나눌까요?',choices:[{label:'곡식 비축',gain:{food:300},happy:0},{label:'백성에게 배급',gain:{food:100},happy:8}]},
 {name:'순회 상인의 방문',icon:'🐫',desc:'먼 왕국의 상인이 희귀한 광석을 가져왔습니다.',choices:[{label:'금화 150으로 철 120 구매',cost:{gold:150},gain:{iron:120}},{label:'통행세 받기',gain:{gold:75}}]},
 {name:'왕국의 축제',icon:'🎉',desc:'백성들이 왕국의 번영을 기념하고 싶어합니다.',choices:[{label:'식량 120으로 대축제',cost:{food:120},happy:12},{label:'작은 축제',happy:3}]},
 {name:'산림에서 발견한 보물',icon:'💎',desc:'벌목꾼이 오래된 창고를 발견했습니다.',choices:[{label:'왕실 금고로',gain:{gold:250}},{label:'건설 재료 확보',gain:{wood:200,stone:150}}]},
 {name:'가뭄의 전조',icon:'☀️',desc:'비가 줄고 농사에 어려움이 생겼습니다.',choices:[{label:'금화 100으로 관개 지원',cost:{gold:100},happy:7},{label:'저장 식량 사용',cost:{food:100}}]}
];
RK.resolveEvent=i=>{const s=RK.state,e=RK.EVENTS[s.event],c=e?.choices[i];if(!c)return '진행 중인 이벤트가 없습니다.';if(c.cost&&!RK.pay(c.cost))return '필요한 자원이 부족합니다.';if(c.gain)RK.add(c.gain);s.happiness=Math.max(10,Math.min(100,s.happiness+(c.happy||0)));RK.log(e.name+' — '+c.label);s.event=null;s.nextEvent=s.age+145+Math.random()*90;return true;};
RK.advance=(seconds,s=RK.state,offline=false)=>{
 if(!Number.isFinite(seconds)||seconds<=0||s.paused)return;
 seconds=Math.min(seconds,28800);
 // Production is calculated in short intervals, including population and upkeep.
 while(seconds>0){const dt=Math.min(seconds,offline?30:1),rates=RK.rates(s),beforeFood=s.resources.food;
  RK.add(Object.fromEntries(Object.entries(rates).map(([k,v])=>[k,v*dt])),s);
  const starving=beforeFood<=.01&&rates.food<0;
  const target=starving?25:s.tax===.65?95:s.tax===1.55?57:82;
  s.happiness=Math.max(10,Math.min(100,s.happiness+(target+Math.min(10,RK.level('wall',s)*.6+RK.level('academy',s)*.8)+(s.research.includes('civil')?5:0)-s.happiness)*Math.min(1,dt*.012)));
  if(starving)s.pop=Math.max(Math.max(1,RK.armyCount(s)),s.pop-dt*.025);else if(s.happiness>45&&s.resources.food>0)s.pop=Math.min(RK.popCap(s),s.pop+dt*.026*(s.research.includes('civil')?1.5:1)*(s.happiness/80));
  s.age+=dt;seconds-=dt;
 }
 if(s.event===null&&s.age>=s.nextEvent){s.event=Math.floor(Math.random()*RK.EVENTS.length);RK.log('왕실에 새로운 소식이 도착했습니다.',s);}
};
