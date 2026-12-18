'use strict';
RK.storageKey='vesisi_royal_kingdom_v1';
RK.validate=raw=>{
 if(!raw||raw.version!==1||!Array.isArray(raw.tiles)||raw.tiles.length!==36||!raw.resources||!raw.army)throw Error('지원하지 않는 저장 데이터입니다.');
 const s=RK.fresh(),number=(v,min,max,def)=>typeof v==='number'&&Number.isFinite(v)?Math.min(max,Math.max(min,v)):def;
 s.name=typeof raw.name==='string'?raw.name.trim().slice(0,30)||s.name:s.name;
 s.tiles=raw.tiles.map(t=>{if(!t)return null;if(!Object.hasOwn(RK.buildings,t.type))throw Error('잘못된 건물 데이터입니다.');return {type:t.type,level:Math.floor(number(t.level,1,RK.buildings[t.type].max,1))};});
 if(s.tiles.filter(t=>t?.type==='castle').length!==1)throw Error('왕궁 데이터가 올바르지 않습니다.');
 s.conquered=Math.floor(number(raw.conquered,0,RK.territories.length,0));
 Object.keys(s.resources).forEach(k=>s.resources[k]=number(raw.resources[k],0,RK.cap(s),s.resources[k]));
 s.pop=number(raw.pop,1,RK.popCap(s),18);s.happiness=number(raw.happiness,10,100,80);s.tax=[.65,1,1.55].includes(raw.tax)?raw.tax:1;
 s.research=Array.isArray(raw.research)?[...new Set(raw.research.filter(id=>RK.research.some(r=>r.id===id)))]:[];
 let remaining=Math.min(RK.armyCap(s),Math.floor(s.pop));Object.keys(s.army).forEach(k=>{s.army[k]=Math.floor(number(raw.army[k],0,remaining,0));remaining-=s.army[k];});
 s.allies=Array.isArray(raw.allies)?[...new Set(raw.allies.filter(i=>Number.isInteger(i)&&i>=s.conquered&&i<RK.territories.length))]:[];
 s.claimed=Array.isArray(raw.claimed)?[...new Set(raw.claimed.filter(i=>Number.isInteger(i)&&i>=0&&i<RK.quests.length))]:[];
 s.age=number(raw.age,0,1e11,0);s.nextEvent=number(raw.nextEvent,0,1e11,s.age+140);
 s.event=Number.isInteger(raw.event)&&raw.event>=0&&raw.event<RK.EVENTS.length?raw.event:null;
 s.logs=Array.isArray(raw.logs)?raw.logs.filter(l=>l&&typeof l.text==='string').slice(0,50).map(l=>({age:number(l.age,0,s.age,0),text:l.text.slice(0,200)})):s.logs;
 s.savedAt=number(raw.savedAt,0,Date.now(),Date.now());s.paused=raw.paused===true;
 return s;
};
RK.save=()=>{try{RK.state.savedAt=Date.now();localStorage.setItem(RK.storageKey,JSON.stringify(RK.state));return true;}catch(e){return false;}};
RK.load=()=>{
 try{const raw=localStorage.getItem(RK.storageKey);if(!raw)return '';const s=RK.validate(JSON.parse(raw));RK.state=s;const dt=Math.min(28800,Math.max(0,(Date.now()-s.savedAt)/1000));if(dt>=30&&!s.paused){RK.advance(dt,s,true);RK.log('부재 중 '+Math.floor(dt/60)+'분 '+Math.floor(dt%60)+'초 동안 생산을 완료했습니다.');RK.save();return '부재 중 생산을 반영했습니다 (최대 8시간).';}return '';}
 catch(e){return '저장 데이터를 읽지 못했습니다. 새 왕국으로 시작합니다.';}
};
RK.exportSave=()=>{RK.save();const blob=new Blob([JSON.stringify(RK.state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='royal_kingdom_save.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
