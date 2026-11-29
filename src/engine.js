// ===== MATCH-3 ENGINE + LEVEL GENERATOR =====
const SP_ROW=1,SP_COL=2,SP_BOMB=3,SP_RAIN=4;
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

const CHAPTERS=[
 {n:'Зелёная долина',bg:'#5E9E5A',cell:'#EEF7E4',cell2:'#DDEDCB',newm:'Сбор фигур и лёд'},
 {n:'Солнечные поля',bg:'#C9973A',cell:'#FBF2D8',cell2:'#F2E2B5',newm:'Деревянные ящики'},
 {n:'Яблоневый сад',bg:'#B9604F',cell:'#FBE7E1',cell2:'#F2D0C6',newm:'Цепи'},
 {n:'Дубовая роща',bg:'#7E5F38',cell:'#F3E9D8',cell2:'#E4D3B7',newm:'Жёлуди'},
 {n:'Озёрный край',bg:'#3F88AA',cell:'#E2F2F8',cell2:'#C9E5F0',newm:'Трёхслойные ящики'},
 {n:'Каменные холмы',bg:'#6F7780',cell:'#EEF0F2',cell2:'#DCE0E4',newm:'Камни и шесть цветов'},
 {n:'Осенняя ярмарка',bg:'#B96B25',cell:'#FAEAD6',cell2:'#F1D5B2',newm:'Двойные цепи'},
 {n:'Снежный перевал',bg:'#6D95B5',cell:'#F3F8FC',cell2:'#DEEAF4',newm:'Многоэтапные уровни'},
 {n:'Огни города',bg:'#5D51A0',cell:'#EDEAFA',cell2:'#DAD4F3',newm:'Смешанные испытания'},
 {n:'Звёздная гавань',bg:'#2C4570',cell:'#E5ECF6',cell2:'#CCD8EB',newm:'Мастерские уровни'}
];
const INTRO={ice:8,ice2:55,box:101,box2:140,chain:201,ing:301,box3:401,stone:501,chain2:601,stages:701};
const TIPS={
 ice:'Новое: лёд. Делайте совпадения прямо на ледяных клетках, чтобы разбить лёд.',
 ice2:'Новое: двойной лёд. Его нужно разбить дважды.',
 box:'Новое: ящики. Делайте совпадения рядом с ящиком или бейте его ракетой и бомбой.',
 box2:'Новое: прочные ящики в два слоя.',
 chain:'Новое: цепи. Скованную фигуру нельзя двигать. Включите её в совпадение, чтобы снять цепь.',
 ing:'Новое: жёлуди. Опустите их в нижний ряд поля.',
 box3:'Новое: ящики в три слоя.',
 stone:'Новое: камни. Их нельзя разрушить, они меняют форму поля.',
 chain2:'Новое: двойные цепи. Снимаются в два совпадения.',
 stages:'Новое: многоэтапный уровень. После первого этапа появятся новые цели и дополнительные ходы.'
};
const SHAPES=['rect','corners','plus','diamond','hourglass','holes','vee','ring','split'];

function shapeMask(kind,W,H,R){
 const m=[];for(let r=0;r<H;r++)m.push(new Array(W).fill(true));
 const cr=(H-1)/2,cc=(W-1)/2;
 for(let r=0;r<H;r++)for(let c=0;c<W;c++){
  let keep=true;const rr=H-1-r,cw=W-1-c;
  switch(kind){
   case 'corners':keep=!(r+c<2||r+cw<2||rr+c<2||rr+cw<2);break;
   case 'plus':keep=!((r<2||rr<2)&&(c<2||cw<2));break;
   case 'diamond':keep=Math.abs(r-cr)/(cr+.5)+Math.abs(c-cc)/(cc+.5)<=1.3;break;
   case 'hourglass':{const ins=Math.max(0,Math.round(2-Math.abs(r-cr)));keep=!(c<ins||cw<ins);break;}
   case 'vee':keep=!(r<Math.abs(c-cc)-1.5);break;
   case 'ring':keep=!(Math.abs(r-cr)<1&&Math.abs(c-cc)<1.6);break;
   case 'split':keep=!(W%2===1&&c===cc&&r>=1&&r<=H-3);break;
  }
  m[r][c]=keep;
 }
 if(kind==='holes'){for(let r=1;r<H-1;r++)for(let c=0;c<Math.ceil(W/2);c++)if(R()<.12){m[r][c]=false;m[r][W-1-c]=false;}}
 return m;
}

