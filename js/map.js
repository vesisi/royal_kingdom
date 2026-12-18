'use strict';
RK.map=(()=>{
 const canvas=document.getElementById('map'),ctx=canvas.getContext('2d');
 let scale=1,base=1,w=0,h=0,ox=0,oy=0,zoom=1,selected=14;
 const TW=104,TH=52,px=(x,y)=>[(x-y)*TW/2,(x+y)*TH/2];
 const rng=(a,b=0)=>{let n=Math.sin(a*127.1+b*311.7+2.5)*43758.5453;return n-Math.floor(n);};
 function poly(points,fill,stroke='',width=1){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
 function ellipse(x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
 function line(points,color,width=1){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
 function diamond(x,y,rx,ry,color,stroke=''){poly([[x,y-ry],[x+rx,y],[x,y+ry],[x-rx,y]],color,stroke);}
 function block(x,y,w1,d,height,colors){let [a,b,c]=colors;const rx=w1/2,ry=d/2;poly([[x-rx,y],[x,y+ry],[x,y+ry-height],[x-rx,y-height]],b);poly([[x,y+ry],[x+rx,y],[x+rx,y-height],[x,y+ry-height]],c);diamond(x,y-height,rx,ry,a);}
 function roof(x,y,rx,ry,rise,col='#8f5039',side='#693e34'){poly([[x-rx,y],[x,y+ry],[x,y-rise]],col);poly([[x,y+ry],[x+rx,y],[x,y-rise]],side);poly([[x+rx,y],[x,y-ry],[x,y-rise]],'#713c30');poly([[x,y-ry],[x-rx,y],[x,y-rise]],'#a76c46');line([[x-rx,y],[x,y-rise],[x+rx,y]],'#d4a46e',1);}
 function tree(x,y,sz=1,n=1){ellipse(x,y+3,12*sz,6*sz,'#0c1a1467');line([[x,y],[x,y-16*sz]],'#5b472f',3*sz);for(let i=0;i<3;i++){let r=13-i*3;poly([[x-r*sz,y-(7+i*9)*sz],[x,y-(33+i*8)*sz],[x+r*sz,y-(7+i*9)*sz],[x,y-(2+i*9)*sz]],n%2?'#31583b':'#3e6841');poly([[x,y-(33+i*8)*sz],[x+r*sz,y-(7+i*9)*sz],[x,y-(2+i*9)*sz]],'#244a34');}}
 function tower(x,y,h=56){block(x,y,24,14,h,['#b3b09a','#85846f','#666e60']);block(x,y-h+4,29,17,7,['#d1c9ab','#9e987d','#686f62']);for(let i=0;i<2;i++)block(x-7+i*14,y-h-4,8,6,6,['#d2c8a8','#a7a18a','#74796c']);roof(x,y-h-10,15,8,18,'#7b8c6e','#4d695b');}
 function house(x,y,sz=1,roofcol='#a46c3d'){ctx.save();ctx.translate(x,y);ctx.scale(sz,sz);block(0,0,49,27,27,['#d9c39d','#b9a17c','#857b62']);roof(0,-27,28,16,24,roofcol,'#715035');poly([[-11,4],[-3,8],[-3,-9],[-11,-13]],'#554332');poly([[7,-1],[16,-6],[16,-16],[7,-11]],'#d9ab55');ctx.restore();}
 function platform(x,y){diamond(x,y+4,48,24,'#46523a');diamond(x,y,48,24,'#727456','#88916c');}
 function drawBuilding(x,y,t){const level=t.level;ellipse(x+7,y+10,44,19,'#15251b88');
  switch(t.type){
  case 'farm':diamond(x,y,46,24,'#77623c','#bba66b');for(let i=-3;i<=3;i++){const dx=i*10;line([[x+dx-13,y-10+Math.abs(i)*1.8],[x+dx+13,y+11-Math.abs(i)*1.8]],'#c6a34f',2.4);for(let j=0;j<4;j++){const xx=x+dx-10+j*7,yy=y-9+j*5;line([[xx,yy],[xx,yy-5]],'#dfc77a',1.6);}}house(x+22,y-11,.42,'#886543');break;
  case 'lumber':platform(x,y);house(x+9,y+4,.65,'#6f7146');for(let i=0;i<4;i++)tree(x-27+i*11,y-5-(i%2)*10,.65,i);for(let i=0;i<3;i++){line([[x-14+i*5,y+13],[x+9+i*5,y+2]],'#b59261',5);}break;
  case 'quarry':case 'mine':platform(x,y);for(let i=0;i<6;i++){let a=x-30+rng(i,3)*53,b=y-8+rng(i,5)*22,r=6+rng(i,7)*8;poly([[a-r,b],[a-r*.6,b-r],[a+r*.6,b-r*1.3],[a+r,b],[a,b+r*.4]],t.type==='mine'?'#777877':'#a7ad9c','#545e53');}house(x+20,y-12,.48,'#727d68');if(t.type==='mine'){poly([[x-21,y-7],[x+2,y+4],[x+2,y-15],[x-10,y-24],[x-21,y-18]],'#242a25','#c0a070',2);}break;
  case 'castle':platform(x,y);block(x,y+1,59,33,60,['#b6b196','#898b76','#696f60']);block(x,y-60,45,25,28,['#c4bca1','#92917a','#697666']);roof(x,y-88,26,15,22,'#556f64','#3e574d');tower(x-31,y-3,45);tower(x+30,y-4,49);tower(x,y+16,38);line([[x,y-112],[x,y-134]],'#d8c080',2);poly([[x,y-134],[x+23,y-128],[x,y-121]],'#c69f46');break;
  case 'house':platform(x,y);house(x-12,y-2,.7);house(x+17,y+7,.6,'#785b41');if(level>2)house(x+7,y-17,.48);break;
  case 'market':platform(x,y);for(let i=0;i<3;i++){const a=x-25+i*24,b=y-3+(i%2)*7;block(a,b,20,12,10,['#987b4c','#725f3c','#544d3a']);block(a,b-15,27,15,3,[i%2?'#d0b06b':'#a85e48','#c2a367','#745340']);line([[a-11,b],[a-11,b-15]],'#a3916b',2);line([[a+11,b],[a+11,b-15]],'#a3916b',2);}break;
  case 'barracks':platform(x,y);house(x-9,y+3,.9,'#7e5344');line([[x+28,y+8],[x+28,y-42]],'#d2c6a7',2);poly([[x+28,y-42],[x+45,y-37],[x+28,y-29]],'#b66d4f');break;
  case 'wall':platform(x,y);block(x,y,70,38,25,['#c0bda7','#8b8c7b','#6b7564']);tower(x-31,y-2,35);tower(x+31,y-2,35);for(let i=-2;i<=2;i++)block(x+i*10,y+12-Math.abs(i)*3,9,6,25,['#b7b6a0','#959882','#687160']);break;
  case 'academy':platform(x,y);block(x,y,61,34,42,['#d6cfad','#b2a58c','#85896a']);roof(x,y-42,33,19,26,'#6b8090','#4b6572');for(let i=0;i<3;i++)line([[x-20+i*12,y+3+i*6],[x-20+i*12,y-32+i*6]],'#d3c8a5',4);break;
  case 'warehouse':platform(x,y);house(x,y,1.1,'#7d7c4e');for(let i=0;i<3;i++)block(x-25+i*16,y+15-i*5,12,7,10,['#bc9761','#8f7148','#705c40']);break;
  }
  if(level>1){for(let i=0;i<Math.min(level-1,5);i++)ellipse(x-18+i*8,y+20,2.8,2.8,'#d8b86e');}
 }
 function tile(i){const a=i%6,b=Math.floor(i/6);return px(a,b);}
 function draw(){
  const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
  const dpr=Math.min(window.devicePixelRatio||1,2);w=rect.width;h=rect.height;
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  base=Math.min(w/740,h/535);scale=base*zoom;ox=w/2;oy=h/2-115*scale;
  ctx.save();ctx.translate(ox,oy);ctx.scale(scale,scale);
  // Outer terrain: river, meadow and surrounding forest.
  for(let a=-5;a<11;a++)for(let b=-5;b<11;b++){if(a>=0&&a<6&&b>=0&&b<6)continue;const [x,y]=px(a,b);let river=a===-2||a===-3&&b>3;
   if(river){diamond(x,y,TW/2+1,TH/2+1,(a+b)%2===0?'#375652':'#3e6662');if(rng(a,b)>.45)line([[x-22,y+4],[x-5,y-4],[x+12,y+1]],'#80aca466',1);}
   else{const colors=['#324b34','#3b5439','#37503a','#2e4534'];diamond(x,y,TW/2+1,TH/2+1,colors[Math.floor(rng(a,b)*4)]);}
  }
  for(let a=-4;a<10;a++)for(let b=-4;b<10;b++){if(a>=-1&&a<=6&&b>=-1&&b<=6||a===-2||a===-3&&b>3)continue;const [x,y]=px(a,b);if(rng(a,b)>.52)tree(x+(rng(a+6,b)-.5)*33,y+(rng(a,b+7)-.5)*18,.72+rng(a,b)*.6,a+b);}
  // Raised island edge and individual plots.
  for(let i=0;i<36;i++){const [x,y]=tile(i);if(i%6===5||i>=30){poly([[x-52,y],[x,y+26],[x+52,y],[x+52,y+10],[x,y+36],[x-52,y+10]],'#252d22');}}
  for(let i=0;i<36;i++){const [x,y]=tile(i),t=RK.state.tiles[i];const colors=['#5b7448','#60794d','#587047','#65784e'];diamond(x,y,51,25,colors[Math.floor(rng(i)*4)],'#394e35');
   // Speckled ground and narrow golden road joints.
   for(let j=0;j<5;j++){let xx=x+(rng(i,j)-.5)*75,yy=y+(rng(j,i+8)-.5)*25;if(Math.abs(xx-x)/52+Math.abs(yy-y)/26<.86)ellipse(xx,yy,1.2,.7,'#8ba06a66');}
   if(!t){diamond(x,y,42,19,'#92a26915','#b1bc8655');if(i===selected){diamond(x,y,49,24,'#e8ca752f','#f2d18b');line([[x-6,y],[x+6,y]],'#f4e4ad',2);line([[x,y-6],[x,y+6]],'#f4e4ad',2);}}
   if(i===selected&&t)diamond(x,y,50,24,'#d8b86e55','#f6dc9b');
  }
  const ordered=Array.from({length:36},(_,i)=>i).sort((a,b)=>(a%6+Math.floor(a/6))-(b%6+Math.floor(b/6)));
  for(const i of ordered){const t=RK.state.tiles[i], [x,y]=tile(i);if(t)drawBuilding(x,y,t);else if(i!==selected&&rng(i,10)>.69){tree(x-26,y-5,.32,i);}}
  // Selected plot label rendered after world geometry.
  const [sx,sy]=tile(selected),t=RK.state.tiles[selected],label=t?RK.buildings[t.type].name+' Lv.'+t.level:'빈 부지 '+(selected+1);
  const ly=sy-(t?(t.type==='castle'?148:72):35);
  ctx.font='bold '+Math.max(13,11/scale)+'px system-ui';ctx.textAlign='center';let labelw=ctx.measureText(label).width+20;ctx.fillStyle='#171e14e8';ctx.strokeStyle='#d8b86e';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(sx-labelw/2,ly-19,labelw,24,5);ctx.fill();ctx.stroke();ctx.fillStyle='#f3dba0';ctx.fillText(label,sx,ly-2);
  ctx.restore();
  // Vignette around the map.
  const g=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.30,w/2,h/2,Math.max(w,h)*.66);g.addColorStop(0,'#07120b00');g.addColorStop(1,'#07120b9c');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 }
 canvas.addEventListener('click',e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left-ox)/scale,y=(e.clientY-r.top-oy)/scale;
  // If a building is clicked above its tile, pick its footprint before empty ground.
  const hit=Array.from({length:36},(_,i)=>i).filter(i=>{const t=RK.state.tiles[i];if(!t)return false;const [a,b]=tile(i);return Math.abs(x-a)<(t.type==='castle'?40:30)&&y<b-7&&y>b-(t.type==='castle'?115:48);}).sort((a,b)=>tile(b)[1]-tile(a)[1]);
  if(hit.length){RK.selectSlot(hit[0]);return;}
  const a=Math.round(x/TW+y/TH),b=Math.round(y/TH-x/TW);if(a>=0&&a<6&&b>=0&&b<6)RK.selectSlot(b*6+a);
 });
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(draw).observe(canvas);else window.addEventListener('resize',draw);
 return{draw,select:i=>{selected=i;draw();},zoom:delta=>{zoom=Math.min(1.65,Math.max(.8,zoom+delta));draw();},reset:()=>{zoom=1;draw();}};
})();
