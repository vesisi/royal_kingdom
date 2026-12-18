'use strict';
(()=>{
 const $=id=>document.getElementById(id),s=()=>RK.state,esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),fmt=n=>Math.floor(n).toLocaleString('ko-KR'),date=age=>{const day=Math.floor(age/60);return (Math.floor(day/30)+1)+'년 '+(day%30+1)+'일';};
 let tab='build',selected=14,training=1,tradeRes='wood',tradeQty=50,toastTimer,wasEvent=null;
 const costHTML=cost=>'<span class="cost">'+Object.entries(cost).map(([k,v])=>'<span class="'+(s().resources[k]+1e-7<v?'neg':'')+'">'+RK.resources[k][1]+' '+fmt(v)+'</span>').join('')+'</span>';
 const rewardHTML=reward=>'<span class="cost">'+Object.entries(reward).map(([k,v])=>'<span>'+RK.resources[k][1]+' +'+fmt(v)+'</span>').join('')+'</span>';
 const btn=(label,action,param,disabled=false,cls='primary')=>'<button class="'+cls+'" data-action="'+action+'" data-param="'+esc(param)+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
 const metric=(name,value)=>'<div class="metric"><span>'+name+'</span><b>'+value+'</b></div>';
 const entry=(icon,title,desc,extra,badge='')=>'<article class="entry"><div class="entry-icon">'+icon+'</div><div><div class="entry-head"><h3>'+title+'</h3>'+badge+'</div><p>'+desc+'</p>'+extra+'</div></article>';
 const tag=(v,done=false)=>'<span class="badge '+(done?'done':'')+'">'+v+'</span>';
 function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2500);}
 RK.toast=toast;
 function notification(msg){if(msg===true){RK.save();renderAll();toast('전하의 명령을 수행했습니다.');}else toast(msg);}
 function renderStats(){
  const state=s(),rates=RK.rates(state),cap=RK.cap(state);
  $('resources').innerHTML=Object.entries(RK.resources).map(([k,[name,icon]])=>'<div class="resource"><div class="resicon">'+icon+'</div><div><small>'+name+'</small><b>'+fmt(state.resources[k])+'</b><small class="rate '+(rates[k]<0?'neg':'')+'">'+(rates[k]>=0?'+':'')+rates[k].toFixed(1)+'/초 · 한도 '+fmt(cap)+'</small></div></div>').join('');
  $('stats').innerHTML=[['인구','👥 '+fmt(state.pop)+' / '+RK.popCap()],['민심','♥ '+Math.floor(state.happiness)+'%'],['병력','⚔ '+RK.armyCount()+' / '+RK.armyCap()],['공격력','⚑ '+fmt(RK.power())],['방어력','🛡 '+fmt(RK.defense())],['영토','♜ '+state.conquered+' / '+RK.territories.length]].map(([a,b])=>'<div class="stat"><span>'+a+'</span><b>'+b+'</b></div>').join('');
  $('date').textContent='건국 '+date(state.age);$('pause').textContent=state.paused?'▶':'Ⅱ';$('pause').title=state.paused?'게임 재개':'일시정지';
  $('kingdom-title').textContent=state.name+' · '+(state.paused?'일시정지 중':'왕국을 건설하고 제국을 이끄세요.');
  const progress=Math.min(100,Math.floor(RK.level('castle')*5+state.conquered*8+state.research.length*2+state.claimed.length*2.5));
  $('rank').textContent=state.conquered===6?'황금 제국':progress>=65?'광대한 왕국':progress>=35?'번영 왕국':progress>=18?'성장 왕국':'개척 왕국';
  $('progress').style.width=progress+'%';$('progress-label').textContent='발전도 '+progress+'%';
  const q=RK.quests.find((q,i)=>!state.claimed.includes(i));$('quest').textContent=q?(q.test(state)?'✓ 달성! 보상을 수령하세요. ': '')+q.desc:'모든 왕실 임무를 완수했습니다!';
  $('map-status').textContent='영지 · '+state.tiles.filter(Boolean).length+' / 36 부지';
 }
 function renderSlots(){const state=s();$('slots').innerHTML=state.tiles.map((t,i)=>'<button class="slot '+(t?'occupied':'')+(i===selected?' selected':'')+'" data-slot="'+i+'" title="'+(t?RK.buildings[t.type].name+' '+t.level:'빈 부지 '+(i+1))+'" aria-pressed="'+(i===selected)+'">'+(t?RK.buildings[t.type].icon+' '+RK.buildings[t.type].name+' '+t.level:'＋ '+(i+1))+'</button>').join('');}
 function renderLog(){$('log').innerHTML=s().logs.map(l=>'<div class="logrow"><time>'+date(l.age)+'</time><span>'+esc(l.text)+'</span></div>').join('');$('event-count').textContent='최근 '+s().logs.length+'건';}
 function buildView(){
  const t=s().tiles[selected],d=t?RK.buildings[t.type]:null;
  let html='<div class="selection"><h3>'+(t?d.icon+' '+d.name+' · Lv.'+t.level:'＋ 빈 부지 '+(selected+1))+'</h3><div class="hint">'+(t?d.desc:'이 부지에 새 건물을 건설할 수 있습니다.')+'</div>';
  if(t){const max=t.level>=d.max,cost=RK.cost(t.type,t.level);html+='<div class="row">'+(max?'최대 레벨':costHTML(cost))+btn(max?'강화 완료':'Lv.'+(t.level+1)+' 강화','upgrade',selected,max||!RK.can(cost))+'</div>';}
  html+='</div><div class="section-title">건물 목록</div><div class="hint">지도에서 빈 부지를 고르고 건설하세요. 기존 건물은 위에서 강화할 수 있습니다.</div>';
  for(const [id,b] of Object.entries(RK.buildings)){if(id==='castle')continue;const cost=RK.cost(id),locked=RK.level('castle')<(b.req||1),empty=s().tiles.indexOf(null);
   html+=entry(b.icon,b.name,b.desc,'<div class="row">'+costHTML(cost)+btn(locked?'왕궁 Lv.'+b.req:'건설','build',id,locked||empty<0||!RK.can(cost))+'</div>',tag('총 Lv.'+RK.level(id)));
  }return html;
 }
 function economyView(){
  const rates=RK.rates(),resourceOptions=Object.entries(RK.resources).filter(([k])=>k!=='gold').map(([k,[n,i]])=>'<option value="'+k+'" '+(tradeRes===k?'selected':'')+'>'+i+' '+n+'</option>').join('');
  const base={food:1,wood:1.5,stone:2,iron:3}[tradeRes],discount=Math.max(.7,1-RK.level('market')*.03),buy=Math.ceil(tradeQty*base*1.35*discount),sell=Math.floor(tradeQty*base*.7/discount);
  return '<div class="group"><h3>왕국 세율</h3><div class="hint">높은 세율은 금화를 더 얻지만 장기적으로 민심이 내려갑니다.</div><div class="row"><select id="tax"><option value=".65" '+(s().tax===.65?'selected':'')+'>낮은 세율 · 민심 우선</option><option value="1" '+(s().tax===1?'selected':'')+'>보통 세율 · 균형</option><option value="1.55" '+(s().tax===1.55?'selected':'')+'>높은 세율 · 금화 우선</option></select></div>'+metric('현재 민심',Math.floor(s().happiness)+'%')+metric('인구 수용량',fmt(s().pop)+' / '+RK.popCap())+'</div><div class="group"><h3>왕실 교역소</h3><div class="hint">시장 레벨이 높으면 교역 가격이 유리해집니다.</div><div class="trade-grid"><label>자원<select id="trade-res">'+resourceOptions+'</select></label><label>수량<select id="trade-qty">'+[50,100,250].map(q=>'<option '+(tradeQty===q?'selected':'')+'>'+q+'</option>').join('')+'</select></label>'+btn('구매 · '+fmt(buy)+' 🪙','trade','buy',s().resources.gold<buy||s().resources[tradeRes]+tradeQty>RK.cap())+btn('판매 · '+fmt(sell)+' 🪙','trade','sell',s().resources[tradeRes]<tradeQty||s().resources.gold+sell>RK.cap(),'outline')+'</div></div><div class="group"><h3>실시간 순생산량</h3>'+Object.entries(rates).map(([k,v])=>metric(RK.resources[k][1]+' '+RK.resources[k][0],(v>=0?'+':'')+v.toFixed(2)+'/초')).join('')+'</div>';
 }
 function researchView(){return '<div class="section-title">왕립 학당 · Lv.'+RK.maxLevel('academy')+'</div><div class="hint">학당을 건설하고 강화하면 영구적인 기술 보너스를 연구할 수 있습니다.</div>'+RK.research.map(r=>{const done=s().research.includes(r.id),lock=RK.maxLevel('academy')<r.req;return entry(r.icon,r.name,r.desc,'<div class="row">'+(done?'연구 적용 중':costHTML(r.cost))+btn(done?'완료':lock?'학당 Lv.'+r.req:'연구','research',r.id,done||lock||!RK.can(r.cost))+'</div>',tag(done?'완료':'학당 '+r.req+'단계',done));}).join('');}
 function militaryView(){return '<div class="group"><h3>제국의 군대</h3>'+metric('공격력',RK.power())+metric('방어력',RK.defense())+metric('훈련 수용량',RK.armyCount()+' / '+RK.armyCap())+'<div class="hint">병사는 백성 인구와 병영 수용량을 사용합니다. 원정 및 유지에 자원이 필요합니다.</div><label class="muted">모집 인원 <select id="training">'+[1,5,10].map(i=>'<option value="'+i+'" '+(training===i?'selected':'')+'>'+i+'명</option>').join('')+'</select></label></div>'+Object.entries(RK.units).map(([k,u])=>{const cost=Object.fromEntries(Object.entries(u.cost).map(([r,v])=>[r,v*training]));const lock=RK.maxLevel('barracks')<u.need;return entry(u.icon,u.name+' · '+s().army[k]+'명','공격력 '+u.power+' · '+u.desc,'<div class="row">'+costHTML(cost)+btn(lock?'병영 Lv.'+u.need:'모집','train',k,lock||!RK.can(cost)||RK.armyCount()+training>Math.min(RK.armyCap(),Math.floor(s().pop)))+btn('1명 해산','release',k,s().army[k]<1,'outline')+'</div>');}).join('');}
 function worldView(){return '<div class="section-title">대륙의 6개 영토</div><div class="hint">인접한 영토부터 정복하세요. 전투는 공격력이 필요하며, 승리 후 일부 병력이 손실될 수 있습니다. 협약은 매초 금화 +1.1(민심 보정)을 제공합니다.</div>'+RK.territories.map((t,i)=>{const done=i<s().conquered,available=i===s().conquered,ally=s().allies.includes(i);return entry(t.icon,t.name,'필요 공격력 '+t.power+' · 원정 식량 '+t.cost+' · '+Object.entries(t.income).map(([k,v])=>RK.resources[k][0]+' +'+v+'/초').join(', '),'<div class="row">'+(done?'영토 생산 중':rewardHTML(t.reward))+(done?'':btn(available?'정복':'잠김','attack',i,!available||RK.power()<t.power||s().resources.food<t.cost))+'</div>'+(!done?'<div class="row" style="margin-top:6px"><span class="muted">'+(ally?'교역 협약 체결됨':'교역 협약 '+fmt(200+i*150)+' 금화')+'</span>'+btn(ally?'협약 완료':'협약','ally',i,ally||s().resources.gold<200+i*150,'outline')+'</div>':''),tag(done?'정복 완료':available?'인접 영토':'미개척',done));}).join('');}
 function questView(){return '<div class="section-title">왕실 임무 · '+s().claimed.length+' / '+RK.quests.length+'</div><div class="hint">왕국을 발전시키고 임무 보상을 받으세요.</div>'+RK.quests.map((q,i)=>{const done=s().claimed.includes(i),ready=q.test(s());return entry('🏅',q.name,q.desc,'<div class="row">'+rewardHTML(q.reward)+btn(done?'수령 완료':'보상 수령','claim',i,done||!ready)+'</div>',tag(done?'완료':ready?'달성':'진행 중',done||ready));}).join('');}
 function renderContent(){
  const content=$('content'),scroll=content.scrollTop;let html='';
  if(s().event!==null){const e=RK.EVENTS[s().event];html+='<div class="selection"><h3>'+e.icon+' 왕실 소식: '+e.name+'</h3><div class="row"><span class="muted">전하의 결정을 기다립니다.</span>'+btn('결정하기','event','')+'</div></div>';}
  html+=({build:buildView,economy:economyView,research:researchView,military:militaryView,world:worldView,quest:questView}[tab]||buildView)();
  content.innerHTML=html;content.scrollTop=scroll;
  document.querySelectorAll('#tabs button').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-pressed',String(b.dataset.tab===tab));});
 }
 function renderAll(){renderStats();renderSlots();renderContent();renderLog();RK.map.select(selected);}
 RK.selectSlot=i=>{if(i<0||i>=36||!Number.isInteger(i))return;selected=i;tab='build';renderSlots();renderContent();RK.map.select(selected);};
 function openModal(html){$('modal-body').innerHTML=html;if(!$('modal').open)$('modal').showModal();}
 function settings(){
  openModal('<h2>왕실 설정</h2><p>게임 데이터는 이 브라우저에만 저장됩니다. 기기를 바꾸거나 브라우저 데이터를 삭제하기 전, 저장 파일을 내보내세요.</p><label for="realm-name">왕국 이름</label><input id="realm-name" maxlength="30" value="'+esc(s().name)+'"><div class="dialog-actions">'+btn('이름 적용','rename','')+btn('저장 내보내기','export','','', 'outline')+btn('저장 불러오기','import','','','outline')+'</div><div class="dialog-actions">'+btn('새 게임','reset-confirm','',false,'danger')+btn('닫기','close','',false,'outline')+'</div>');
 }
 function eventModal(){const e=RK.EVENTS[s().event];if(!e)return;openModal('<div class="event-icon">'+e.icon+'</div><h2>'+e.name+'</h2><p>'+e.desc+'</p>'+e.choices.map((c,i)=>'<div class="selection"><h3>'+c.label+'</h3><div class="row">'+(c.cost?costHTML(c.cost):'')+(c.gain?rewardHTML(c.gain):'')+(c.happy?'민심 +'+c.happy:'')+btn('선택','resolve-event',i,c.cost&&!RK.can(c.cost))+'</div></div>').join('')+'<div class="dialog-actions">'+btn('나중에 결정','close','',false,'outline')+'</div>');}
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.tab){tab=b.dataset.tab;renderContent();$('content').scrollTop=0;return;}
  if(b.dataset.slot!==undefined){RK.selectSlot(Number(b.dataset.slot));return;}
  const a=b.dataset.action,p=b.dataset.param;if(!a)return;
  let result;
  switch(a){
   case 'build':{let i=s().tiles[selected]?s().tiles.indexOf(null):selected;result=RK.build(i,p);if(result===true)selected=i;break;}
   case 'upgrade':result=RK.upgrade(Number(p));break;
   case 'research':result=RK.study(p);break;
   case 'train':result=RK.train(p,training);break;
   case 'release':result=RK.release(p);break;
   case 'trade':result=RK.trade(p,tradeRes,tradeQty);break;
   case 'attack':result=RK.attack(Number(p));break;
   case 'ally':result=RK.ally(Number(p));break;
   case 'claim':result=RK.claim(Number(p));break;
   case 'event':eventModal();return;
   case 'resolve-event':result=RK.resolveEvent(Number(p));if(result===true)$('modal').close();break;
   case 'close':$('modal').close();return;
   case 'rename':s().name=$('realm-name').value.trim().slice(0,30)||'황실 왕국';$('modal').close();result=true;break;
   case 'export':RK.exportSave();toast('저장 파일을 내보냈습니다.');return;
   case 'import':$('import-file').click();return;
   case 'reset-confirm':openModal('<h2>새 왕국을 시작할까요?</h2><p>현재 진행 상태가 삭제됩니다. 필요한 경우 저장 파일을 먼저 내보내세요.</p><div class="dialog-actions">'+btn('초기화','reset','',false,'danger')+btn('취소','close','',false,'outline')+'</div>');return;
   case 'reset':RK.state=RK.fresh();selected=14;tab='build';wasEvent=null;$('modal').close();result=true;break;
  }if(result!==undefined)notification(result);
 });
 $('content').addEventListener('change',e=>{switch(e.target.id){case 'tax':s().tax=Number(e.target.value);RK.log('세율 정책을 변경했습니다.');RK.save();renderLog();break;case 'trade-res':tradeRes=e.target.value;break;case 'trade-qty':tradeQty=Number(e.target.value);break;case 'training':training=Number(e.target.value);break;}renderStats();renderContent();});
 $('settings').onclick=settings;
 $('save').onclick=()=>toast(RK.save()?'왕국을 저장했습니다.':'저장 실패: 저장 파일 내보내기를 이용하세요.');
 $('pause').onclick=()=>{s().paused=!s().paused;RK.save();renderStats();toast(s().paused?'일시정지되었습니다.':'왕국의 시간이 다시 흐릅니다.');};
 $('zoom-out').onclick=()=>RK.map.zoom(-.15);$('zoom-in').onclick=()=>RK.map.zoom(.15);$('map-reset').onclick=RK.map.reset;
 $('import-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>1000000)throw Error('파일이 너무 큽니다.');const imported=RK.validate(JSON.parse(await file.text()));if(!confirm('현재 왕국을 불러온 데이터로 교체할까요?'))return;RK.state=imported;RK.state.savedAt=Date.now();selected=RK.state.tiles.findIndex(t=>t?.type==='castle');tab='build';wasEvent=null;RK.save();$('modal').close();renderAll();toast('왕국 저장 데이터를 불러왔습니다.');}catch(err){toast(err.message||'불러오기에 실패했습니다.');}finally{e.target.value='';}};
 const message=RK.load();selected=s().tiles.findIndex(t=>t?.type==='castle');renderAll();if(message)toast(message);
 let last=Date.now(),lastUI=0,lastSave=Date.now();
 setInterval(()=>{
  const now=Date.now(),dt=Math.min(28800,Math.max(0,(now-last)/1000));last=now;RK.advance(dt,s(),dt>5);
  renderStats();
  if(now-lastUI>=1500&&!$('content').contains(document.activeElement)){renderContent();renderLog();lastUI=now;}
  if(s().event!==wasEvent){wasEvent=s().event;if(wasEvent!==null){renderContent();renderLog();toast('새로운 왕실 소식이 도착했습니다!');}}
  if(now-lastSave>=15000){RK.save();lastSave=now;}
 },1000);
 addEventListener('pagehide',()=>{RK.advance(Math.max(0,(Date.now()-last)/1000),s());RK.save();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){const now=Date.now();RK.advance(Math.max(0,(now-last)/1000),s());last=now;RK.save();}});
})();