const LCACHE=new Map();
function genLevel(n){
 if(LCACHE.has(n))return LCACHE.get(n);
 const R=mulberry(((n*2654435761)^0x5bd1e995)>>>0);
 const ch=Math.min(9,Math.floor((n-1)/100)),li=(n-1)%100+1;
 const final=li===100,challenge=!final&&li%10===0;
 const d=Math.min(1,ch/10+li/220);
 let W=7,H=7;
 if(n>6){if(R()<.3+ch*.07)W++;if(R()<.3+ch*.07)H++;if(ch>=2&&R()<.3)H++;if(ch>=4&&R()<.3)W++;}
 if(final){W=9;H=9;}
 W=Math.min(9,W);H=Math.min(9,H);
 const pool=SHAPES.slice(0,Math.min(SHAPES.length,2+ch+Math.floor(li/34)));
 const shape=n<=6?'rect':pool[Math.floor(R()*pool.length)];
 const mask=shapeMask(shape,W,H,R);
 const grid=v=>Array.from({length:H},()=>new Array(W).fill(v));
 const ice=grid(0),box=grid(0),chain=grid(0);
 const colors=n<=12?4:(ch>=5?(R()<.35?6:5):(ch>=2&&R()<.12?6:5));
 const has=k=>n>=INTRO[k];
 let introK=null;for(const k in INTRO)if(INTRO[k]===n)introK=k;
 const base=['collect'];
 if(has('ice'))base.push('ice');if(has('box'))base.push('box');if(has('chain'))base.push('chain');if(has('ing'))base.push('ing');
 const newest=base[base.length-1];
 let picks=[];
 if(introK){picks=[{ice2:'ice',box2:'box',box3:'box',chain2:'chain',stone:'collect',stages:'collect'}[introK]||introK];}
 else{
  const k=1+(R()<.2+d*.55?1:0)+(final?1:0)+(ch>=8&&R()<.35?1:0);
  const wOf=b=>b===newest&&ch<9&&b!=='collect'?3:(b==='collect'?1.2:1);
  const cand=base.slice();
  while(picks.length<k&&cand.length){
   let tot=0;for(const b of cand)tot+=wOf(b);
   let x=R()*tot,i=0;for(;i<cand.length-1;i++){x-=wOf(cand[i]);if(x<=0)break;}
   picks.push(cand.splice(i,1)[0]);
  }
 }
 const useStone=introK==='stone'||(has('stone')&&!picks.includes('ing')&&R()<.35);
 const useStages=introK==='stages'||(has('stages')&&(final||R()<.3));
 const put=(arr,r,c,v)=>{if(r<0||r>=H||c<0||c>=W)return;const c2=W-1-c;if(mask[r][c]&&!box[r][c])arr[r][c]=v;if(mask[r][c2]&&!box[r][c2])arr[r][c2]=v;};
 const half=Math.ceil(W/2);
 // boxes
 if(picks.includes('box')){
  const maxL=has('box3')?3:has('box2')?2:1;
  const L0=introK==='box2'?2:introK==='box3'?3:introK==='box'?1:1+Math.floor(R()*maxL);
  const pat=Math.floor(R()*4);
  if(pat===0){const r0=2+Math.floor(R()*(H-4));for(let c=0;c<half;c++)if(c%3!==1)put(box,r0,c,L0);}
  else if(pat===1){const cnt=1+(R()<.5?1:0);for(let i=0;i<cnt;i++){const r0=2+Math.floor(R()*(H-3)),c0=Math.floor(R()*(half-1));put(box,r0,c0,L0);put(box,r0,c0+1,L0);put(box,r0+1,c0,L0);put(box,r0+1,c0+1,L0);}}
  else if(pat===2){const c0=Math.floor(R()*(half-1)),hgt=2+Math.floor(R()*2);for(let r=H-hgt;r<H;r++)put(box,r,c0,L0);}
  else{for(let r=2;r<H;r++)for(let c=0;c<half;c++)if(R()<.17)put(box,r,c,L0);}
 }
 if(useStone){for(let r=2;r<H-1;r++)for(let c=0;c<half;c++)if(R()<.08)put(box,r,c,99);}
 // ice
 if(picks.includes('ice')){
  const L=introK==='ice2'?2:(has('ice2')&&R()<.45?2:1);
  const pat=Math.floor(R()*5),k=2+Math.floor(R()*3),p=.35+R()*.25,rad=2+Math.floor(R()*2);
  const cr=(H-1)/2,cc=(W-1)/2;
  for(let r=0;r<H;r++)for(let c=0;c<half;c++){
   let on=false;
   if(pat===0)on=r>=H-k;else if(pat===1)on=R()<p;else if(pat===2)on=Math.abs(r-cr)+Math.abs(c-cc)<=rad;else if(pat===3)on=(r+c)%2===0&&r>=1;else on=r===0||r===H-1||c===0;
   if(on)put(ice,r,c,L);
  }
 }
 if(picks.includes('chain')){
  const p=.14+R()*.18;const lv=introK==='chain2'?2:(has('chain2')&&R()<.4?2:1);
  for(let r=2;r<H;r++)for(let c=0;c<half;c++)if(R()<p)put(chain,r,c,lv);
 }
 let ing=0;
 if(picks.includes('ing'))ing=Math.min(4,1+Math.floor(R()*(1.5+ch*.25)));
 const goals=[];
 let iceN=0,iceW=0,boxN=0,boxW=0,chN=0,chW=0;
 for(let r=0;r<H;r++)for(let c=0;c<W;c++){
  if(!mask[r][c])continue;
  if(ice[r][c]){iceN++;iceW+=ice[r][c];}
  if(box[r][c]&&box[r][c]<99){boxN++;boxW+=box[r][c];}
  if(chain[r][c]){chN++;chW+=chain[r][c];}
 }
 let sumC=0;
 const collectGoals=(cnt,lo,hi)=>{const cs=[];while(cs.length<cnt){const x=Math.floor(R()*colors);if(!cs.includes(x))cs.push(x);}return cs.map(c=>{const nn=Math.round(lo+R()*(hi-lo));sumC+=nn;return{k:'col',c,n:nn};});};
 if(picks.includes('collect')){const cnt=1+(R()<.5?1:0)+(R()<d*.5?1:0);const sc=picks.length>=3?.65:picks.length===2?.85:1;goals.push(...collectGoals(cnt,(10+d*14)*sc,(18+d*24)*sc));}
 if(iceN)goals.push({k:'ice',n:iceN});
 if(boxN)goals.push({k:'box',n:boxN});
 if(chN)goals.push({k:'chain',n:chN});
 if(ing)goals.push({k:'ing',n:ing});
 if(!goals.length)goals.push(...collectGoals(2,14,24));
 const work=sumC/3+iceW*.55+boxW*.65+chW*.7+ing*5;
 let f=(1.5-ch*.025)*(1.08-li/100*.14);
 if(challenge)f*=.9;if(final)f*=.97;if(n<=10)f*=1.25;if(introK)f*=1.35;if(colors===6)f*=1.2;
 const moves=Math.max(12,Math.min(50,Math.round(10+work*f)));
 const stages=[goals];let bonus=0;
 if(useStages){const before=sumC;const g2=collectGoals(2,12,20);stages.push(g2);bonus=Math.max(8,Math.round(5+(sumC-before)/3*f*.9));}
 const L={n,ch,li,final,challenge,W,H,mask,colors,ice,box,chain,ing,stages,bonus,moves,shape,tip:introK?TIPS[introK]:null,stone:useStone};
 LCACHE.set(n,L);
 if(LCACHE.size>60)LCACHE.delete(LCACHE.keys().next().value);
 return L;
}

class Board{
 constructor(L,seed){
  this.L=L;this.W=L.W;this.H=L.H;this.mask=L.mask;
  const cp=a=>a.map(r=>r.slice());
  this.ice=cp(L.ice);this.box=cp(L.box);this.chain=cp(L.chain);
  this.R=mulberry(seed>>>0||1);this.nid=1;this.moves=L.moves;this.stage=0;
  this.goals=L.stages[0].map(g=>({...g,left:g.n}));
  this.ingTotal=L.ing;this.ingSpawned=0;
  this.exit=[];
  for(let c=0;c<this.W;c++){let e=-1;for(let r=0;r<this.H;r++)if(this.mask[r][c]&&this.box[r][c]!==99)e=r;this.exit[c]=e;}
  this.fx=[];this.dying=[];
  this.fill();
 }
 inb(r,c){return r>=0&&c>=0&&r<this.H&&c<this.W;}
 holdable(r,c){return this.inb(r,c)&&this.mask[r][c]&&!this.box[r][c];}
 movable(r,c){return this.holdable(r,c)&&!!this.tiles[r][c]&&!this.chain[r][c];}
 matchable(r,c){if(!this.inb(r,c))return false;const t=this.tiles[r][c];return !!t&&!t.ing&&t.sp!==SP_RAIN&&t.color>=0;}
 newTile(color,sp,ing){return{id:this.nid++,color,sp:sp||0,ing:!!ing,x:0,y:0,vy:0};}
 goalLeft(k){let s=0;for(const g of this.goals)if(g.k===k)s+=Math.max(0,g.left);return s;}
 dec(k,c){for(const g of this.goals)if(g.k===k&&(k!=='col'||g.c===c)&&g.left>0){g.left--;return;}}
 done(){return this.goals.every(g=>g.left<=0);}
 nextStage(){if(this.stage+1<this.L.stages.length){this.stage++;this.goals=this.L.stages[this.stage].map(g=>({...g,left:g.n}));this.moves+=this.L.bonus;return true;}return false;}
 wouldMatch(r,c,col){const t=this.tiles;const eq=(rr,cc)=>rr>=0&&cc>=0&&t[rr][cc]&&!t[rr][cc].ing&&t[rr][cc].color===col;return(eq(r,c-1)&&eq(r,c-2))||(eq(r-1,c)&&eq(r-2,c));}
 fill(){
  for(let tries=0;tries<100;tries++){
   this.tiles=Array.from({length:this.H},()=>new Array(this.W).fill(null));
   for(let r=0;r<this.H;r++)for(let c=0;c<this.W;c++){
    if(!this.holdable(r,c))continue;
    let col,g=0;do{col=Math.floor(this.R()*this.L.colors);}while(this.wouldMatch(r,c,col)&&g++<30);
    const t=this.newTile(col);t.x=c;t.y=r-this.H-1;this.tiles[r][c]=t;
   }
   this.ingSpawned=0;
   const cols=[];for(let c=0;c<this.W;c++)if(this.exit[c]>=0)cols.push(c);
   for(let i=0;i<Math.min(2,this.ingTotal)&&cols.length;i++){
    const c=cols.splice(Math.floor(this.R()*cols.length),1)[0];
    for(let r=0;r<this.H;r++){if(this.holdable(r,c)&&this.tiles[r][c]&&!this.chain[r][c]&&r<this.exit[c]){const t=this.newTile(-1,0,true);t.x=c;t.y=r-this.H-1;this.tiles[r][c]=t;this.ingSpawned++;break;}}
   }
   if(this.hasMove())return;
  }
 }
 countIng(){let n=0;for(const row of this.tiles)for(const t of row)if(t&&t.ing)n++;return n;}
 spawnTile(c){
  const on=this.countIng();
  if(this.ingSpawned<this.ingTotal&&this.exit[c]>=0&&this.goalLeft('ing')>on&&(on===0||(on<2&&this.R()<.08))){this.ingSpawned++;return this.newTile(-1,0,true);}
  return this.newTile(Math.floor(this.R()*this.L.colors));
 }
 swap(a,b){const t=this.tiles[a.r][a.c];this.tiles[a.r][a.c]=this.tiles[b.r][b.c];this.tiles[b.r][b.c]=t;}
 matchAt(r,c){
  if(!this.matchable(r,c))return false;const k=this.tiles[r][c].color;
  let n=1;for(let i=c-1;this.matchable(r,i)&&this.tiles[r][i].color===k;i--)n++;for(let i=c+1;this.matchable(r,i)&&this.tiles[r][i].color===k;i++)n++;if(n>=3)return true;
  n=1;for(let i=r-1;this.matchable(i,c)&&this.tiles[i][c].color===k;i--)n++;for(let i=r+1;this.matchable(i,c)&&this.tiles[i][c].color===k;i++)n++;return n>=3;
 }
 allMoves(){
  const out=[];
  for(let r=0;r<this.H;r++)for(let c=0;c<this.W;c++){
   if(!this.movable(r,c))continue;
   for(const [dr,dc] of [[0,1],[1,0]]){
    const r2=r+dr,c2=c+dc;if(!this.movable(r2,c2))continue;
    const a=this.tiles[r][c],b=this.tiles[r2][c2];
    let ok=false,sp=false;
    if((a.sp===SP_RAIN&&!b.ing)||(b.sp===SP_RAIN&&!a.ing)){ok=true;sp=true;}
    else if(a.sp&&b.sp){ok=true;sp=true;}
    else{this.swap({r,c},{r:r2,c:c2});ok=this.matchAt(r,c)||this.matchAt(r2,c2);this.swap({r,c},{r:r2,c:c2});}
    if(ok)out.push({a:{r,c},b:{r:r2,c:c2},sp});
   }
  }
  return out;
 }
 hasMove(){
  for(let r=0;r<this.H;r++)for(let c=0;c<this.W;c++){
   if(!this.movable(r,c))continue;
   for(const [dr,dc] of [[0,1],[1,0]]){
    const r2=r+dr,c2=c+dc;if(!this.movable(r2,c2))continue;
    const a=this.tiles[r][c],b=this.tiles[r2][c2];
    if((a.sp===SP_RAIN&&!b.ing)||(b.sp===SP_RAIN&&!a.ing)||(a.sp&&b.sp))return[{r,c},{r:r2,c:c2}];
    this.swap({r,c},{r:r2,c:c2});const ok=this.matchAt(r,c)||this.matchAt(r2,c2);this.swap({r,c},{r:r2,c:c2});
    if(ok)return[{r,c},{r:r2,c:c2}];
   }
  }
  return null;
 }
 shuffle(){
  const cells=[];
  for(let r=0;r<this.H;r++)for(let c=0;c<this.W;c++){const t=this.tiles[r][c];if(t&&!t.ing&&!t.sp&&!this.chain[r][c]&&this.holdable(r,c))cells.push(t);}
  for(let tries=0;tries<260;tries++){
   const cols=cells.map(t=>t.color);
   if(tries<60){for(let i=cols.length-1;i>0;i--){const j=Math.floor(this.R()*(i+1));[cols[i],cols[j]]=[cols[j],cols[i]];}}
   else for(let i=0;i<cols.length;i++)cols[i]=Math.floor(this.R()*this.L.colors);
   cells.forEach((t,i)=>{t.color=cols[i];t.flash=1;});
   if(!this.findGroups().length&&this.hasMove())return true;
  }
  return false;
 }
 findGroups(){
  const{W,H}=this,runs=[];
  const col=(r,c)=>this.matchable(r,c)?this.tiles[r][c].color:-9;
  for(let r=0;r<H;r++){let c=0;while(c<W){const k=col(r,c);if(k<0){c++;continue;}let e=c+1;while(e<W&&col(r,e)===k)e++;if(e-c>=3){const cells=[];for(let i=c;i<e;i++)cells.push(r*16+i);runs.push({d:'h',cells,color:k});}c=e;}}
  for(let c=0;c<W;c++){let r=0;while(r<H){const k=col(r,c);if(k<0){r++;continue;}let e=r+1;while(e<H&&col(e,c)===k)e++;if(e-r>=3){const cells=[];for(let i=r;i<e;i++)cells.push(i*16+c);runs.push({d:'v',cells,color:k});}r=e;}}
  const parent=runs.map((_,i)=>i);const find=i=>parent[i]===i?i:(parent[i]=find(parent[i]));
  const owner=new Map();
  runs.forEach((run,i)=>run.cells.forEach(k=>{if(owner.has(k))parent[find(i)]=find(owner.get(k));else owner.set(k,i);}));
  const gm=new Map();
  runs.forEach((run,i)=>{
   const root=find(i);
   if(!gm.has(root))gm.set(root,{cells:new Set(),hasH:false,hasV:false,maxLen:0,longDir:'h',color:run.color,mid:null,inter:null,runs:[]});
   const g=gm.get(root);run.cells.forEach(k=>g.cells.add(k));
   if(run.d==='h')g.hasH=true;else g.hasV=true;
   if(run.cells.length>g.maxLen){g.maxLen=run.cells.length;g.longDir=run.d;const k=run.cells[Math.floor((run.cells.length-1)/2)];g.mid={r:k>>4,c:k&15};}
   g.runs.push(run);
  });
  for(const g of gm.values())if(g.hasH&&g.hasV){const cnt=new Map();g.runs.forEach(run=>run.cells.forEach(k=>cnt.set(k,(cnt.get(k)||0)+1)));for(const[k,v]of cnt)if(v>1){g.inter={r:k>>4,c:k&15};break;}}
  return[...gm.values()];
 }
 hitBox(r,c){this.box[r][c]--;this.fx.push({t:'box',r,c});if(!this.box[r][c])this.dec('box');}
 adjBoxes(r,c,boxHit){for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){const rr=r+dr,cc=c+dc,k=rr*16+cc;if(this.inb(rr,cc)&&this.mask[rr][cc]&&this.box[rr][cc]>0&&this.box[rr][cc]<99&&!boxHit.has(k)){boxHit.add(k);this.hitBox(rr,cc);}}}
 mostColor(){const cnt=new Array(6).fill(0);for(const row of this.tiles)for(const t of row)if(t&&!t.ing&&t.color>=0&&!t.sp)cnt[t.color]++;let b=0;for(let i=1;i<6;i++)if(cnt[i]>cnt[b])b=i;return b;}
 trigger(t,r,c,q){
  if(t.sp===SP_ROW){for(let cc=0;cc<this.W;cc++)q.push([r,cc,'f']);this.fx.push({t:'row',r,c});}
  else if(t.sp===SP_COL){for(let rr=0;rr<this.H;rr++)q.push([rr,c,'f']);this.fx.push({t:'col',r,c});}
  else if(t.sp===SP_BOMB){for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)q.push([r+dr,c+dc,'f']);q.push([r-2,c,'f'],[r+2,c,'f'],[r,c-2,'f'],[r,c+2,'f']);this.fx.push({t:'bomb',r,c,rad:2});}
  else if(t.sp===SP_RAIN){const k=this.mostColor();const targets=[];for(let rr=0;rr<this.H;rr++)for(let cc=0;cc<this.W;cc++){const x=this.tiles[rr][cc];if(x&&!x.ing&&x.color===k){q.push([rr,cc,'f']);targets.push([rr,cc]);}}this.fx.push({t:'rain',r,c,targets});}
 }
 blast(list){
  const q=list.slice(),seen=new Set(),boxHit=new Set();
  while(q.length){
   const[r,c,k]=q.shift();
   if(!this.inb(r,c)||!this.mask[r][c])continue;
   const key=r*16+c;if(seen.has(key))continue;seen.add(key);
   if(this.box[r][c]){if(this.box[r][c]!==99&&!boxHit.has(key)){boxHit.add(key);this.hitBox(r,c);}continue;}
   const t=this.tiles[r][c];
   if(t&&this.chain[r][c]>0){this.chain[r][c]--;this.fx.push({t:'chain',r,c});if(!this.chain[r][c])this.dec('chain');if(k==='m')this.adjBoxes(r,c,boxHit);continue;}
   if(t){
    if(t.ing)continue;
    this.tiles[r][c]=null;t.r=r;t.c=c;this.dying.push(t);
    if(t.color>=0)this.dec('col',t.color);
    if(t.sp&&!t.used){t.used=true;this.trigger(t,r,c,q);}
   }
   if(this.ice[r][c]>0){this.ice[r][c]--;this.fx.push({t:'ice',r,c});if(!this.ice[r][c])this.dec('ice');}
   if(k==='m')this.adjBoxes(r,c,boxHit);
  }
 }
 clearGroups(groups,swapCells){
  const creates=[],list=[];
  for(const g of groups){
   const sp=g.maxLen>=5?SP_RAIN:(g.hasH&&g.hasV)?SP_BOMB:g.maxLen===4?(g.longDir==='h'?SP_ROW:SP_COL):0;
   if(sp){
    let pos=null;if(swapCells)for(const s of swapCells)if(g.cells.has(s.r*16+s.c))pos=s;
    if(!pos)pos=(sp===SP_BOMB&&g.inter)?g.inter:g.mid;
    creates.push({r:pos.r,c:pos.c,sp,color:sp===SP_RAIN?-1:g.color});
   }
   for(const key of g.cells)list.push([key>>4,key&15,'m']);
  }
  this.blast(list);
  for(const cr of creates){if(this.holdable(cr.r,cr.c)&&!this.tiles[cr.r][cr.c]){const t=this.newTile(cr.color,cr.sp);t.x=cr.c;t.y=cr.r;t.born=1;this.tiles[cr.r][cr.c]=t;this.fx.push({t:'make',r:cr.r,c:cr.c});}}
 }
 combo(a,b){
  const A=this.tiles[a.r][a.c],B=this.tiles[b.r][b.c];
  const isR=t=>t.sp===SP_RAIN;
  if(isR(A)||isR(B)){
   const rain=isR(A)?A:B,rp=isR(A)?a:b,other=isR(A)?B:A,op=isR(A)?b:a;
   if(other.ing)return false;
   rain.used=true;
   if(isR(other)){other.used=true;const list=[];for(let r=0;r<this.H;r++)for(let c=0;c<this.W;c++)list.push([r,c,'f']);this.fx.push({t:'rain',r:rp.r,c:rp.c,targets:[],all:true});this.fx.push({t:'bomb',r:rp.r,c:rp.c,rad:9});this.blast(list);return true;}
   const color=other.color,targets=[];
   for(let r=0;r<this.H;r++)for(let c=0;c<this.W;c++){const t=this.tiles[r][c];if(t&&t!==other&&!t.ing&&t.color===color)targets.push([r,c]);}
   if(other.sp){for(const[r,c]of targets){const t=this.tiles[r][c];if(!t.sp&&!this.chain[r][c])t.sp=other.sp===SP_BOMB?SP_BOMB:(this.R()<.5?SP_ROW:SP_COL);}}
   this.fx.push({t:'rain',r:rp.r,c:rp.c,targets});
   this.blast([[rp.r,rp.c,'f'],[op.r,op.c,'f'],...targets.map(([r,c])=>[r,c,'f'])]);
   return true;
  }
  if(A.sp&&B.sp&&!A.ing&&!B.ing){
   A.used=B.used=true;
   const list=[[a.r,a.c,'f'],[b.r,b.c,'f']];
   const bombs=(A.sp===SP_BOMB?1:0)+(B.sp===SP_BOMB?1:0);const{r,c}=b;
   if(bombs===2){for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++)list.push([r+dr,c+dc,'f']);this.fx.push({t:'bomb',r,c,rad:3});}
   else if(bombs===1){for(let dd=-1;dd<=1;dd++){for(let i=0;i<this.W;i++)list.push([r+dd,i,'f']);for(let i=0;i<this.H;i++)list.push([i,c+dd,'f']);this.fx.push({t:'row',r:r+dd,c},{t:'col',r,c:c+dd});}}
   else{for(let i=0;i<this.W;i++)list.push([r,i,'f']);for(let i=0;i<this.H;i++)list.push([i,c,'f']);this.fx.push({t:'row',r,c},{t:'col',r,c});}
   this.blast(list);return true;
  }
  return false;
 }
 collectIngs(){
  let any=false;
  for(let c=0;c<this.W;c++){const e=this.exit[c];if(e<0)continue;const t=this.tiles[e][c];if(t&&t.ing){this.tiles[e][c]=null;t.r=e;t.c=c;this.dying.push(t);this.dec('ing');this.fx.push({t:'ing',r:e,c});any=true;}}
  return any;
 }
 gravity(){
  const{W,H}=this;const spawnK=new Array(W).fill(0);
  let changed=true,guard=0;
  while(changed&&guard++<400){
   changed=false;
   for(let c=0;c<W;c++){
    for(let r=H-1;r>=0;r--){
     if(!this.holdable(r,c)||this.tiles[r][c])continue;
     let found=false,blocked=false;
     for(let rr=r-1;rr>=0;rr--){
      if(!this.mask[rr][c])continue;
      if(this.box[rr][c]){blocked=true;break;}
      const t=this.tiles[rr][c];
      if(t){if(this.chain[rr][c]){blocked=true;break;}this.tiles[r][c]=t;this.tiles[rr][c]=null;found=true;changed=true;break;}
     }
     if(!found&&!blocked){const t=this.spawnTile(c);t.x=c;t.y=-1-(spawnK[c]++);this.tiles[r][c]=t;changed=true;}
    }
   }
   if(changed)continue;
   for(let r=H-1;r>0&&!changed;r--)for(let c=0;c<W&&!changed;c++){
    if(!this.holdable(r,c)||this.tiles[r][c])continue;
    for(const dc of[-1,1]){
     const sc=c+dc,sr=r-1;
     if(sc<0||sc>=W||!this.mask[sr][sc]||this.box[sr][sc])continue;
     const t=this.tiles[sr][sc];if(!t||this.chain[sr][sc])continue;
     this.tiles[r][c]=t;this.tiles[sr][sc]=null;changed=true;break;
    }
   }
  }
 }
 async cascade(sw,wait){
  let first=sw;
  for(let guard=0;guard<80;guard++){
   const groups=this.findGroups();
   if(groups.length){this.clearGroups(groups,first);first=null;await wait('clear');this.gravity();await wait('fall');continue;}
   if(this.collectIngs()){await wait('clear');this.gravity();await wait('fall');continue;}
   break;
  }
 }
 async doMove(a,b,wait){
  if(!this.movable(a.r,a.c)||!this.movable(b.r,b.c))return false;
  if(Math.abs(a.r-b.r)+Math.abs(a.c-b.c)!==1)return false;
  this.swap(a,b);await wait('swap');
  const A=this.tiles[a.r][a.c],B=this.tiles[b.r][b.c];
  const isCombo=(A.sp===SP_RAIN&&!B.ing)||(B.sp===SP_RAIN&&!A.ing)||(A.sp&&B.sp&&!A.ing&&!B.ing);
  if(!isCombo&&!this.findGroups().length){this.swap(a,b);await wait('swap');return false;}
  this.moves--;
  if(isCombo){this.combo(a,b);await wait('clear');this.gravity();await wait('fall');await this.cascade(null,wait);}
  else await this.cascade([b,a],wait);
  return true;
 }
}
