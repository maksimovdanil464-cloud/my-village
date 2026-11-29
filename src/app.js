// ===== MY VILLAGE APP =====
const $=s=>document.querySelector(s);
const LIFE_MS=30*60*1000,MAX_LIVES=5;
const FLAGS=['#D9534F','#3B82C4','#3FA34D','#F2B632','#8E5CC4','#E57C2F','#2F9C95','#C2417A'];
const IC={
 coin:'<svg viewBox="0 0 20 20" class="ic"><circle cx="10" cy="10" r="8.5" fill="#F6C945" stroke="#C48A12" stroke-width="1.6"/><circle cx="10" cy="10" r="4.8" fill="none" stroke="#C48A12" stroke-width="1.3"/></svg>',
 gem:'<svg viewBox="0 0 20 20" class="ic"><path d="M5 3h10l4 5-9 10L1 8z" fill="#6AD6EA" stroke="#24889E" stroke-width="1.4" stroke-linejoin="round"/><path d="M1 8h18M7 3l3 5 3-5M10 8v10" stroke="#24889E" stroke-width="1" fill="none"/></svg>',
 mat:'<svg viewBox="0 0 20 20" class="ic"><rect x="2" y="4" width="16" height="5" rx="1.5" fill="#D39A5E" stroke="#8A5626" stroke-width="1.3"/><rect x="2" y="11" width="16" height="5" rx="1.5" fill="#B87A3C" stroke="#8A5626" stroke-width="1.3"/></svg>',
 heart:'<svg viewBox="0 0 20 20" class="ic"><path d="M10 17.5S2 12.6 2 7.2A4.2 4.2 0 0 1 10 5a4.2 4.2 0 0 1 8 2.2c0 5.4-8 10.3-8 10.3z" fill="#EF5B6B" stroke="#B02F40" stroke-width="1.3"/></svg>',
 star:'<svg viewBox="0 0 20 20" class="ic"><path d="M10 1.8l2.5 5.3 5.8.7-4.3 4 1.1 5.8L10 14.8l-5.1 2.8L6 11.8l-4.3-4 5.8-.7z" fill="#FFC93C" stroke="#C98A00" stroke-width="1.3" stroke-linejoin="round"/></svg>',
 people:'<svg viewBox="0 0 20 20" class="ic"><circle cx="7" cy="6" r="3" fill="#F2B98F"/><circle cx="14" cy="7" r="2.5" fill="#E0A07A"/><path d="M2 17c0-4 2.5-6 5-6s5 2 5 6zM10 17c.4-3 2-5 4-5s4 2 4 5z" fill="#5B8CCF"/></svg>',
 lock:'<svg viewBox="0 0 20 20" class="ic"><rect x="4" y="9" width="12" height="9" rx="2" fill="#B9A98A"/><path d="M7 9V6a3 3 0 0 1 6 0v3" stroke="#8C7B5C" stroke-width="2" fill="none"/></svg>',
 gift:'<svg viewBox="0 0 20 20" class="ic"><rect x="3" y="8" width="14" height="10" rx="1.5" fill="#EF6B6B"/><rect x="2" y="6" width="16" height="4" rx="1" fill="#F58C8C"/><path d="M10 6v12" stroke="#FFD25A" stroke-width="2.5"/><path d="M10 6c-2-4-6-3-4 0M10 6c2-4 6-3 4 0" stroke="#FFD25A" stroke-width="1.6" fill="none"/></svg>'
};
const ZONES=[
 {k:'C',n:'Центральная площадь',lv:0,b:0,cost:0,grass:'#A6D47A'},
 {k:'R',n:'Жилой район',lv:5,b:2,cost:200,grass:'#9DCC72'},
 {k:'T',n:'Торговый район',lv:20,b:4,cost:600,grass:'#A9D27E'},
 {k:'P',n:'Парк и озеро',lv:45,b:6,cost:1200,grass:'#8FC867'},
 {k:'E',n:'Развлекательный район',lv:80,b:8,cost:2000,grass:'#A3CF79'},
 {k:'O',n:'Общественный район',lv:130,b:11,cost:3000,grass:'#9ACB74'},
 {k:'I',n:'Промышленный район',lv:200,b:14,cost:4500,grass:'#AEBF7E'}
];
const ZK={};ZONES.forEach((z,i)=>{ZK[z.k]=z;z.i=i;});
function zoneAt(x,y){if(x>=4&&x<=7&&y>=4&&y<=7)return'C';if(x<=3&&y<=4)return'R';if(x>=4&&x<=7&&y<=3)return'T';if(x>=8&&y<=5)return'P';if(x<=3)return'E';if(x>=8)return'O';return'I';}
const WATER=new Set(['10,0','11,0','10,1','11,1','10,2','11,2','9,0']);
// kind: house block shop hall park garden fountain factory dome
const BUILD=[
 {id:'hall',n:'Мэрия',z:'C',x:5,y:5,k:'hall',col:'#EFE0BE',roof:'#B5523B',inc:{c:14},start:1,d:'Сердце посёлка. Приносит налоги.'},
 {id:'house',n:'Дом',z:'C',x:7,y:4,k:'house',col:'#F3D9B1',roof:'#C2573E',inc:{pop:4},d:'Первые жители посёлка.'},
 {id:'cafe',n:'Кафе',z:'C',x:4,y:7,k:'shop',col:'#F6E3C8',roof:'#E07A5F',aw:'#E07A5F',inc:{c:24},d:'Кофе, пироги и свежие новости.'},
 {id:'cottage',n:'Коттедж',z:'R',x:1,y:1,k:'house',col:'#E8EEF2',roof:'#4F7CAC',inc:{pop:6},d:'Уютный дом с садиком.'},
 {id:'mansion',n:'Особняк',z:'R',x:3,y:3,k:'house',col:'#F4E7D4',roof:'#6C4F8F',inc:{pop:8},d:'Большой дом для большой семьи.'},
 {id:'apart',n:'Многоквартирный дом',z:'R',x:1,y:3,k:'block',col:'#E3D7C7',roof:'#8E7F6E',inc:{pop:14},d:'Много квартир — много жителей.'},
 {id:'bakery',n:'Пекарня',z:'T',x:4,y:1,k:'shop',col:'#F7E6C4',roof:'#C98A3D',aw:'#D9A441',inc:{c:20},d:'Запах хлеба на всю улицу.'},
 {id:'market',n:'Рынок',z:'T',x:7,y:1,k:'shop',col:'#EAD9B5',roof:'#5E9E5A',aw:'#5E9E5A',inc:{c:30},d:'Фермеры и торговцы со всей округи.'},
 {id:'store',n:'Магазин',z:'T',x:5,y:3,k:'shop',col:'#E9EEF4',roof:'#3F88AA',aw:'#3F88AA',inc:{c:22},d:'Всё нужное для дома.'},
 {id:'park',n:'Парк',z:'P',x:8,y:1,k:'park',col:'#7DBE5F',roof:'#4E9A47',inc:{joy:3},d:'Деревья, дорожки и тишина.'},
 {id:'garden',n:'Сад',z:'P',x:9,y:4,k:'garden',col:'#86C262',roof:'#D96C8A',inc:{joy:2,c:6},d:'Цветы и фрукты для всего посёлка.'},
 {id:'fountain',n:'Фонтан',z:'P',x:11,y:4,k:'fountain',col:'#D9D4C7',roof:'#6EC1E4',inc:{joy:3},d:'Место встреч у воды.'},
 {id:'cinema',n:'Кинотеатр',z:'E',x:1,y:8,k:'dome',col:'#E9D9E9',roof:'#8E5CC4',inc:{c:34},d:'Премьеры по выходным.'},
 {id:'bowling',n:'Боулинг',z:'E',x:3,y:8,k:'block',col:'#F2DDD0',roof:'#D9534F',inc:{c:28},d:'Страйк! Весёлые вечера.'},
 {id:'sport',n:'Спортивный центр',z:'E',x:2,y:10,k:'dome',col:'#DCEBDD',roof:'#3FA34D',inc:{c:26,joy:1},d:'Бассейн, зал и стадион.'},
 {id:'school',n:'Школа',z:'O',x:8,y:8,k:'block',col:'#F4E1C1',roof:'#B5523B',inc:{joy:2,pop:3},d:'Здесь учатся дети посёлка.'},
 {id:'hospital',n:'Больница',z:'O',x:10,y:8,k:'block',col:'#F1F3F5',roof:'#D9534F',inc:{joy:2,pop:3},d:'Забота о здоровье жителей.'},
 {id:'library',n:'Библиотека',z:'O',x:8,y:10,k:'hall',col:'#E8DCC6',roof:'#6B5A45',inc:{joy:2,c:8},d:'Тысячи книг и читальный зал.'},
 {id:'police',n:'Полицейский участок',z:'O',x:10,y:10,k:'block',col:'#DCE4EE',roof:'#2C4570',inc:{joy:2},d:'Порядок и безопасность.'},
 {id:'sawmill',n:'Лесопилка',z:'I',x:4,y:9,k:'factory',col:'#D8B98E',roof:'#7E5426',inc:{m:4},d:'Производит строительные материалы.'},
 {id:'factory',n:'Завод',z:'I',x:7,y:9,k:'factory',col:'#C9CDD2',roof:'#6F7780',inc:{m:6},d:'Кирпич, стекло и металл.'},
 {id:'warehouse',n:'Склад',z:'I',x:5,y:11,k:'block',col:'#D6C7AE',roof:'#8C6A3F',inc:{m:3,c:6},d:'Хранит материалы и приносит доход.'}
];
const BK={};BUILD.forEach(b=>BK[b.id]=b);
const MAXL=6;
const COST_C=[150,500,1000,1800,3000,4500],COST_M=[0,10,25,45,70,100];
const LVLN=['Стройплощадка','Скромное','Отремонтированное','Современное','Большое','Престижное','Легендарное'];
const STAGEN=['Пустой участок','Подготовка территории','Доставка материалов','Начало строительства','Возведение конструкции','Внешняя отделка','Финальные работы','Готово к завершению'];
const PEOPLE=[
 {n:'Глеб Подсолнухов',r:'Мэр',c:'Добродушный, любит длинные речи и большие планы.',col:'#4F7CAC'},
 {n:'Вера Линейкина',r:'Архитектор',c:'Педантична, всё меряет рулеткой и рисует планы.',col:'#8E5CC4'},
 {n:'Тимофей Кирпичёв',r:'Строитель',c:'Сильный и немногословный. Работает от рассвета.',col:'#E57C2F'},
 {n:'Луиза Пышкина',r:'Владелица кафе',c:'Весёлая, печёт лучшие пироги в округе.',col:'#D9534F'},
 {n:'Степан Колосов',r:'Фермер',c:'Неторопливый и мудрый, знает погоду наперёд.',col:'#3FA34D'},
 {n:'Мила Монеткина',r:'Торговка',c:'Бойкая, умеет договориться с кем угодно.',col:'#F2B632'},
 {n:'Артём Шестерёнкин',r:'Механик',c:'Изобретатель, чинит всё, что крутится.',col:'#2F9C95'}
];
function need(id,st){return st.lvl===0?(id==='house'?0:10):30;}
function stageOf(id,st){const nd=need(id,st);if(st.lvl>=MAXL)return -1;if(nd===0)return 7;if(st.stars>=nd)return 7;if(st.stars===0)return 0;
 if(nd===30)return Math.min(6,Math.ceil(st.stars/5));return Math.min(6,Math.ceil(st.stars/nd*6));}

// ===== STATE =====
const SAVE_KEY='myvillage.save.v1';
function defaultRoads(){const r=[];for(let i=0;i<12;i++){if(!WATER.has('6,'+i))r.push('6,'+i);if(i!==6&&!WATER.has(i+',6'))r.push(i+',6');}return r;}
function defaultState(){
 const b={};for(const d of BUILD)b[d.id]={lvl:d.start||0,stars:0,x:d.x,y:d.y,ts:Date.now()};
 return{v:1,created:false,name:'',flag:0,crest:0,coins:300,mat:15,gems:40,lives:5,livesTs:Date.now(),maxLevel:0,reserve:0,active:null,b,zones:['C'],roads:defaultRoads(),decor:[{x:5,y:4,t:'tree'},{x:7,y:7,t:'flowers'},{x:4,y:5,t:'lamp'}],daily:{day:'',base:null,claimed:{}},story:0,achC:{},st:{wins:0,losses:0,coins:0,upg:0,collect:0,stars:0},gift:'',mayor:0,tut:0,chap:0};
}
let S=load();
function load(){try{const raw=localStorage.getItem(SAVE_KEY);if(raw){const s=JSON.parse(raw);const d=defaultState();for(const k in d)if(!(k in s))s[k]=d[k];for(const b of BUILD)if(!s.b[b.id])s.b[b.id]=d.b[b.id];return s;}}catch(e){}return defaultState();}
const TG=window.Telegram&&window.Telegram.WebApp&&window.Telegram.WebApp.initData?window.Telegram.WebApp:null;
function cloudSave(){if(!TG||!TG.CloudStorage)return;try{const j=JSON.stringify(S),parts=[];for(let i=0;i<j.length;i+=3800)parts.push(j.slice(i,i+3800));parts.forEach((p,i)=>TG.CloudStorage.setItem('mv'+i,p));TG.CloudStorage.setItem('mvn',String(parts.length));}catch(e){}}
function cloudLoad(cb){if(!TG||!TG.CloudStorage)return cb(null);try{TG.CloudStorage.getItem('mvn',(e,n)=>{n=parseInt(n);if(e||!n)return cb(null);const keys=[];for(let i=0;i<n;i++)keys.push('mv'+i);TG.CloudStorage.getItems(keys,(e2,v)=>{if(e2||!v)return cb(null);try{cb(JSON.parse(keys.map(k=>v[k]||'').join('')));}catch(x){cb(null);}});});}catch(e){cb(null);}}
let cloudT=0;
function save(){S.savedAt=Date.now();clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){}},150);clearTimeout(cloudT);cloudT=setTimeout(cloudSave,2500);}
let saveT=0;
function haptic(k){try{if(!TG||!TG.HapticFeedback)return;if(k==='win')TG.HapticFeedback.notificationOccurred('success');else if(k==='lose')TG.HapticFeedback.notificationOccurred('error');else TG.HapticFeedback.impactOccurred(k||'light');}catch(e){}}

function regen(){const now=Date.now();if(S.lives>=MAX_LIVES){S.livesTs=now;return;}const k=Math.floor((now-S.livesTs)/LIFE_MS);if(k>0){S.lives=Math.min(MAX_LIVES,S.lives+k);S.livesTs+=k*LIFE_MS;if(S.lives>=MAX_LIVES)S.livesTs=now;}}
function loseLife(){regen();if(S.lives>=MAX_LIVES)S.livesTs=Date.now();S.lives=Math.max(0,S.lives-1);save();}
function addLife(n){regen();S.lives=Math.min(MAX_LIVES,S.lives+n);if(S.lives>=MAX_LIVES)S.livesTs=Date.now();}
function addCoins(n){S.coins+=n;if(n>0)S.st.coins+=n;}
function fmtT(ms){ms=Math.max(0,ms);const m=Math.floor(ms/60000),s=Math.floor(ms%60000/1000);return m+':'+String(s).padStart(2,'0');}
function today(){return new Date().toDateString();}
function builtCount(){return BUILD.filter(d=>S.b[d.id].lvl>=1).length;}
function pop(){let p=0;for(const d of BUILD){const st=S.b[d.id];if(st.lvl&&d.inc.pop)p+=d.inc.pop*st.lvl;}return p;}
function joy(){let j=0;for(const d of BUILD){const st=S.b[d.id];if(st.lvl&&d.inc.joy)j+=d.inc.joy*st.lvl;}return j;}
function incMult(){return 1+joy()*.02+pop()*.004;}
function zoneOpen(k){return S.zones.includes(k);}
function pending(id){const d=BK[id],st=S.b[id];if(!st.lvl||!zoneOpen(d.z))return{c:0,m:0};const h=Math.min(8,(Date.now()-st.ts)/3600000);return{c:Math.floor((d.inc.c||0)*st.lvl*incMult()*h),m:Math.floor((d.inc.m||0)*st.lvl*h)};}
function collect(id){const p=pending(id);if(p.c<1&&p.m<1)return null;addCoins(p.c);S.mat+=p.m;S.b[id].ts=Date.now();return p;}
function canBeProject(id){const d=BK[id],st=S.b[id];return zoneOpen(d.z)&&st.lvl<MAXL;}
function setProject(id){if(!canBeProject(id))return;S.active=id;const st=S.b[id],nd=need(id,st);if(S.reserve>0&&st.stars<nd){const k=Math.min(S.reserve,nd-st.stars);st.stars+=k;S.reserve-=k;if(k)toast('Из запаса добавлено звёзд: '+k);}if(S.tut===2)S.tut=3;save();refresh();}
function awardStar(){S.st.stars++;const id=S.active;if(id&&canBeProject(id)){const st=S.b[id],nd=need(id,st);if(st.stars<nd){st.stars++;return{id,stars:st.stars,need:nd};}}S.reserve++;return{reserve:true};}
function upgradeCost(id){const st=S.b[id];return{c:COST_C[st.lvl],m:COST_M[st.lvl]};}
function canUpgrade(id){const st=S.b[id];if(st.lvl>=MAXL||!zoneOpen(BK[id].z))return false;return st.stars>=need(id,st);}
function doUpgrade(id){
 const st=S.b[id],cost=upgradeCost(id);
 if(!canUpgrade(id))return;
 if(S.coins<cost.c||S.mat<cost.m){toast('Не хватает: '+(S.coins<cost.c?(cost.c-S.coins)+' монет ':'')+(S.mat<cost.m?(cost.m-S.mat)+' материалов':''));return;}
 if(st.lvl>0)collect(id);
 S.coins-=cost.c;S.mat-=cost.m;st.lvl++;st.stars=0;st.ts=Date.now();S.st.upg++;
 if(S.active===id&&st.lvl>=MAXL)S.active=null;
 if(S.tut===1&&id==='house'){S.tut=2;}
 V.celebrate={x:st.x,y:st.y,t:0};
 save();refresh();
 haptic('win');
 const d=BK[id],lvN=st.lvl,it=d.inc.c?IC.coin+' '+Math.round(d.inc.c*lvN*incMult())+' в час':d.inc.m?IC.mat+' '+d.inc.m*lvN+' в час':d.inc.pop?IC.people+' '+d.inc.pop*lvN+' жителей':'Уют +'+d.inc.joy*lvN;
 openModal(`<div class="ribbon">${lvN===1?'Построено!':'Новый уровень!'}</div><div class="chestwrap"><div class="rays"></div><img class="popin" src="${thumb(id,lvN,150)}" width="150" height="150" alt=""></div><h2 style="text-align:center">${d.n}${lvN>1?' · уровень '+lvN:''}</h2><div class="pips" style="justify-content:center">${Array.from({length:MAXL},(_,i)=>`<i class="${i<lvN?'on':''}"></i>`).join('')}</div><div class="rwds" style="justify-content:center"><span>${it}</span></div><div class="acts" style="justify-content:center"><button class="btn green" onclick="closeModal()">Отлично!</button></div>`);
}
function zoneReq(z){return[{ok:S.maxLevel>=z.lv,t:'Пройдено уровней: '+Math.min(S.maxLevel,z.lv)+' из '+z.lv},{ok:builtCount()>=z.b,t:'Построено зданий: '+Math.min(builtCount(),z.b)+' из '+z.b},{ok:S.coins>=z.cost,t:z.cost+' монет'}];}
function openZone(k){const z=ZK[k];if(zoneReq(z).some(r=>!r.ok))return;S.coins-=z.cost;S.zones.push(k);for(const d of BUILD)if(d.z===k)S.b[d.id].ts=Date.now();save();closeModal();refresh();toast(z.n+' открыт!');initWalkers();}

// ===== QUESTS =====
const DAILY=[
 {id:'d1',n:'Пройдите 5 уровней',k:'wins',need:5,rw:{c:150,g:1}},
 {id:'d2',n:'Заработайте 500 монет',k:'coins',need:500,rw:{m:10}},
 {id:'d3',n:'Получите 3 строительные звезды',k:'stars',need:3,rw:{g:3}},
 {id:'d4',n:'Соберите доход 2 раза',k:'collect',need:2,rw:{c:100}},
 {id:'d5',n:'Постройте или улучшите здание',k:'upg',need:1,rw:{g:5,l:1}}
];
const lvlOf=id=>S.b[id].lvl;
const STORY=[
 {p:0,n:'Постройте первый дом',t:'Добро пожаловать! Начнём с дома для первых жителей.',f:()=>[Math.min(1,lvlOf('house')),1],rw:{c:100}},
 {p:3,n:'Пройдите 3 уровня',t:'Мне нужны помощники, чтобы открыть кафе. Покажите, на что вы способны!',f:()=>[Math.min(S.maxLevel,3),3],rw:{c:120,m:5}},
 {p:3,n:'Постройте кафе',t:'Соберите 10 звёзд для кафе — и я испеку пирог на весь посёлок.',f:()=>[Math.min(1,lvlOf('cafe')),1],rw:{c:200,g:5}},
 {p:1,n:'Откройте жилой район',t:'Посёлку тесно. Я начертила план нового квартала.',f:()=>[zoneOpen('R')?1:0,1],rw:{c:250}},
 {p:2,n:'Постройте коттедж',t:'Кирпичи готовы. Нужна только ваша команда.',f:()=>[Math.min(1,lvlOf('cottage')),1],rw:{m:15}},
 {p:0,n:'Улучшите мэрию до 2 уровня',t:'Нашему посёлку нужна достойная мэрия!',f:()=>[Math.min(2,lvlOf('hall')),2],rw:{g:8}},
 {p:5,n:'Откройте торговый район',t:'Где торговля — там и монеты. Откроем рынок!',f:()=>[zoneOpen('T')?1:0,1],rw:{c:400}},
 {p:5,n:'Постройте пекарню',t:'Без свежего хлеба рынок не рынок.',f:()=>[Math.min(1,lvlOf('bakery')),1],rw:{c:300,m:10}},
 {p:4,n:'Откройте парк и озеро',t:'Людям нужен отдых. У озера прекрасное место.',f:()=>[zoneOpen('P')?1:0,1],rw:{g:10}},
 {p:4,n:'Посадите сад',t:'Мои яблони приживутся у воды.',f:()=>[Math.min(1,lvlOf('garden')),1],rw:{c:350}},
 {p:3,n:'Улучшите кафе до 3 уровня',t:'Гостей всё больше! Кафе пора расширять.',f:()=>[Math.min(3,lvlOf('cafe')),3],rw:{g:10,c:300}},
 {p:0,n:'Восстановите центральную площадь',t:'Пусть мэрия, дом и кафе станут 3 уровня — площадь засияет.',f:()=>[['hall','house','cafe'].filter(i=>lvlOf(i)>=3).length,3],rw:{g:15}},
 {p:6,n:'Откройте развлекательный район',t:'Я собрал проектор для кинотеатра. Осталось место!',f:()=>[zoneOpen('E')?1:0,1],rw:{c:600}},
 {p:6,n:'Постройте кинотеатр',t:'Первый сеанс — для всех жителей бесплатно.',f:()=>[Math.min(1,lvlOf('cinema')),1],rw:{g:10}},
 {p:0,n:'Откройте общественный район',t:'Школа и больница — основа большого посёлка.',f:()=>[zoneOpen('O')?1:0,1],rw:{c:800}},
 {p:6,n:'Откройте промышленный район',t:'Завод даст нам материалы для больших строек.',f:()=>[zoneOpen('I')?1:0,1],rw:{g:20}},
 {p:1,n:'Постройте 20 зданий',t:'Финальный план: посёлок, который превращается в город.',f:()=>[Math.min(20,builtCount()),20],rw:{g:40,c:2000}}
];
const ACH=[
 {id:'l10',n:'Пройти 10 уровней',f:()=>[S.maxLevel,10],rw:{g:5}},
 {id:'l100',n:'Пройти 100 уровней',f:()=>[S.maxLevel,100],rw:{g:20}},
 {id:'l500',n:'Пройти 500 уровней',f:()=>[S.maxLevel,500],rw:{g:60}},
 {id:'l1000',n:'Пройти 1 000 уровней',f:()=>[S.maxLevel,1000],rw:{g:150}},
 {id:'b5',n:'Построить 5 зданий',f:()=>[builtCount(),5],rw:{c:500}},
 {id:'b10',n:'Построить 10 зданий',f:()=>[builtCount(),10],rw:{g:15}},
 {id:'b22',n:'Построить все 22 здания',f:()=>[builtCount(),22],rw:{g:50}},
 {id:'cafe5',n:'Улучшить кафе до 5 уровня',f:()=>[lvlOf('cafe'),5],rw:{g:25}},
 {id:'zones',n:'Открыть все районы',f:()=>[S.zones.length,7],rw:{g:40}},
 {id:'upg25',n:'Сделать 25 улучшений',f:()=>[S.st.upg,25],rw:{g:20}},
 {id:'col50',n:'Собрать доход 50 раз',f:()=>[S.st.collect,50],rw:{c:1500}}
];
function ensureDaily(){if(S.daily.day!==today()){S.daily={day:today(),base:{...S.st},claimed:{}};save();}}
function dailyProg(q){return Math.min(q.need,S.st[q.k]-(S.daily.base[q.k]||0));}
function giveRw(rw){if(rw.c)addCoins(rw.c);if(rw.m)S.mat+=rw.m;if(rw.g)S.gems+=rw.g;if(rw.l)addLife(rw.l);}
function rwHtml(rw){return(rw.c?'<span>'+IC.coin+rw.c+'</span>':'')+(rw.m?'<span>'+IC.mat+rw.m+'</span>':'')+(rw.g?'<span>'+IC.gem+rw.g+'</span>':'')+(rw.l?'<span>'+IC.heart+rw.l+'</span>':'');}
function questsReady(){ensureDaily();let n=0;for(const q of DAILY)if(!S.daily.claimed[q.id]&&dailyProg(q)>=q.need)n++;const s=STORY[S.story];if(s){const[a,b]=s.f();if(a>=b)n++;}for(const a of ACH)if(!S.achC[a.id]){const[x,y]=a.f();if(x>=y)n++;}return n;}

// ===== UI CORE =====
let tab='village';
function show(t){
 tab=t;
 if(TG&&TG.BackButton){if(t==='game')TG.BackButton.show();else TG.BackButton.hide();}
 for(const s of document.querySelectorAll('.scr'))s.hidden=s.id!=='scr-'+t;
 document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
 $('#app').classList.toggle('hide-nav',t==='game');
 if(t==='village'){vResize();}
 if(t==='game'){gResize();}
 refresh();
}
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{if(b.dataset.t==='village'&&V.tool){}show(b.dataset.t);});
function toast(m){const t=$('#toast');t.textContent=m;t.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.opacity=0,2200);}
function openModal(html,onClose){$('#sheet').innerHTML=html;$('#modal').hidden=false;modalClose=onClose||null;}
let modalClose=null;
function closeModal(){$('#modal').hidden=true;const f=modalClose;modalClose=null;if(f)f();}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'&&!$('#modal').dataset.lock)closeModal();});
function crestSvg(size,ci,fi,letter){
 const col=FLAGS[fi||0];const L=(letter||'?').toUpperCase().slice(0,1);
 const shapes=['<path d="M4 4h32v14c0 10-8 16-16 19C12 34 4 28 4 18z"/>','<circle cx="20" cy="20" r="17"/>','<path d="M6 3h28v34l-14-7-14 7z"/>','<path d="M20 2l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"/>'];
 return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" style="flex:none"><g fill="${col}" stroke="#3A2C10" stroke-width="2.2" stroke-linejoin="round">${shapes[ci||0]}</g><text x="20" y="${ci===3?25:24}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${ci===3?11:15}" fill="#fff">${L.replace(/[<>&"]/g,'')}</text></svg>`;
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
const LOOKS=[
 {skin:'#F2C49B',cloth:'#34507D',back:'',front:'<path d="M24 40c0-9 2-13 4-15v15zM56 40c0-9-2-13-4-15v15z" fill="#BDBDBD"/>',beard:'<path d="M32 44q4-3.5 8 0q4-3.5 8 0q-4 3.5-8 1.2q-4 2.3-8-1.2z" fill="#A9A9A9"/>',acc:'<rect x="27" y="3" width="26" height="17" rx="2" fill="#2E3440"/><rect x="27" y="14" width="26" height="3.5" fill="#B5523B"/><rect x="20" y="18.5" width="40" height="4.5" rx="2.2" fill="#2E3440"/>',collar:'<path d="M33 57l7 10 7-10z" fill="#fff"/><path d="M38.6 59h2.8l1.6 9-3 4-3-4z" fill="#C0392B"/>'},
 {skin:'#F2C49B',cloth:'#8E5CC4',back:'<path d="M21 40c-2-16 6-26 19-26s21 10 19 26c0 7-2 11-4 13h-5V30H30v23h-5c-2-2-4-6-4-13z" fill="#6B3F22"/>',front:'<path d="M24 33c2-10 8-16 16-16s14 6 16 16c-6-5-12-7-16-7s-10 2-16 7z" fill="#7A4A28"/>',acc:'<g fill="rgba(255,255,255,.25)" stroke="#3A2C10" stroke-width="1.6"><circle cx="34" cy="37.5" r="5"/><circle cx="46" cy="37.5" r="5"/></g><path d="M39 37.5h2" stroke="#3A2C10" stroke-width="1.6"/><rect x="55" y="18" width="3" height="17" rx="1" transform="rotate(28 56 26)" fill="#F2B632"/><path d="M60.5 32.5l-2 3.3-.9-3.6z" fill="#3A2C10"/>',collar:'<path d="M32 57q8 6 16 0l-2 5q-6 4-12 0z" fill="#fff"/>'},
 {skin:'#F0BE94',cloth:'#E57C2F',back:'',front:'',beard:'<path d="M25 37c1 11 6 18 15 18s14-7 15-18c-3 6-7 8-15 8s-12-2-15-8z" fill="#C46A2B"/>',acc:'<path d="M22 31c0-11 8-18 18-18s18 7 18 18z" fill="#F7C23C"/><path d="M38 13h4v18h-4z" fill="#FFE07A"/><rect x="19" y="29" width="42" height="4.5" rx="2.2" fill="#E0A21E"/>',collar:'<rect x="10" y="68" width="60" height="4" fill="#FFF3A0"/><rect x="31" y="56" width="4" height="24" fill="#FFF3A0"/><rect x="45" y="56" width="4" height="24" fill="#FFF3A0"/>'},
 {skin:'#F6CCA6',cloth:'#F6EFE6',back:'<circle cx="40" cy="13" r="8.5" fill="#A5432A"/>',front:'<path d="M24 36c0-13 7-20 16-20s16 7 16 20c-3-7-8-12-16-12s-13 5-16 12z" fill="#B5502F"/>',acc:'<circle cx="40" cy="13" r="3" fill="#F26B8A"/>',collar:'<path d="M24 66h32v14H24z" fill="#D9534F"/><path d="M30 66h20" stroke="#fff" stroke-width="1.5" stroke-dasharray="2 2"/>',blush:.5},
 {skin:'#EDB98C',cloth:'#C9583F',back:'',front:'',beard:'<path d="M28 42c2 8 6 12 12 12s10-4 12-12c-3 3-7 4.5-12 4.5s-9-1.5-12-4.5z" fill="#D6D6D6"/>',acc:'<ellipse cx="40" cy="25" rx="27" ry="6" fill="#E8C468"/><path d="M27 25c0-10 5-14 13-14s13 4 13 14z" fill="#F2D27F"/><rect x="27" y="20" width="26" height="3.5" fill="#B5523B"/>',collar:'<rect x="26" y="58" width="5" height="22" fill="#4F7CAC"/><rect x="49" y="58" width="5" height="22" fill="#4F7CAC"/><path d="M10 64h60M10 72h60M22 56v24M58 56v24" stroke="rgba(0,0,0,.12)" stroke-width="2"/>'},
 {skin:'#E0A97E',cloth:'#F2B632',back:'<path d="M21 38c-1-15 7-23 19-23s20 8 19 23v28H21z" fill="#3A2420"/>',front:'<path d="M24 34c1-12 8-18 16-18s15 6 16 16c-8-8-21-6-32 2z" fill="#4A2E28"/>',acc:'<circle cx="25" cy="45" r="2.2" fill="#F2C94C"/><circle cx="55" cy="45" r="2.2" fill="#F2C94C"/>',collar:'<path d="M27 56q13 9 26 0l-2 7q-11 6-22 0z" fill="#D9534F"/>',blush:.45},
 {skin:'#EBB98F',cloth:'#2F9C95',back:'',front:'<path d="M25 33l3 6 2-7zM55 33l-3 6-2-7z" fill="#3A2C20"/>',acc:'<path d="M24 31c0-10 7-16 16-16s16 6 16 16z" fill="#2F9C95"/><path d="M52 29h13q-2 5-13 5z" fill="#247A74"/><rect x="27" y="22" width="26" height="5.5" rx="2.7" fill="#5A5F66"/><circle cx="34" cy="24.7" r="3.3" fill="#9CD3E8" stroke="#3A3F45"/><circle cx="46" cy="24.7" r="3.3" fill="#9CD3E8" stroke="#3A3F45"/><ellipse cx="49" cy="44" rx="2.6" ry="1.3" fill="rgba(60,50,40,.35)"/>',collar:'<rect x="30" y="58" width="20" height="22" rx="3" fill="#247A74"/><circle cx="34" cy="62" r="1.5" fill="#F2C94C"/><circle cx="46" cy="62" r="1.5" fill="#F2C94C"/>'}
];
let pfN=0;
function personFace(i,size){const P=PEOPLE[i],k=LOOKS[i],id='pf'+(pfN++);const sk=k.skin;
 return `<svg viewBox="0 0 80 80" width="${size}" height="${size}" class="face" style="flex:none"><defs><radialGradient id="${id}g" cx=".4" cy=".3"><stop offset="0" stop-color="#FFFDF3"/><stop offset="1" stop-color="${P.col}" stop-opacity=".55"/></radialGradient><clipPath id="${id}c"><circle cx="40" cy="40" r="37"/></clipPath></defs><circle cx="40" cy="40" r="38" fill="url(#${id}g)"/><g clip-path="url(#${id}c)">${k.back}<path d="M8 82c2-17 14-26 32-26s30 9 32 26z" fill="${k.cloth}"/><path d="M8 82c2-17 14-26 32-26" stroke="rgba(255,255,255,.25)" stroke-width="3" fill="none"/>${k.collar||''}<path d="M34 46h12v12q-6 4-12 0z" fill="${shade(sk,-.1)}"/><ellipse cx="25.5" cy="39" rx="3.2" ry="4.2" fill="${shade(sk,-.04)}"/><ellipse cx="54.5" cy="39" rx="3.2" ry="4.2" fill="${shade(sk,-.04)}"/><ellipse cx="40" cy="37" rx="15" ry="17" fill="${sk}"/><ellipse cx="35" cy="30" rx="6" ry="4" fill="rgba(255,255,255,.18)"/><ellipse cx="31" cy="43" rx="3.4" ry="2" fill="rgba(240,110,100,${k.blush||.3})"/><ellipse cx="49" cy="43" rx="3.4" ry="2" fill="rgba(240,110,100,${k.blush||.3})"/><path d="M31 32.5q3-2 6 0M43 32.5q3-2 6 0" stroke="#4A3020" stroke-width="1.5" fill="none" stroke-linecap="round"/><ellipse cx="34" cy="37.5" rx="2.2" ry="2.8" fill="#2E2010"/><ellipse cx="46" cy="37.5" rx="2.2" ry="2.8" fill="#2E2010"/><circle cx="34.8" cy="36.5" r=".85" fill="#fff"/><circle cx="46.8" cy="36.5" r=".85" fill="#fff"/><path d="M39 40.5q1 1.6 2 0" stroke="${shade(sk,-.25)}" stroke-width="1.2" fill="none"/>${k.beard||''}<path d="M35.5 46.5q4.5 3.6 9 0" stroke="#8A3A2A" stroke-width="1.8" fill="none" stroke-linecap="round"/>${k.front}${k.acc}</g><circle cx="40" cy="40" r="38" fill="none" stroke="#fff" stroke-width="3"/></svg>`;}

function refresh(){
 regen();ensureDaily();
 $('#vnameT').textContent=S.name||'Мой посёлок';
 $('#crestTop').innerHTML=crestSvg(32,S.crest,S.flag,S.name||'М');
 const t=S.lives<MAX_LIVES?'<small>'+fmtT(LIFE_MS-(Date.now()-S.livesTs))+'</small>':'<small>полно</small>';
 $('#pLives').innerHTML=IC.heart+S.lives+' '+t;
 $('#pCoins').innerHTML=IC.coin+S.coins.toLocaleString('ru');
 $('#pMat').innerHTML=IC.mat+S.mat;
 $('#pGems').innerHTML=IC.gem+S.gems;
 $('#navQ').classList.toggle('dot',questsReady()>0);
 if(tab==='village')renderVillageUi();
 if(tab==='levels')renderLevels();
 if(tab==='build')renderBuild();
 if(tab==='quests')renderQuests();
 if(tab==='shop')renderShop();
}
setInterval(()=>{const l=S.lives;regen();if(l!==S.lives)save();const t=S.lives<MAX_LIVES?'<small>'+fmtT(LIFE_MS-(Date.now()-S.livesTs))+'</small>':'<small>полно</small>';$('#pLives').innerHTML=IC.heart+S.lives+' '+t;const lt=document.getElementById('lifeTimer');if(lt)lt.textContent=fmtT(LIFE_MS-(Date.now()-S.livesTs));},1000);
$('#vname').onclick=()=>openProfile();

// ===== DRAW HELPERS =====
function shade(hex,a){let c=hex.replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');let r=parseInt(c.slice(0,2),16),g=parseInt(c.slice(2,4),16),b=parseInt(c.slice(4,6),16);if(a<0){r*=1+a;g*=1+a;b*=1+a;}else{r+=(255-r)*a;g+=(255-g)*a;b+=(255-b)*a;}return`rgb(${r|0},${g|0},${b|0})`;}
function poly(ctx,pts,fill,stroke){ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}}
function isoBox(ctx,cx,cy,hw,hh,h,col){
 ctx.lineWidth=.7;const ol='rgba(60,40,20,.22)';
 poly(ctx,[cx-hw,cy,cx,cy+hh,cx,cy+hh-h,cx-hw,cy-h],shade(col,-.1),ol);
 poly(ctx,[cx,cy+hh,cx+hw,cy,cx+hw,cy-h,cx,cy+hh-h],shade(col,-.3),ol);
 poly(ctx,[cx,cy-hh-h,cx+hw,cy-h,cx,cy+hh-h,cx-hw,cy-h],shade(col,.1),ol);
}
function faceL(cx,cy,hw,hh,h,u,v){return[cx-hw+u*hw,cy+u*hh-v*h];}
function faceR(cx,cy,hw,hh,h,u,v){return[cx+u*hw,cy+hh-u*hh-v*h];}
function quad(ctx,f,cx,cy,hw,hh,h,u0,u1,v0,v1,fill){const a=f(cx,cy,hw,hh,h,u0,v0),b=f(cx,cy,hw,hh,h,u1,v0),c=f(cx,cy,hw,hh,h,u1,v1),d=f(cx,cy,hw,hh,h,u0,v1);poly(ctx,[...a,...b,...c,...d],fill);}
function windows(ctx,cx,cy,hw,hh,h,cols,rows,v0,v1,cur,box){
 const rowH=(v1-v0)/rows,ex=Math.min(.05,1.6/h);
 for(const f of[faceL,faceR]){const L=f===faceL;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const u0=(i+.25)/cols,u1=(i+.72)/cols,vs=v0+rowH*j+rowH*.2,ve=vs+rowH*.62;
   const Q=(a,b,c,d2,col)=>quad(ctx,f,cx,cy,hw,hh,h,a,b,c,d2,col);
   Q(u0-.035,u1+.035,vs-ex,ve+ex,L?'#FFF8EC':'#E6D8C0');
   Q(u0,u1,vs,ve,L?'#9FD3EC':'#7DB4CF');
   Q(u0,u1,vs+(ve-vs)*.6,ve,L?'rgba(255,255,255,.35)':'rgba(255,255,255,.15)');
   const cw=(u1-u0)*.26;Q(u0,u0+cw,vs+(ve-vs)*.3,ve,cur);Q(u1-cw,u1,vs+(ve-vs)*.3,ve,shade(cur,-.08));
   const a=f(cx,cy,hw,hh,h,(u0+u1)/2,vs),b=f(cx,cy,hw,hh,h,(u0+u1)/2,ve);ctx.strokeStyle=L?'#FFF8EC':'#E6D8C0';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
   Q(u0-.06,u1+.06,vs-ex*2.2,vs-ex*.6,L?'#E2CDA8':'#C4AD88');
   if(box&&j===0){Q(u0-.04,u1+.04,vs-ex*5,vs-ex*2.2,L?'#9A6A3E':'#7E5530');
    for(let q=0;q<4;q++){const p=f(cx,cy,hw,hh,h,u0+(u1-u0)*(q+.5)/4,vs-ex*1.6);ctx.fillStyle=['#F26B8A','#FFD25A','#fff','#E57C2F'][(q+i)%4];ctx.beginPath();ctx.arc(p[0],p[1],1.5,0,7);ctx.fill();ctx.fillStyle='#4E9A47';ctx.beginPath();ctx.arc(p[0]+1.2,p[1]+.8,1,0,7);ctx.fill();}}
  }
 }
}
const L3=(P,Q,t)=>[P[0]+(Q[0]-P[0])*t,P[1]+(Q[1]-P[1])*t];
function tiles(ctx,P,Q,P2,Q2,col,n){
 ctx.strokeStyle=col;ctx.lineWidth=.8;
 for(let k=1;k<=n;k++){const t=k/n,t0=(k-1)/n;const a=L3(P,P2,t),b=L3(Q,Q2,t),a0=L3(P,P2,t0),b0=L3(Q,Q2,t0);
  if(k<n){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();}
  const m=7;ctx.beginPath();for(let i=1;i<m;i++){const u=(i+(k%2?.5:0))/m;if(u>=1)continue;const x=L3(a,b,u),y=L3(a0,b0,u);ctx.moveTo(x[0],x[1]);ctx.lineTo(y[0],y[1]);}ctx.stroke();}
}
function pyramid(ctx,cx,cy,hw,hh,h,rh,col){
 const o=1.14,A=[cx,cy-h-rh],L=[cx-hw*o,cy-h+1],B=[cx,cy+hh*o-h+1],R=[cx+hw*o,cy-h+1];
 poly(ctx,[...L,...B,...A],shade(col,0));poly(ctx,[...B,...R,...A],shade(col,-.24));
 tiles(ctx,L,B,A,A,shade(col,-.22),4);tiles(ctx,B,R,A,A,shade(col,-.42),4);
 ctx.strokeStyle=shade(col,.4);ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(B[0],B[1]);ctx.lineTo(A[0],A[1]);ctx.stroke();
 ctx.strokeStyle=shade(col,-.5);ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(L[0],L[1]);ctx.lineTo(B[0],B[1]);ctx.lineTo(R[0],R[1]);ctx.stroke();
}
function gable(ctx,cx,cy,hw,hh,h,rh,col){
 const o=1.1;
 // ridge parallel to left face
 const L=[cx-hw*o,cy-h],B=[cx,cy+hh*o-h],R=[cx+hw*o,cy-h],T=[cx,cy-hh*o-h];
 const m1=[(L[0]+T[0])/2,(L[1]+T[1])/2-rh],m2=[(B[0]+R[0])/2,(B[1]+R[1])/2-rh];
 poly(ctx,[...L,...B,...m2,...m1],shade(col,0));
 poly(ctx,[...B,...R,...m2],shade(col,-.3));
 tiles(ctx,L,B,m1,m2,shade(col,-.22),5);
 ctx.strokeStyle=shade(col,.4);ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(m1[0],m1[1]);ctx.lineTo(m2[0],m2[1]);ctx.stroke();
 ctx.strokeStyle=shade(col,-.5);ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(L[0],L[1]);ctx.lineTo(B[0],B[1]);ctx.lineTo(R[0],R[1]);ctx.stroke();
 const gm=L3(B,R,.5);ctx.fillStyle='#FFF8EC';ctx.beginPath();ctx.arc(gm[0]-1,gm[1]-rh*.45,2.2,0,7);ctx.fill();ctx.fillStyle='#9FD3EC';ctx.beginPath();ctx.arc(gm[0]-1,gm[1]-rh*.45,1.4,0,7);ctx.fill();
}
function tree(ctx,x,y,s,col){ctx.fillStyle='#7A5233';ctx.fillRect(x-1.5*s,y-8*s,3*s,8*s);ctx.fillStyle=shade(col||'#4E9A47',-.15);ctx.beginPath();ctx.arc(x,y-12*s,7*s,0,7);ctx.fill();ctx.fillStyle=col||'#5FAE53';ctx.beginPath();ctx.arc(x-2*s,y-14*s,5*s,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(x-3*s,y-16*s,2*s,0,7);ctx.fill();}
function flag(ctx,x,y,col,t){ctx.strokeStyle='#5A4630';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-16);ctx.stroke();const w=Math.sin(t*4)*1.5;poly(ctx,[x,y-16,x+10,y-13+w,x,y-10],col);}

function drawBuilding(ctx,d,st,cx,cy,t,thumb){
 const lv=st.lvl,stage=stageOf(d.id,st);
 const f=Math.min(.92,.6+.055*Math.max(lv,1));
 const hw=32*f,hh=16*f;
 let top=cy-20;
 if(lv===0){
  // construction site
  const s=stage;
  if(s===0||s===7&&need(d.id,st)===0){ctx.setLineDash([4,3]);ctx.lineWidth=1.5;poly(ctx,[cx-hw,cy,cx,cy-hh,cx+hw,cy,cx,cy+hh],'rgba(255,255,255,.25)','#7A5518');ctx.setLineDash([]);
   ctx.fillStyle='#8A5A34';ctx.fillRect(cx-1,cy-18,2,14);ctx.fillStyle='#F6E3C0';ctx.fillRect(cx-9,cy-24,18,9);ctx.strokeStyle='#8A5A34';ctx.strokeRect(cx-9,cy-24,18,9);ctx.fillStyle='#8A5A34';ctx.font='bold 7px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(need(d.id,st)===0?'СТРОЙ':'УЧАСТОК',cx,cy-17.5);return cy-26;}
  poly(ctx,[cx-hw,cy,cx,cy-hh,cx+hw,cy,cx,cy+hh],'#B89466');
  if(s>=2){for(let i=0;i<3;i++){isoBox(ctx,cx-hw*.55+i*4,cy+hh*.35-i*1,5,2.5,5,'#C98B4E');}isoBox(ctx,cx+hw*.55,cy+2,6,3,7,'#A0A4A8');}
  if(s>=3)isoBox(ctx,cx,cy,hw*.8,hh*.8,4,'#BDB6A8');
  const fh=s>=4?(s>=5?22:14):0;
  if(s>=5){isoBox(ctx,cx,cy-4,hw*.7,hh*.7,fh*(s>=6?1:.6),shade(d.col,-.05));}
  if(s>=4){ctx.strokeStyle='#8A5A34';ctx.lineWidth=2;for(const[px,py]of[[cx-hw*.75,cy-4],[cx,cy-4+hh*.75],[cx+hw*.75,cy-4],[cx,cy-4-hh*.75]]){ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px,py-fh-6);ctx.stroke();}ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cx-hw*.75,cy-4-fh-4);ctx.lineTo(cx,cy-4+hh*.75-fh-4);ctx.lineTo(cx+hw*.75,cy-4-fh-4);ctx.stroke();}
  if(s>=6){ctx.strokeStyle='#E0A82E';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx+hw*.9,cy);ctx.lineTo(cx+hw*.9,cy-50);ctx.lineTo(cx-hw*.4,cy-50);ctx.stroke();ctx.beginPath();ctx.moveTo(cx-hw*.2,cy-50);ctx.lineTo(cx-hw*.2,cy-36+Math.sin(t*2)*2);ctx.stroke();top=cy-54;}
  return Math.min(top,cy-fh-12);
 }
 const kind=d.k;
 const gold=lv>=6;
 // plinth
 poly(ctx,[cx-hw*1.08,cy,cx,cy-hh*1.08,cx+hw*1.08,cy,cx,cy+hh*1.08],gold?'#E8C86A':'#CFC3A6');
 if(kind==='park'||kind==='garden'){
  poly(ctx,[cx-hw,cy,cx,cy-hh,cx+hw,cy,cx,cy+hh],d.col);
  ctx.strokeStyle='#E8D9B0';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx-hw*.5,cy-hh*.5);ctx.lineTo(cx+hw*.5,cy+hh*.5);ctx.stroke();
  const n=kind==='park'?1+lv:Math.ceil(lv/2);
  const spots=[[-.5,-.1],[.45,-.15],[0,-.55],[-.15,.45],[.55,.3],[-.6,.25],[.1,.1]];
  if(kind==='garden'){const rows=Math.min(4,1+Math.ceil(lv/2));for(let i=0;i<rows;i++){for(let j=0;j<5;j++){const u=(j+.5)/5-.5,v=(i+.5)/rows-.5;const x=cx+(u-v)*hw*1.2,y=cy+(u+v)*hh*1.2;ctx.fillStyle=['#D96C8A','#F2B632','#E57C2F','#B07CE8'][i%4];ctx.beginPath();ctx.arc(x,y-2,2.2,0,7);ctx.fill();ctx.fillStyle='#4E9A47';ctx.fillRect(x-.5,y-1,1,2);}}}
  for(let i=0;i<Math.min(n,7);i++){const[u,v]=spots[i];tree(ctx,cx+u*hw,cy+v*hh,.8+lv*.06,i%2?'#6DBA5E':'#58A84E');}
  if(lv>=3&&kind==='park'){ctx.fillStyle='#8A5A34';ctx.fillRect(cx+hw*.2,cy+hh*.2-4,9,2);ctx.fillRect(cx+hw*.2,cy+hh*.2-2,1.5,3);ctx.fillRect(cx+hw*.2+7,cy+hh*.2-2,1.5,3);}
  if(lv>=5)flag(ctx,cx,cy-hh*.6,FLAGS[S.flag],t);
  return cy-26-lv*2;
 }
 if(kind==='fountain'){
  const r=hw*.75;ctx.fillStyle='#BDB6A8';ctx.beginPath();ctx.ellipse(cx,cy,r,r/2,0,0,7);ctx.fill();ctx.fillStyle='#D9D4C7';ctx.beginPath();ctx.ellipse(cx,cy-4,r,r/2,0,0,7);ctx.fill();
  ctx.fillStyle='#6EC1E4';ctx.beginPath();ctx.ellipse(cx,cy-4,r*.82,r*.82/2,0,0,7);ctx.fill();
  const tiers=Math.min(3,1+Math.floor(lv/2));let yy=cy-4;
  for(let i=0;i<tiers;i++){ctx.fillStyle='#CFC8B8';ctx.fillRect(cx-2,yy-10,4,10);yy-=10;ctx.fillStyle='#D9D4C7';ctx.beginPath();ctx.ellipse(cx,yy,r*(.45-i*.12),r*(.45-i*.12)/2,0,0,7);ctx.fill();}
  ctx.strokeStyle='rgba(190,232,250,.9)';ctx.lineWidth=1.5;for(let i=0;i<6;i++){const a=i/6*Math.PI*2+t;ctx.beginPath();ctx.moveTo(cx,yy-2);ctx.quadraticCurveTo(cx+Math.cos(a)*r*.5,yy-12-lv,cx+Math.cos(a)*r*.7,cy-4+Math.sin(a)*r*.3);ctx.stroke();}
  if(lv>=4)for(const s of[-1,1])tree(ctx,cx+s*hw*.95,cy,.7,'#5FAE53');
  return yy-14;
 }
 const H0={house:16,block:20,shop:16,hall:24,factory:18,dome:16}[kind]||16;
 const HL={house:5,block:9,shop:5,hall:6,factory:5,dome:5}[kind]||5;
 const h=H0+lv*HL;
 const wall=gold?shade(d.col,.15):d.col;
 isoBox(ctx,cx,cy,hw,hh,h,wall);
 const rows=Math.max(1,Math.floor(h/13));
 const pb=Math.min(.2,4.5/h);
 quad(ctx,faceL,cx,cy,hw,hh,h,0,1,0,pb,'#CDBE9F');quad(ctx,faceR,cx,cy,hw,hh,h,0,1,0,pb,'#A8987A');
 ctx.strokeStyle='rgba(90,70,40,.25)';ctx.lineWidth=.6;for(const f of[faceL,faceR])for(let i=1;i<7;i++){const a=f(cx,cy,hw,hh,h,i/7,0),b=f(cx,cy,hw,hh,h,i/7,pb);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();}
 windows(ctx,cx,cy,hw,hh,h,kind==='block'?2+Math.floor(lv/3):2,rows,pb+.02,.92,shade(d.roof,.3),kind==='house'||kind==='shop');
 ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(cx,cy+hh-1);ctx.lineTo(cx,cy+hh-h+1);ctx.stroke();
 {const dv=Math.min(.62,13/h);
  quad(ctx,faceL,cx,cy,hw,hh,h,.38,.62,0,dv+Math.min(.05,1.5/h),'#FFF4E0');quad(ctx,faceL,cx,cy,hw,hh,h,.41,.59,0,dv,shade(d.roof,-.32));
  quad(ctx,faceL,cx,cy,hw,hh,h,.43,.57,dv*.55,dv*.9,'rgba(255,230,160,.55)');
  const kp=faceL(cx,cy,hw,hh,h,.55,dv*.4);ctx.fillStyle='#F2C94C';ctx.beginPath();ctx.arc(kp[0],kp[1],.9,0,7);ctx.fill();
  const s0=faceL(cx,cy,hw,hh,h,.35,0),s1=faceL(cx,cy,hw,hh,h,.65,0);poly(ctx,[s0[0],s0[1],s1[0],s1[1],s1[0]-3,s1[1]+2,s0[0]-3,s0[1]+2],'#C9BFAE');
  const lp=faceL(cx,cy,hw,hh,h,.69,dv*.95);ctx.fillStyle='#3A3A40';ctx.fillRect(lp[0]-.4,lp[1]-1.5,1.2,2.5);ctx.fillStyle='rgba(255,224,138,.35)';ctx.beginPath();ctx.arc(lp[0],lp[1]+2,4,0,7);ctx.fill();ctx.fillStyle='#FFE08A';ctx.beginPath();ctx.arc(lp[0],lp[1]+2,1.6,0,7);ctx.fill();}
 top=cy-h;
 if(kind==='house'){if(lv>=4)gable(ctx,cx,cy,hw,hh,h,12+lv,d.roof);else pyramid(ctx,cx,cy,hw,hh,h,12+lv*2,d.roof);top-=14+lv*2;
  {const chx=cx+hw*.4,chy=cy-h-hh*.1;isoBox(ctx,chx,chy,3,1.5,10+lv,'#A0705A');for(let i=0;i<3;i++){const k=(t*.35+i/3)%1;ctx.fillStyle=`rgba(240,240,240,${.6*(1-k)})`;ctx.beginPath();ctx.arc(chx+k*6,chy-12-lv-k*16,2+k*4,0,7);ctx.fill();}}
  if(lv>=2){ctx.fillStyle='#6DBA5E';ctx.beginPath();ctx.arc(cx-hw*.95,cy+2,4,0,7);ctx.fill();}}
 else if(kind==='shop'){
  // awning on both faces
  for(const f of[faceL,faceR]){const n=6;quad(ctx,f,cx,cy,hw,hh,h,0,1,.55,.62,'rgba(0,0,0,.12)');for(let i=0;i<n;i++){const c=i%2?'#FFF8EC':d.aw;quad(ctx,f,cx,cy,hw,hh,h,i/n,(i+1)/n,.62,.8,c);const p=f(cx,cy,hw,hh,h,(i+.5)/n,.62);ctx.fillStyle=c;ctx.beginPath();ctx.arc(p[0],p[1],hw/n*.62,0,Math.PI);ctx.fill();}}
  {const a=faceR(cx,cy,hw,hh,h,.1,.92),sx=a[0]+5,sy=a[1]+2;ctx.strokeStyle='#3A3A40';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(sx+3,a[1]-1);ctx.stroke();ctx.beginPath();ctx.moveTo(sx,a[1]);ctx.lineTo(sx,sy);ctx.stroke();ctx.fillStyle='#FFF8EC';ctx.strokeStyle='#6B4524';ctx.beginPath();ctx.arc(sx,sy+4.5,4.5,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=d.aw;ctx.beginPath();ctx.arc(sx,sy+4.5,2.4,0,7);ctx.fill();}
  pyramid(ctx,cx,cy,hw,hh,h,8+lv*2,d.roof);top-=10+lv*2;
  if(lv>=3){ctx.fillStyle='#fff';const p=faceR(cx,cy,hw,hh,h,.5,.92);ctx.fillRect(p[0]-8,p[1]-3,16,6);ctx.fillStyle=d.aw;ctx.fillRect(p[0]-6,p[1]-1.5,12,3);}
  if(lv>=4){ctx.fillStyle='#8A5A34';for(const s of[-1,1]){const x=cx+s*hw*1.05,y=cy+hh*.6;ctx.fillRect(x-3,y-5,6,1.5);ctx.fillRect(x-.6,y-4,1.2,4);}}
 }
 else if(kind==='block'){poly(ctx,[cx,cy-hh-h-2,cx+hw,cy-h-2,cx,cy+hh-h-2,cx-hw,cy-h-2],shade(d.roof,0));isoBox(ctx,cx,cy-h,hw*.98,hh*.98,2,d.roof);
  if(lv>=3)isoBox(ctx,cx-hw*.3,cy-h-2,5,2.5,6,'#B9BEC4');top-=6;}
 else if(kind==='hall'){pyramid(ctx,cx,cy,hw,hh,h,7,d.roof);const th=10+lv*4;isoBox(ctx,cx,cy-h-4,hw*.32,hh*.32,th,shade(d.col,-.03));
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx-hw*.16,cy-h-4-th*.55+hh*.1,3.2,0,7);ctx.fill();ctx.strokeStyle='#3A2C10';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(cx-hw*.16,cy-h-4-th*.55+hh*.1);ctx.lineTo(cx-hw*.16,cy-h-6.5-th*.55+hh*.1);ctx.stroke();
  pyramid(ctx,cx,cy-h-4,hw*.32,hh*.32,th,9,d.roof);top=cy-h-4-th-9;if(lv>=2)flag(ctx,cx,top+1,FLAGS[S.flag],t),top-=16;}
 else if(kind==='factory'){poly(ctx,[cx,cy-hh-h,cx+hw,cy-h,cx,cy+hh-h,cx-hw,cy-h],d.roof);const ch=14+lv*4,px=cx+hw*.35,py=cy-h;
  ctx.fillStyle='#8C6A4F';ctx.fillRect(px-3,py-ch,6,ch);ctx.fillStyle='#B5523B';ctx.fillRect(px-3.5,py-ch,7,3);
  for(let i=0;i<3;i++){const k=(t*.5+i/3)%1;ctx.fillStyle=`rgba(230,230,230,${.7*(1-k)})`;ctx.beginPath();ctx.arc(px+k*8,py-ch-4-k*18,3+k*5,0,7);ctx.fill();}
  if(lv>=3){ctx.fillStyle='#8C6A4F';ctx.fillRect(px-14-1.5,py-ch*.7,5,ch*.7);}top=py-ch-20;}
 else if(kind==='dome'){ctx.fillStyle=d.roof;ctx.beginPath();ctx.ellipse(cx,cy-h,hw*.85,hh*1.6+lv*1.2,0,Math.PI,0);ctx.fill();ctx.fillStyle='rgba(255,255,255,.3)';ctx.beginPath();ctx.ellipse(cx-hw*.3,cy-h-hh,hw*.2,hh*.5,-.4,0,7);ctx.fill();top-=hh*1.6+lv*1.2;
  if(lv>=3){ctx.fillStyle='#FFE07A';const p=faceL(cx,cy,hw,hh,h,.5,.85);ctx.fillRect(p[0]-9,p[1]-3,18,6);}}
 if(lv>=5&&kind!=='hall'){flag(ctx,cx+2,top+2,FLAGS[S.flag],t);top-=16;}
 if(gold){ctx.strokeStyle='#E8B930';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-hw,cy-h);ctx.lineTo(cx,cy+hh-h);ctx.lineTo(cx+hw,cy-h);ctx.stroke();}
 // upgrade-in-progress scaffolding (lvl>=1)
 if(!thumb&&stage>=1&&stage<=7&&lv<MAXL){
  const k=Math.min(6,stage);ctx.strokeStyle='rgba(138,90,52,.95)';ctx.lineWidth=1.6;
  const poles=[[cx-hw*1.05,cy],[cx,cy+hh*1.05],[cx+hw*1.05,cy]].slice(0,k>=4?3:k>=2?2:1);
  for(const[px,py]of poles){ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px,py-h*Math.min(1,k/5)-4);ctx.stroke();}
  if(k>=3){ctx.beginPath();ctx.moveTo(cx-hw*1.05,cy-h*.5);ctx.lineTo(cx,cy+hh*1.05-h*.5);ctx.stroke();}
  if(k>=5){ctx.beginPath();ctx.moveTo(cx,cy+hh*1.05-h*.9);ctx.lineTo(cx+hw*1.05,cy-h*.9);ctx.stroke();}
  if(k>=2){isoBox(ctx,cx+hw*.95,cy+hh*.6,4,2,4,'#C98B4E');}
 }
 return top;
}

// ===== VILLAGE VIEW =====
const V={zoom:1,camX:0,camY:0,w:0,h:0,dpr:1,walkers:[],tool:null,moveSel:null,hits:[],celebrate:null,ptrs:new Map(),drag:null,inited:false};
const vc=$('#vc'),vctx=vc.getContext('2d');
function iso(gx,gy){return{x:(gx-gy)*32,y:(gx+gy)*16};}
function vResize(){const r=vc.getBoundingClientRect();if(!r.width)return;V.dpr=Math.min(2,window.devicePixelRatio||1);V.w=r.width;V.h=r.height;vc.width=r.width*V.dpr;vc.height=r.height*V.dpr;if(!V.inited){V.zoom=Math.max(.8,Math.min(2.2,Math.min(V.w/500,V.h/380)));centerCam(5.5,5.5);V.inited=true;}}
function centerCam(gx,gy){const p=iso(gx,gy);V.camX=V.w/2-p.x*V.zoom;V.camY=V.h/2-p.y*V.zoom;}
const roadSet=()=>new Set(S.roads);
function occupied(x,y,except){if(WATER.has(x+','+y))return'water';for(const d of BUILD){if(d.id===except)continue;const st=S.b[d.id];if(st.x===x&&st.y===y)return'b';}if(S.decor.some(o=>o.x===x&&o.y===y))return'd';if(S.roads.includes(x+','+y))return'r';return null;}
function initWalkers(){
 const rs=[...roadSet()].filter(k=>{const[x,y]=k.split(',').map(Number);return zoneOpen(zoneAt(x,y));});
 const n=Math.min(26,2+Math.floor(pop()/3));V.walkers=[];
 if(!rs.length)return;
 const shirts=['#D9534F','#3B82C4','#3FA34D','#F2B632','#8E5CC4','#E57C2F','#2F9C95'];
 for(let i=0;i<n;i++){const[x,y]=rs[Math.floor(Math.random()*rs.length)].split(',').map(Number);V.walkers.push({x,y,tx:x,ty:y,px:x,py:y,col:shirts[i%shirts.length],sp:.6+Math.random()*.5,off:(Math.random()-.5)*.5,hop:0,wait:Math.random()*2});}
}
function stepWalkers(dt){
 const rs=roadSet();
 for(const w of V.walkers){
  if(w.wait>0){w.wait-=dt;continue;}
  const dx=w.tx-w.x,dy=w.ty-w.y,dist=Math.hypot(dx,dy);
  if(dist<.02){w.x=w.tx;w.y=w.ty;const opts=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[w.x+a,w.y+b]).filter(([x,y])=>rs.has(x+','+y)&&zoneOpen(zoneAt(x,y))&&!(x===w.px&&y===w.py));
   const o=opts.length?opts[Math.floor(Math.random()*opts.length)]:[w.px,w.py];w.px=w.x;w.py=w.y;w.tx=o[0];w.ty=o[1];if(Math.random()<.12)w.wait=1+Math.random()*3;}
  else{const s=Math.min(dist,w.sp*dt);w.x+=dx/dist*s;w.y+=dy/dist*s;}
  if(w.hop>0)w.hop-=dt;
 }
 if(V.celebrate){V.celebrate.t+=dt;if(V.celebrate.t<.1)for(const w of V.walkers)w.hop=1.5;if(V.celebrate.t>2.5)V.celebrate=null;}
}
function drawDecor(ctx,o,x,y,t){
 if(o.t==='tree')tree(ctx,x,y,1,'#5FAE53');
 else if(o.t==='pine'){ctx.fillStyle='#7A5233';ctx.fillRect(x-1.5,y-6,3,6);for(let i=0;i<3;i++){poly(ctx,[x-9+i*2,y-5-i*6,x+9-i*2,y-5-i*6,x,y-16-i*6],i%2?'#3E8B4E':'#4A9A58');}}
 else if(o.t==='lamp'){ctx.fillStyle='#4A4A52';ctx.fillRect(x-1,y-20,2,20);ctx.fillStyle='#FFE08A';ctx.beginPath();ctx.arc(x,y-21,3.5,0,7);ctx.fill();ctx.fillStyle='rgba(255,224,138,.25)';ctx.beginPath();ctx.arc(x,y-21,7+Math.sin(t*3)*.6,0,7);ctx.fill();}
 else if(o.t==='bench'){isoBox(ctx,x,y,9,4.5,3,'#A0703F');ctx.fillStyle='#8A5A34';ctx.fillRect(x-8,y-9,1.5,6);ctx.fillRect(x+6.5,y-9,1.5,6);poly(ctx,[x-9,y-9,x+9,y-9,x+9,y-6,x-9,y-6],'#B98045');}
 else if(o.t==='flowers'){for(let i=0;i<7;i++){const a=i*2.4;ctx.fillStyle=['#D96C8A','#F2B632','#B07CE8','#E57C2F'][i%4];ctx.beginPath();ctx.arc(x+Math.cos(a)*8,y+Math.sin(a)*4-2,2.5,0,7);ctx.fill();}}
}
const DECOR=[{t:'tree',n:'Дерево',c:30},{t:'pine',n:'Ель',c:30},{t:'lamp',n:'Фонарь',c:40},{t:'bench',n:'Скамейка',c:40},{t:'flowers',n:'Клумба',c:25}];
let vLast=performance.now(),vT=0;
function vFrame(now){
 requestAnimationFrame(vFrame);
 const dt=Math.min(.05,(now-vLast)/1000);vLast=now;vT+=dt;
 if(tab!=='village'||!V.w)return;
 stepWalkers(dt);
 const ctx=vctx;ctx.setTransform(V.dpr,0,0,V.dpr,0,0);
 const g=ctx.createLinearGradient(0,0,0,V.h);g.addColorStop(0,'#86C9EA');g.addColorStop(.55,'#CBEAF5');g.addColorStop(1,'#EEF7E2');ctx.fillStyle=g;ctx.fillRect(0,0,V.w,V.h);
 const sg=ctx.createRadialGradient(V.w*.86,V.h*.04,0,V.w*.86,V.h*.04,Math.max(V.w,V.h)*.55);sg.addColorStop(0,'rgba(255,246,205,.95)');sg.addColorStop(.1,'rgba(255,240,180,.55)');sg.addColorStop(1,'rgba(255,240,180,0)');ctx.fillStyle=sg;ctx.fillRect(0,0,V.w,V.h);
 for(let i=0;i<5;i++){const sp=5+i*3;const x=((vT*sp+i*340)%(V.w+320))-160;cloud(ctx,x,24+i*V.h*.15,.8+(i%3)*.35,'rgba(255,255,255,.85)');}
 ctx.setTransform(V.dpr*V.zoom,0,0,V.dpr*V.zoom,V.dpr*V.camX,V.dpr*V.camY);
 // slab
 const A=iso(-1.5,-1.5),B=iso(12.5,-1.5),C=iso(12.5,12.5),D=iso(-1.5,12.5),dep=54;
 ctx.fillStyle='rgba(40,80,110,.16)';ctx.beginPath();ctx.ellipse(C.x,C.y+120,(B.x-D.x)*.42,(B.x-D.x)*.07,0,0,7);ctx.fill();
 for(let i=0;i<=26;i++){const t=i/26;for(const[P,Q]of[[D,C],[C,B]]){const px=P.x+(Q.x-P.x)*t,py=P.y+(Q.y-P.y)*t;const L=14+((i*37+(P===D?11:0))%9)*3;poly(ctx,[px-10,py+dep-2,px+10,py+dep-2,px+2,py+dep+L],P===D?'#8E6640':'#76532F');}}
 poly(ctx,[D.x,D.y,C.x,C.y,C.x,C.y+dep,D.x,D.y+dep],'#C08F5F');poly(ctx,[C.x,C.y,B.x,B.y,B.x,B.y+dep,C.x,C.y+dep],'#9A6E43');
 ctx.lineWidth=2;for(const k of[22,38]){ctx.strokeStyle='rgba(95,60,28,.3)';ctx.beginPath();ctx.moveTo(D.x,D.y+k);ctx.lineTo(C.x,C.y+k);ctx.lineTo(B.x,B.y+k);ctx.stroke();}
 for(let i=0;i<18;i++){const t=(i*.137)%1;const[P,Q]=i%2?[D,C]:[C,B];const px=P.x+(Q.x-P.x)*t,py=P.y+(Q.y-P.y)*t+14+(i*7)%26;ctx.fillStyle=i%2?'#A8794C':'#83603A';ctx.beginPath();ctx.ellipse(px,py,5,3,0,0,7);ctx.fill();}
 poly(ctx,[D.x,D.y,C.x,C.y,C.x,C.y+9,D.x,D.y+9],'#6FA84C');poly(ctx,[C.x,C.y,B.x,B.y,B.x,B.y+9,C.x,C.y+9],'#5C9140');
 poly(ctx,[A.x,A.y,B.x,B.y,C.x,C.y,D.x,D.y],'#8CC466');
 const rs=roadSet();
 for(let y=0;y<12;y++)for(let x=0;x<12;x++){
  const p=iso(x,y),z=zoneAt(x,y),open=zoneOpen(z),k=x+','+y;
  let col=ZK[z].grass;if((x+y)%2)col=shade(col,-.04);
  if(WATER.has(k))col=(x+y)%2?'#6EC1E4':'#79C8E8';
  else if(rs.has(k))col='#D3CBBB';
  if(!open)col=WATER.has(k)?'#9CB8C2':((x+y)%2?'#B5BDA8':'#BCC3AF');
  poly(ctx,[p.x-32,p.y,p.x,p.y-16,p.x+32,p.y,p.x,p.y+16],col);
  if(open&&!rs.has(k)&&!WATER.has(k)){const hsh=(x*73+y*151)%13;ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x-31,p.y);ctx.lineTo(p.x,p.y-15.5);ctx.stroke();
   if(hsh<3){ctx.strokeStyle='#5E9E45';ctx.beginPath();for(let q=0;q<3;q++){const tx=p.x-8+hsh*6+q*3,ty=p.y+3+q;ctx.moveTo(tx,ty);ctx.lineTo(tx-1.5,ty-4);ctx.moveTo(tx,ty);ctx.lineTo(tx+1.5,ty-4);}ctx.stroke();}
   else if(hsh===5){for(let q=0;q<3;q++){ctx.fillStyle=['#fff','#FFD25A','#F28AA8'][q];ctx.beginPath();ctx.arc(p.x-6+q*6,p.y+(q%2)*3-1,1.7,0,7);ctx.fill();}}}
  if(rs.has(k)&&open){ctx.strokeStyle='#B9B09E';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x-32,p.y);ctx.lineTo(p.x,p.y-16);ctx.lineTo(p.x+32,p.y);ctx.lineTo(p.x,p.y+16);ctx.closePath();ctx.stroke();
   const nb=(a,b)=>rs.has((x+a)+','+(y+b));ctx.strokeStyle='rgba(255,255,255,.7)';ctx.setLineDash([3,4]);ctx.beginPath();
   if(nb(1,0)||nb(-1,0)){ctx.moveTo(p.x-16,p.y-8);ctx.lineTo(p.x+16,p.y+8);}if(nb(0,1)||nb(0,-1)){ctx.moveTo(p.x+16,p.y-8);ctx.lineTo(p.x-16,p.y+8);}ctx.stroke();ctx.setLineDash([]);}
  if(WATER.has(k)&&open){ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1;ctx.beginPath();const o=Math.sin(vT*2+x+y)*3;ctx.moveTo(p.x-8+o,p.y);ctx.lineTo(p.x+2+o,p.y);ctx.stroke();}
  if(V.tool&&open&&!occupied(x,y)&&V.tool!=='remove'){ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x-32,p.y);ctx.lineTo(p.x,p.y-16);ctx.lineTo(p.x+32,p.y);ctx.lineTo(p.x,p.y+16);ctx.closePath();ctx.stroke();}
 }
 // objects
 const objs=[];
 for(const d of BUILD){if(!zoneOpen(d.z))continue;const st=S.b[d.id];objs.push({dep:st.x+st.y,draw:()=>{const p=iso(st.x,st.y);if(st.lvl&&d.k!=='park'&&d.k!=='garden'){ctx.fillStyle='rgba(30,60,20,.22)';ctx.beginPath();ctx.ellipse(p.x+13,p.y+3,30,13,0,0,7);ctx.fill();}const top=drawBuilding(ctx,d,st,p.x,p.y,vT);V.hits.push({id:d.id,x0:p.x-30,x1:p.x+30,y0:top,y1:p.y+16,dep:st.x+st.y});
  // badges
  const pd=pending(d.id);
  if(S.active===d.id){const bob=Math.sin(vT*3)*2;ctx.save();ctx.translate(p.x,top-12+bob);ctx.fillStyle='#fff';ctx.strokeStyle='#C98A00';ctx.lineWidth=1.5;roundRect(ctx,-22,-9,44,18,9);ctx.fill();ctx.stroke();starShape(ctx,-13,0,6);ctx.fillStyle='#3B2A05';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(st.stars+'/'+need(d.id,st),-5,1);ctx.restore();}
  else if(canUpgrade(d.id)){const bob=Math.sin(vT*4)*2.5;ctx.fillStyle='#6CC06A';ctx.beginPath();ctx.arc(p.x,top-10+bob,8,0,7);ctx.fill();ctx.fillStyle='#fff';poly(ctx,[p.x-4,top-9+bob,p.x,top-14+bob,p.x+4,top-9+bob],'#fff');ctx.fillRect(p.x-1.5,top-10+bob,3,5);}
  else if(pd.c>=5||pd.m>=1){const bob=Math.sin(vT*3+d.x)*1.5;ctx.fillStyle=pd.m>=1&&!pd.c?'#C98B4E':'#F6C945';ctx.strokeStyle='#C48A12';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(p.x,top-8+bob,6,0,7);ctx.fill();ctx.stroke();}
  if(V.moveSel===d.id){ctx.strokeStyle='#F2B632';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(p.x-32,p.y);ctx.lineTo(p.x,p.y-16);ctx.lineTo(p.x+32,p.y);ctx.lineTo(p.x,p.y+16);ctx.closePath();ctx.stroke();}
 }});}
 for(const t of RIM){objs.push({dep:t.x+t.y,draw:()=>{const p=iso(t.x+t.ox,t.y+t.oy);if(t.k)drawDecor(ctx,{t:'pine'},p.x,p.y,vT);else if(t.b){for(let q=0;q<3;q++){ctx.fillStyle=q%2?'#6DBA5E':'#58A84E';ctx.beginPath();ctx.arc(p.x-6+q*6,p.y-4-(q%2)*2,6,0,7);ctx.fill();}}else tree(ctx,p.x,p.y,t.s,t.c);}});}
 for(const o of S.decor){if(!zoneOpen(zoneAt(o.x,o.y)))continue;objs.push({dep:o.x+o.y,draw:()=>{const p=iso(o.x,o.y);drawDecor(ctx,o,p.x,p.y,vT);}});}
 for(const w of V.walkers){objs.push({dep:w.x+w.y+.01,draw:()=>{const p=iso(w.x+w.off*.3,w.y-w.off*.3);const hop=w.hop>0?Math.abs(Math.sin(w.hop*8))*5:0;const sw=Math.sin(vT*10*w.sp)*1;ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(p.x,p.y,3.5,1.6,0,0,7);ctx.fill();ctx.fillStyle='#4A3A2A';ctx.fillRect(p.x-2,p.y-4-hop,1.5,4+sw);ctx.fillRect(p.x+.5,p.y-4-hop,1.5,4-sw);ctx.fillStyle=w.col;roundRect(ctx,p.x-2.8,p.y-10-hop,5.6,7,2);ctx.fill();ctx.fillStyle='#F2C49B';ctx.beginPath();ctx.arc(p.x,p.y-12.5-hop,2.6,0,7);ctx.fill();}});}
 objs.sort((a,b)=>a.dep-b.dep);V.hits=[];
 for(const o of objs)o.draw();
 // locked zone labels
 for(const z of ZONES){if(zoneOpen(z.k))continue;let sx=0,sy=0,n=0;for(let y=0;y<12;y++)for(let x=0;x<12;x++)if(zoneAt(x,y)===z.k){sx+=x;sy+=y;n++;}const p=iso(sx/n,sy/n);
  cloud(ctx,p.x-62,p.y-8,1.1,'rgba(255,255,255,.55)');cloud(ctx,p.x-4,p.y+14,.9,'rgba(255,255,255,.5)');
  ctx.fillStyle='rgba(255,255,255,.92)';ctx.strokeStyle='#B9A98A';ctx.lineWidth=1.5;ctx.font='800 9px Nunito,sans-serif';const w=Math.max(70,ctx.measureText(z.n).width+16);roundRect(ctx,p.x-w/2,p.y-22,w,34,9);ctx.fill();ctx.stroke();
  ctx.fillStyle='#62705A';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(z.n,p.x,p.y-13);ctx.fillStyle='#8C7B5C';ctx.font='700 8px Nunito,sans-serif';ctx.fillText('с '+z.lv+' уровня · нажмите',p.x,p.y-1);}
 if(V.celebrate){const p=iso(V.celebrate.x,V.celebrate.y);const k=V.celebrate.t;for(let i=0;i<14;i++){const a=i/14*Math.PI*2;const r=k*40;ctx.fillStyle=['#F2B632','#D9534F','#6CC06A','#6BB7E8'][i%4];ctx.globalAlpha=Math.max(0,1-k/2.5);ctx.fillRect(p.x+Math.cos(a)*r,p.y-30+Math.sin(a)*r*.6+k*k*12,4,4);}ctx.globalAlpha=1;}
 ctx.setTransform(V.dpr,0,0,V.dpr,0,0);const vg=ctx.createRadialGradient(V.w/2,V.h/2,Math.min(V.w,V.h)*.35,V.w/2,V.h/2,Math.max(V.w,V.h)*.78);vg.addColorStop(0,'rgba(255,240,200,0)');vg.addColorStop(1,'rgba(110,85,30,.16)');ctx.fillStyle=vg;ctx.fillRect(0,0,V.w,V.h);
}
requestAnimationFrame(vFrame);
const RIM=[];(()=>{const R=mulberry(77);for(let i=-1;i<=12;i++)for(const[x,y]of[[i,-1],[i,12],[-1,i],[12,i]]){if(R()<.8)RIM.push({x,y,ox:(R()-.5)*.5,oy:(R()-.5)*.5,k:R()<.35,b:R()<.25,s:.9+R()*.5,c:R()<.5?'#5FAE53':'#6DBA5E'});}})();
function cloud(ctx,x,y,s,col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,18*s,0,7);ctx.arc(x+20*s,y-9*s,23*s,0,7);ctx.arc(x+45*s,y-2*s,18*s,0,7);ctx.arc(x+24*s,y+6*s,18*s,0,7);ctx.fill();}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function starShape(ctx,x,y,r){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}ctx.closePath();ctx.fillStyle='#FFC93C';ctx.fill();ctx.strokeStyle='#C98A00';ctx.lineWidth=1;ctx.stroke();}
function screenToWorld(sx,sy){return{x:(sx-V.camX)/V.zoom,y:(sy-V.camY)/V.zoom};}
function worldToTile(wx,wy){const gx=(wx/32+wy/16)/2,gy=(wy/16-wx/32)/2;return{x:Math.round(gx),y:Math.round(gy)};}
vc.addEventListener('pointerdown',e=>{vc.setPointerCapture(e.pointerId);V.ptrs.set(e.pointerId,{x:e.offsetX,y:e.offsetY});if(V.ptrs.size===1)V.drag={x:e.offsetX,y:e.offsetY,cx:V.camX,cy:V.camY,moved:false};else{V.drag=null;const[a,b]=[...V.ptrs.values()];V.pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:V.zoom};}});
vc.addEventListener('pointermove',e=>{if(!V.ptrs.has(e.pointerId))return;V.ptrs.set(e.pointerId,{x:e.offsetX,y:e.offsetY});
 if(V.ptrs.size===2&&V.pinch){const[a,b]=[...V.ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);zoomAt((a.x+b.x)/2,(a.y+b.y)/2,V.pinch.z*d/V.pinch.d);return;}
 if(V.drag){const dx=e.offsetX-V.drag.x,dy=e.offsetY-V.drag.y;if(Math.hypot(dx,dy)>8)V.drag.moved=true;if(V.drag.moved){V.camX=V.drag.cx+dx;V.camY=V.drag.cy+dy;}}});
function endPtr(e){if(!V.ptrs.has(e.pointerId))return;V.ptrs.delete(e.pointerId);if(V.ptrs.size<2)V.pinch=null;if(V.drag&&!V.drag.moved&&V.ptrs.size===0)vTap(e.offsetX,e.offsetY);if(V.ptrs.size===0)V.drag=null;}
vc.addEventListener('pointerup',endPtr);vc.addEventListener('pointercancel',e=>{V.ptrs.delete(e.pointerId);V.drag=null;V.pinch=null;});
vc.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.offsetX,e.offsetY,V.zoom*(e.deltaY<0?1.1:.9));},{passive:false});
function zoomAt(sx,sy,z){z=Math.max(.6,Math.min(3.2,z));const w=screenToWorld(sx,sy);V.zoom=z;V.camX=sx-w.x*z;V.camY=sy-w.y*z;}
$('#zIn').onclick=()=>zoomAt(V.w/2,V.h/2,V.zoom*1.25);$('#zOut').onclick=()=>zoomAt(V.w/2,V.h/2,V.zoom/1.25);
function vTap(sx,sy){
 const w=screenToWorld(sx,sy);const t=worldToTile(w.x,w.y);
 const hit=V.hits.filter(h=>w.x>=h.x0&&w.x<=h.x1&&w.y>=h.y0&&w.y<=h.y1).sort((a,b)=>b.dep-a.dep)[0];
 if(V.tool){edTap(t,hit);return;}
 if(hit){const p=collect(hit.id);if(p){S.st.collect++;save();refresh();toast('Собрано: '+(p.c?p.c+' монет ':'')+(p.m?p.m+' материалов':''));return;}openBuilding(hit.id);return;}
 if(t.x<0||t.y<0||t.x>11||t.y>11)return;
 const z=zoneAt(t.x,t.y);if(!zoneOpen(z))openZoneModal(z);
}
function openZoneModal(k){
 const z=ZK[k];const reqs=zoneReq(z);const ok=reqs.every(r=>r.ok);
 const bl=BUILD.filter(d=>d.z===k).map(d=>d.n).join(', ');
 openModal(`<h2>${z.n}</h2><p class="muted" style="margin:0">Здания района: ${bl}.</p><div class="lockbox">${reqs.map(r=>`<div class="req ${r.ok?'ok':''}">${r.ok?'✓':IC.lock} ${r.t}</div>`).join('')}</div><div class="acts"><button class="btn ghost" onclick="closeModal()">Закрыть</button><button class="btn green" ${ok?'':'disabled'} onclick="openZone('${k}')">Открыть район</button></div>`);
}
$('#bCollect').onclick=()=>{let c=0,m=0;for(const d of BUILD){const p=collect(d.id);if(p){c+=p.c;m+=p.m;}}if(c||m){S.st.collect++;save();refresh();toast('Собрано: '+c+' монет'+(m?', '+m+' материалов':''));}else toast('Доход ещё копится. Загляните чуть позже.');};
$('#bEdit').onclick=()=>{V.tool=V.tool?null:'move';V.moveSel=null;renderVillageUi();};
$('#projchip').onclick=()=>{if(S.active)openBuilding(S.active);else show('build');};
function renderVillageUi(){
 const ed=$('#edbar');ed.hidden=!V.tool;$('#bEdit').textContent=V.tool?'Готово':'Редактор';
 $('#bCollect').hidden=!!V.tool;
 if(V.tool){ed.innerHTML=[{t:'move',n:'Переместить',c:''},{t:'road',n:'Дорога',c:10},...DECOR,{t:'remove',n:'Убрать',c:''}].map(o=>`<button class="${V.tool===o.t?'on':''}" data-tool="${o.t}">${o.n}<small>${o.c?o.c+' мон.':'&nbsp;'}</small></button>`).join('');ed.querySelectorAll('button').forEach(b=>b.onclick=()=>{V.tool=b.dataset.tool;V.moveSel=null;renderVillageUi();});}
 const pc=$('#projchip');
 if(S.active){const st=S.b[S.active],nd=need(S.active,st);pc.innerHTML=`<span class="muted" style="font-size:12px;font-weight:800">СТРОИТЕЛЬНЫЙ ПРОЕКТ</span><b style="font-family:var(--display);font-size:17px">${BK[S.active].n}</b><div class="bar"><i style="width:${nd?st.stars/nd*100:100}%"></i></div><span style="font-weight:800;font-size:13px">${IC.star} ${st.stars} / ${nd} · ${STAGEN[stageOf(S.active,st)]||''}</span>`;}
 else pc.innerHTML=`<span class="muted" style="font-size:12px;font-weight:800">СТРОИТЕЛЬНЫЙ ПРОЕКТ</span><b style="font-family:var(--display);font-size:16px">Не выбран</b><span style="font-size:13px;font-weight:700">Нажмите, чтобы выбрать${S.reserve?' · в запасе '+S.reserve+' зв.':''}</span>`;
 pc.hidden=!!V.tool;
 const co=$('#coach');let msg=null;
 if(S.tut===1)msg=[0,'Постройте первый дом','Нажмите на участок с табличкой «СТРОЙ» справа от мэрии.'];
 else if(S.tut===2)msg=[1,'Выберите строительный проект','Нажмите на участок кафе слева внизу и выберите «Сделать проектом». Каждая новая победа даст ему звезду.'];
 else if(S.tut===3)msg=[3,'Пора играть!','Откройте вкладку «Уровни» и пройдите первый уровень.'];
 co.hidden=!msg||!!V.tool;if(msg)co.innerHTML=personFace(msg[0],68)+`<div><b>${msg[1]}</b><div style="font-size:14px">${msg[2]}</div></div>`;
}
function edTap(t,hit){
 if(V.tool==='move'){
  if(!V.moveSel){if(hit){V.moveSel=hit.id;toast('Теперь нажмите на свободную клетку');}return;}
  if(hit&&hit.id===V.moveSel){V.moveSel=null;return;}
  if(t.x<0||t.y<0||t.x>11||t.y>11)return;
  if(!zoneOpen(zoneAt(t.x,t.y))){toast('Этот район ещё закрыт');return;}
  if(occupied(t.x,t.y,V.moveSel)){toast('Клетка занята');return;}
  const st=S.b[V.moveSel];st.x=t.x;st.y=t.y;V.moveSel=null;save();return;
 }
 if(t.x<0||t.y<0||t.x>11||t.y>11)return;
 if(!zoneOpen(zoneAt(t.x,t.y))){toast('Этот район ещё закрыт');return;}
 const k=t.x+','+t.y;
 if(V.tool==='remove'){const i=S.decor.findIndex(o=>o.x===t.x&&o.y===t.y);if(i>=0){S.decor.splice(i,1);save();return;}const j=S.roads.indexOf(k);if(j>=0){S.roads.splice(j,1);save();initWalkers();return;}toast('Здесь нечего убирать');return;}
 if(occupied(t.x,t.y)){toast('Клетка занята');return;}
 const cost=V.tool==='road'?10:DECOR.find(d=>d.t===V.tool).c;
 if(S.coins<cost){toast('Не хватает монет');return;}
 S.coins-=cost;if(V.tool==='road'){S.roads.push(k);initWalkers();}else S.decor.push({x:t.x,y:t.y,t:V.tool});save();refresh();
}

// ===== BUILDING PANEL =====
const thumbCache=new Map();
function thumb(id,lv,size){
 const key=id+'|'+lv+'|'+size+'|'+S.flag;if(thumbCache.has(key))return thumbCache.get(key);
 const c=document.createElement('canvas');const dpr=2;c.width=size*dpr;c.height=size*dpr;const ctx=c.getContext('2d');ctx.scale(dpr*size/78,dpr*size/78);
 const st={lvl:lv,stars:0};drawBuilding(ctx,BK[id],st,39,60,0,true);const url=c.toDataURL();thumbCache.set(key,url);return url;
}
function openBuilding(id){
 const d=BK[id],st=S.b[id],nd=need(id,st),stage=stageOf(id,st);
 const max=st.lvl>=MAXL,act=S.active===id,cost=upgradeCost(id);
 const inc=[];if(d.inc.c)inc.push(IC.coin+' '+Math.round(d.inc.c*Math.max(1,st.lvl)*incMult())+' в час');if(d.inc.m)inc.push(IC.mat+' '+d.inc.m*Math.max(1,st.lvl)+' в час');if(d.inc.pop)inc.push(IC.people+' +'+d.inc.pop*Math.max(1,st.lvl)+' жителей');if(d.inc.joy)inc.push('Уют +'+d.inc.joy*Math.max(1,st.lvl));
 const ready=canUpgrade(id);
 const enough=S.coins>=cost.c&&S.mat>=(cost.m||0);
 const p=st.lvl?pending(id):{c:0,m:0};
 openModal(`
  <div class="row" style="flex-wrap:nowrap"><img src="${thumb(id,Math.max(1,st.lvl),96)}" width="96" height="96" alt=""><div style="min-width:0"><h2>${d.n}</h2><div class="muted" style="font-weight:700">${st.lvl?'Уровень '+st.lvl+' · '+LVLN[st.lvl]:'Ещё не построено'} · ${ZK[d.z].n}</div><div style="margin-top:4px">${d.d}</div></div></div>
  <div class="pips">${Array.from({length:MAXL},(_,i)=>`<i class="${i<st.lvl?'on':''}"></i>`).join('')}</div>
  <div class="row" style="gap:14px;font-weight:700;font-size:14px">${inc.join('<span class="muted">·</span>')}</div>
  ${max?'<div class="card"><b>Максимальный уровень.</b> Здание полностью улучшено.</div>':`
  <div class="card" style="display:flex;flex-direction:column;gap:8px">
   <div class="row" style="justify-content:space-between"><b>${st.lvl?'Улучшение до уровня '+(st.lvl+1):'Строительство'}</b><span style="font-weight:800">${IC.star} ${st.stars} / ${nd}</span></div>
   <div class="bar"><i style="width:${nd?Math.min(100,st.stars/nd*100):100}%"></i></div>
   <div class="muted" style="font-size:14px;font-weight:700">Этап: ${STAGEN[stage]}. ${nd?'Звёзды дают только первые победы на новых уровнях, пока здание выбрано проектом.':'Для первого дома звёзды не нужны.'}</div>
   <div class="row" style="font-weight:800">Стоимость: ${IC.coin}${cost.c} ${cost.m?IC.mat+cost.m:''}</div>
  </div>`}
  <div class="acts">
   ${p.c||p.m?`<button class="btn ghost" onclick="collectOne('${id}')">Собрать ${p.c?p.c+' мон.':''} ${p.m?p.m+' мат.':''}</button>`:''}
   ${max?'':act?'<span class="tag act" style="align-self:center">Текущий проект</span>':`<button class="btn blue" onclick="setProject('${id}');openBuilding('${id}')">Сделать проектом</button>`}
   ${max?'':`<button class="btn green" ${ready&&enough?'':'disabled'} onclick="closeModal();doUpgrade('${id}')">${st.lvl?'Улучшить':'Построить'}</button>`}
  </div>`);
}
function collectOne(id){const p=collect(id);if(p){S.st.collect++;save();refresh();toast('Собрано!');}openBuilding(id);}

// ===== LEVEL MAP =====
let viewChap=null;
function renderLevels(){
 const cur=Math.min(1000,S.maxLevel+1);const curCh=Math.floor((cur-1)/100);
 if(viewChap===null)viewChap=curCh;
 const ch=CHAPTERS[viewChap];
 let h=`<div class="chaps">${CHAPTERS.map((c,i)=>`<button class="${i===viewChap?'on':''} ${i>curCh?'lock':''}" data-ch="${i}">${i+1}. ${c.n}</button>`).join('')}</div>`;
 const done=Math.max(0,Math.min(100,S.maxLevel-viewChap*100));
 h+=`<div class="chead" style="background:linear-gradient(135deg,${shade(ch.bg,.15)},${shade(ch.bg,-.22)})"><svg class="hills" viewBox="0 0 400 60" preserveAspectRatio="none"><path d="M0 60V35Q50 8 100 30T200 26T300 20T400 30V60z" fill="#fff"/><path d="M0 60V48Q60 30 130 45T260 40T400 46V60z" fill="#fff" opacity=".6"/></svg><div><div style="font-weight:800;opacity:.85">ГЛАВА ${viewChap+1} · УРОВНИ ${viewChap*100+1}–${viewChap*100+100}</div><h2>${ch.n}</h2><div style="font-weight:700">Новое: ${ch.newm}</div></div><div style="min-width:180px"><div style="font-weight:800;margin-bottom:6px">Пройдено ${done} из 100</div><div class="bar g" style="background:rgba(255,255,255,.35)"><i style="width:${done}%"></i></div></div></div>`;
 const STEP=94,TOP=70,N=100,MH=TOP*2+STEP*(N-1);
 const pts=[];for(let i=0;i<N;i++)pts.push({x:50+Math.sin(i*.55+viewChap)*30,y:TOP+i*STEP});
 let dp=`M ${pts[0].x} ${pts[0].y}`;for(let i=1;i<N;i++){const a=pts[i-1],b=pts[i],my=(a.y+b.y)/2;dp+=` C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`;}
 const RR=mulberry(viewChap*31+5);let deco='';
 for(let i=0;i<N*1.6;i++){const k=i%N;if(RR()<.8){const side=pts[k].x>50?-1:1;const x=Math.max(6,Math.min(94,pts[k].x+side*(20+RR()*36)));const y=pts[k].y+(RR()-.5)*80;deco+=`<div class="deco" style="left:${x}%;top:${y}px">${DECO_SVG[Math.floor(RR()*DECO_SVG.length)](viewChap)}</div>`;}}
 h+=`<div class="lmap" style="height:${MH}px;background:linear-gradient(180deg,${shade(ch.bg,.6)},${shade(ch.bg,.42)})"><svg class="lpath" viewBox="0 0 100 ${MH}" preserveAspectRatio="none" width="100%" height="${MH}"><path d="${dp}" stroke="${shade(ch.bg,-.3)}" stroke-width="34" fill="none" vector-effect="non-scaling-stroke" stroke-linecap="round" opacity=".25"/><path d="${dp}" stroke="#FFF3D2" stroke-width="26" fill="none" vector-effect="non-scaling-stroke" stroke-linecap="round"/><path d="${dp}" stroke="${shade(ch.bg,.1)}" stroke-width="4" stroke-dasharray="1 14" fill="none" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>${deco}`;
 for(let i=1;i<=N;i++){const n=viewChap*100+i;const L=i%10===0;const cls=n<=S.maxLevel?'done':n===cur?'cur':'lock';const pt=pts[i-1];
  let em='';if(i===100)em='<em>финал</em>';else if(L)em='<em>испытание</em>';else{for(const k in INTRO)if(INTRO[k]===n)em='<em>новое</em>';}
  h+=`<button class="lv ${cls} ${L&&i!==100?'ch':''} ${i===100?'fin':''}" style="left:calc(${pt.x}% - 34px);top:${pt.y-34}px" data-n="${n}" aria-label="Уровень ${n}">${n}${i%25===0&&n>S.maxLevel?'<span class="gift">'+IC.gift+'</span>':''}${em}</button>`;
  if(n===cur)h+=`<div class="pin" style="left:calc(${pt.x}% + ${pt.x>50?-96:44}px);top:${pt.y-46}px">${crestSvg(48,S.crest,S.flag,S.name||'М')}</div>`;}
 h+='</div>';
 $('#levelsBody').innerHTML=h;
 $('#levelsBody').querySelectorAll('.chaps button').forEach(b=>b.onclick=()=>{viewChap=+b.dataset.ch;renderLevels();});
 $('#levelsBody').querySelectorAll('.lv').forEach(b=>b.onclick=()=>{const n=+b.dataset.n;if(n>cur){toast('Сначала пройдите уровень '+cur);return;}levelPreview(n);});
 const c=$('#levelsBody .lv.cur');if(c&&!renderLevels.sc){renderLevels.sc=1;setTimeout(()=>c.scrollIntoView({block:'center'}),30);}
}
const DECO_SVG=[
 ()=>`<svg width="46" height="56" viewBox="0 0 46 56"><ellipse cx="23" cy="52" rx="15" ry="4" fill="rgba(0,0,0,.15)"/><rect x="20" y="33" width="6" height="19" rx="2" fill="#7A5233"/><circle cx="23" cy="22" r="18" fill="#4E9A47"/><circle cx="17" cy="17" r="11" fill="#6DBA5E"/><circle cx="14" cy="12" r="3.5" fill="#fff" opacity=".35"/></svg>`,
 c=>`<svg width="38" height="60" viewBox="0 0 38 60"><ellipse cx="19" cy="56" rx="12" ry="3.5" fill="rgba(0,0,0,.15)"/><rect x="16" y="45" width="6" height="11" fill="#6B4524"/><path d="M19 2 33 24H26l9 13H25l8 9H5l8-9H3l9-13H5z" fill="${c===7?'#4F8A72':'#3E8B4E'}"/>${c===7?'<path d="M19 2l7 11H12z" fill="#fff"/><path d="M12 24l7-5 7 5z" fill="#fff" opacity=".8"/>':''}</svg>`,
 ()=>`<svg width="48" height="32" viewBox="0 0 48 32"><ellipse cx="24" cy="28" rx="21" ry="4" fill="rgba(0,0,0,.12)"/><circle cx="15" cy="19" r="11" fill="#5FAE53"/><circle cx="32" cy="18" r="12" fill="#6DBA5E"/><circle cx="12" cy="14" r="2.6" fill="#F26B8A"/><circle cx="29" cy="11" r="2.6" fill="#FFD25A"/><circle cx="37" cy="19" r="2.6" fill="#F26B8A"/><circle cx="21" cy="21" r="2.6" fill="#fff"/></svg>`,
 ()=>`<svg width="50" height="48" viewBox="0 0 50 48"><ellipse cx="25" cy="44" rx="21" ry="4" fill="rgba(0,0,0,.14)"/><rect x="9" y="21" width="32" height="23" fill="#F3D9B1"/><path d="M9 44h32v-3H9z" fill="#D9BC8F"/><path d="M4 23 25 6l21 17z" fill="#C2573E"/><rect x="21" y="30" width="8" height="14" fill="#8A5A34"/><rect x="12" y="26" width="6" height="6" fill="#BFE3F2"/><rect x="32" y="26" width="6" height="6" fill="#BFE3F2"/></svg>`,
 ()=>`<svg width="36" height="24" viewBox="0 0 36 24"><ellipse cx="18" cy="21" rx="16" ry="3" fill="rgba(0,0,0,.12)"/><path d="M3 20 8 9l10-5 10 5 5 11z" fill="#A9AFB6"/><path d="M8 9l10-5 3 7-9 2z" fill="#CDD2D7"/></svg>`
];
function goalIcon(g,size){
 const key=g.k+'|'+(g.c??'')+'|'+size;if(goalIcon.c[key])return goalIcon.c[key];
 const c=document.createElement('canvas');c.width=c.height=size*2;const ctx=c.getContext('2d');ctx.scale(2,2);const s=size;
 if(g.k==='col')drawGem(ctx,g.c,s/2,s/2,s*.4);
 else if(g.k==='ice'){drawIce(ctx,s*.08,s*.08,s*.84,1);}
 else if(g.k==='box')drawBox(ctx,s*.08,s*.08,s*.84,1);
 else if(g.k==='chain'){drawGem(ctx,1,s/2,s/2,s*.36);drawChain(ctx,s*.05,s*.05,s*.9,1);}
 else if(g.k==='ing')drawAcorn(ctx,s/2,s/2,s*.4);
 return goalIcon.c[key]=c.toDataURL();
}
goalIcon.c={};
const GOALN={col:'Соберите',ice:'Разбейте лёд',box:'Разбейте ящики',chain:'Снимите цепи',ing:'Опустите жёлуди'};
function goalsHtml(goals){return goals.map(g=>`<span><img src="${goalIcon(g,32)}" width="32" height="32" alt="">${g.n}</span>`).join('');}
function levelPreview(n){
 regen();const L=genLevel(n);const replay=n<=S.maxLevel;
 const act=S.active&&canBeProject(S.active)?S.active:null;
 const st=act?S.b[act]:null;
 let proj;
 if(replay)proj=`<div class="card muted" style="font-weight:700">Повторное прохождение: монеты начисляются, строительная звезда — нет.</div>`;
 else if(act){const nd=need(act,st);proj=`<div class="card" style="display:flex;gap:12px;align-items:center"><img src="${thumb(act,Math.max(1,st.lvl),56)}" width="56" height="56" alt=""><div style="flex:1;min-width:0"><div class="muted" style="font-size:12px;font-weight:800">ЗВЕЗДА ЗА ПОБЕДУ ПОЛУЧИТ</div><b>${BK[act].n}</b> <span style="font-weight:800">${IC.star} ${st.stars}/${nd}</span>${st.stars>=nd?'<div style="font-size:13px;font-weight:700;color:#B84A42">Проект заполнен — звезда уйдёт в запас</div>':''}</div><button class="btn ghost sm" onclick="pickProject(${n})">Сменить</button></div>`;}
 else proj=`<div class="card" style="display:flex;gap:10px;align-items:center;justify-content:space-between"><div><b>Проект не выбран</b><div class="muted" style="font-size:13px;font-weight:700">Звезда за победу уйдёт в запас</div></div><button class="btn blue sm" onclick="pickProject(${n})">Выбрать</button></div>`;
 const tag=L.final?'Финал главы':L.challenge?'Испытание':L.tip?'Новая механика':'';
 const noLives=S.lives<=0;
 openModal(`<div class="row" style="justify-content:space-between"><div><div class="muted" style="font-weight:800;font-size:13px">${CHAPTERS[L.ch].n.toUpperCase()}${tag?' · '+tag.toUpperCase():''}</div><h2>Уровень ${n}</h2></div><div style="text-align:center;font-family:var(--display)"><b style="font-size:30px">${L.moves}</b><div class="muted" style="font-size:13px;font-weight:800;font-family:var(--body)">ходов</div></div></div>
  <div><div style="font-weight:800;margin-bottom:6px">Цели${L.stages.length>1?' · этап 1 из '+L.stages.length:''}</div><div class="rwds">${goalsHtml(L.stages[0])}</div>${L.stages.length>1?`<div class="muted" style="margin-top:6px;font-weight:700;font-size:14px">Этап 2: ${goalsHtml(L.stages[1]).replace(/<\/?span>/g,' ')} и +${L.bonus} ходов</div>`:''}</div>
  ${L.tip?`<div class="card" style="background:#FFF6D8;border-color:#F0D58A;font-weight:700">${L.tip}</div>`:''}
  ${proj}
  ${noLives?`<div class="card" style="font-weight:700">Жизни закончились. Следующая через <span id="lifeTimer">${fmtT(LIFE_MS-(Date.now()-S.livesTs))}</span>.</div>`:''}
  <div class="acts"><button class="btn ghost" onclick="closeModal()">Назад</button>${noLives?`<button class="btn blue" ${S.gems<20?'disabled':''} onclick="buyLives();levelPreview(${n})">${IC.heart} Пополнить за 20 ${IC.gem}</button>`:`<button class="btn green" onclick="closeModal();startLevel(${n})">Играть</button>`}</div>`);
}
function pickProject(n){
 const list=BUILD.filter(d=>canBeProject(d.id));
 openModal(`<h2>Выберите проект</h2><p class="muted" style="margin:0;font-weight:700">Прогресс каждого здания сохраняется отдельно — можно переключаться в любой момент.</p><div style="display:flex;flex-direction:column;gap:8px">${list.map(d=>{const st=S.b[d.id],nd=need(d.id,st);return `<button class="card brow" style="text-align:left" onclick="setProject('${d.id}');levelPreview(${n})"><img src="${thumb(d.id,Math.max(1,st.lvl),56)}" width="56" height="56" alt=""><div class="info"><b>${d.n}${S.active===d.id?' <span class="tag act">текущий</span>':''}</b><span class="muted" style="font-size:13px;font-weight:700">${st.lvl?'Ур. '+st.lvl+' → '+(st.lvl+1):'Строительство'} · ${IC.star} ${st.stars}/${nd}</span><div class="bar"><i style="width:${nd?st.stars/nd*100:100}%"></i></div></div></button>`;}).join('')}</div><div class="acts"><button class="btn ghost" onclick="levelPreview(${n})">Назад</button></div>`);
}
function buyLives(){if(S.gems<20){toast('Не хватает алмазов');return;}S.gems-=20;S.lives=MAX_LIVES;S.livesTs=Date.now();save();refresh();toast('Жизни восстановлены');}

// ===== BUILD SCREEN =====
function renderBuild(){
 let h=`<h2>Стройка</h2><p class="muted" style="font-weight:700;margin:4px 0 12px">Выберите здание-проект. Каждая первая победа на новом уровне даёт ему одну звезду. Для улучшения нужно 30 звёзд, для строительства нового здания — 10.</p>`;
 if(S.active){const id=S.active,st=S.b[id],nd=need(id,st);h+=`<div class="card brow" style="max-width:640px"><img src="${thumb(id,Math.max(1,st.lvl),76)}" width="76" height="76" alt=""><div class="info"><span class="tag act" style="align-self:flex-start">Текущий проект</span><b style="font-family:var(--display);font-size:20px">${BK[id].n}</b><div class="bar"><i style="width:${nd?st.stars/nd*100:100}%"></i></div><span style="font-weight:800">${IC.star} ${st.stars} / ${nd} · ${STAGEN[stageOf(id,st)]}</span></div>${canUpgrade(id)?`<button class="btn green" onclick="openBuilding('${id}')">${st.lvl?'Улучшить':'Построить'}</button>`:''}</div>`;}
 if(S.reserve)h+=`<div class="card" style="margin-top:10px;max-width:640px;font-weight:700">${IC.star} В запасе ${S.reserve} зв. — они добавятся к следующему выбранному проекту.</div>`;
 for(const z of ZONES){
  const open=zoneOpen(z.k);
  h+=`<div class="dist"><h3>${open?'':IC.lock}${z.n}</h3>`;
  if(!open){h+=`<div class="card" style="max-width:640px;display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><div class="lockbox">${zoneReq(z).map(r=>`<div class="req ${r.ok?'ok':''}">${r.ok?'✓':'·'} ${r.t}</div>`).join('')}</div><button class="btn green sm" onclick="openZoneModal('${z.k}')">Подробнее</button></div></div>`;continue;}
  h+='<div class="blist">';
  for(const d of BUILD.filter(b=>b.z===z.k)){const st=S.b[d.id],nd=need(d.id,st),max=st.lvl>=MAXL;
   h+=`<div class="card brow"><img src="${thumb(d.id,Math.max(1,st.lvl),76)}" width="76" height="76" alt="" style="${st.lvl?'':'opacity:.55'}"><div class="info"><b>${d.n}</b><div class="pips">${Array.from({length:MAXL},(_,i)=>`<i class="${i<st.lvl?'on':''}"></i>`).join('')}</div>${max?'<span class="tag">Максимум</span>':`<div class="bar"><i style="width:${nd?st.stars/nd*100:100}%"></i></div><span style="font-size:13px;font-weight:800">${IC.star} ${st.stars}/${nd} ${st.lvl?'':'· не построено'}</span>`}
   <div class="row" style="gap:6px">${max?'':S.active===d.id?'<span class="tag act">Проект</span>':`<button class="btn blue sm" onclick="setProject('${d.id}')">Выбрать</button>`}<button class="btn ghost sm" onclick="openBuilding('${d.id}')">${canUpgrade(d.id)?(st.lvl?'Улучшить':'Построить'):'Открыть'}</button></div></div></div>`;}
  h+='</div></div>';
 }
 $('#buildBody').innerHTML=h;
}

// ===== QUESTS SCREEN =====
let qTab='daily';
function renderQuests(){
 ensureDaily();
 let h=`<h2>Задания</h2><div class="tabs" style="margin-top:10px">${[['daily','Ежедневные'],['story','Сюжет'],['ach','Достижения']].map(([k,n])=>`<button class="${qTab===k?'on':''}" data-q="${k}">${n}</button>`).join('')}</div><div class="qlist">`;
 const row=(name,cur,nd,rw,btn,extra)=>`<div class="card q">${extra||''}<div class="info"><b>${name}</b><div class="bar g"><i style="width:${Math.min(100,cur/nd*100)}%"></i></div><div class="rw"><span class="muted">${Math.min(cur,nd)} / ${nd}</span>${rwHtml(rw).replace(/<\/?span>/g,' ')}</div></div>${btn}</div>`;
 if(qTab==='daily'){h+=`<p class="muted" style="margin:0;font-weight:700">Обновляются каждый день.</p>`;for(const q of DAILY){const cur=dailyProg(q),c=S.daily.claimed[q.id];h+=row(q.n,cur,q.need,q.rw,c?'<span class="tag">Получено</span>':`<button class="btn sm" ${cur>=q.need?'':'disabled'} onclick="claimDaily('${q.id}')">Забрать</button>`);}}
 else if(qTab==='story'){const s=STORY[S.story];if(!s)h+='<div class="card"><b>Сюжет пройден!</b> Новые главы истории появятся в обновлениях.</div>';else{const[a,b]=s.f();const p=PEOPLE[s.p];h+=`<div class="card who">${personFace(s.p,84)}<div><b>${p.n}</b> <span class="muted" style="font-weight:700">· ${p.r}</span><p>«${s.t}»</p></div></div>`+row(s.n,a,b,s.rw,`<button class="btn sm" ${a>=b?'':'disabled'} onclick="claimStory()">Забрать</button>`);h+=`<p class="muted" style="font-weight:700">Глава истории ${S.story+1} из ${STORY.length}</p>`;}}
 else{for(const a of ACH){const[x,y]=a.f(),c=S.achC[a.id];h+=row(a.n,x,y,a.rw,c?'<span class="tag">Получено</span>':`<button class="btn sm" ${x>=y?'':'disabled'} onclick="claimAch('${a.id}')">Забрать</button>`);}}
 h+='</div>';
 $('#questsBody').innerHTML=h;
 $('#questsBody').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{qTab=b.dataset.q;renderQuests();});
}
function claimDaily(id){const q=DAILY.find(x=>x.id===id);if(S.daily.claimed[id]||dailyProg(q)<q.need)return;S.daily.claimed[id]=1;giveRw(q.rw);save();refresh();toast('Награда получена');}
function claimStory(){const s=STORY[S.story];if(!s)return;const[a,b]=s.f();if(a<b)return;giveRw(s.rw);S.story++;save();refresh();toast('Награда получена');}
function claimAch(id){const a=ACH.find(x=>x.id===id);const[x,y]=a.f();if(S.achC[id]||x<y)return;S.achC[id]=1;giveRw(a.rw);save();refresh();toast('Достижение получено');}

// ===== SHOP =====
function renderShop(){
 const giftReady=S.gift!==today();const mayorReady=Date.now()-S.mayor>3*3600000;
 const items=[
  {n:'Ежедневный подарок',d:'Раз в день: монеты, алмазы и жизнь.',big:IC.gift+' 150 '+IC.coin+' 5 '+IC.gem,btn:giftReady?'Забрать':'Завтра',dis:!giftReady,f:'buyGift()'},
  {n:'Помощь мэра',d:'Раз в 3 часа: одна жизнь бесплатно.',big:IC.heart+' +1',btn:mayorReady?'Забрать':'Через '+fmtT(3*3600000-(Date.now()-S.mayor)).replace(/:\d\d$/,'')+' мин',dis:!mayorReady||S.lives>=MAX_LIVES,f:'buyMayor()'},
  {n:'Полные жизни',d:'Сразу 5 из 5.',big:IC.heart+' 5/5',btn:'20 '+IC.gem,dis:S.gems<20||S.lives>=MAX_LIVES,f:'buyLives()'},
  {n:'Ящик материалов',d:'Доски, кирпич и стекло.',big:IC.mat+' 25',btn:'300 '+IC.coin,dis:S.coins<300,f:"buy('m25')"},
  {n:'Большой склад',d:'Много материалов сразу.',big:IC.mat+' 80',btn:'15 '+IC.gem,dis:S.gems<15,f:"buy('m80')"},
  {n:'Мешок монет',d:'На крупные улучшения.',big:IC.coin+' 1000',btn:'25 '+IC.gem,dis:S.gems<25,f:"buy('c1000')"}
 ];
 $('#shopBody').innerHTML=`<h2>Магазин</h2><p class="muted" style="font-weight:700;margin:4px 0 12px">Все уровни и здания доступны бесплатно. Покупки только ускоряют развитие.</p><div class="shop">${items.map(i=>`<div class="card"><b>${i.n}</b><div class="big">${i.big}</div><div class="muted" style="font-size:14px;font-weight:700">${i.d}</div><button class="btn sm" ${i.dis?'disabled':''} onclick="${i.f}">${i.btn}</button></div>`).join('')}</div>
 <div class="card" style="margin-top:14px;max-width:900px;font-weight:700">${IC.gem} Покупка алмазов, премиальный пропуск и награды за рекламу подключаются в Android-версии через Google Play. Здесь алмазы дают задания и достижения.</div>`;
}
function buyGift(){if(S.gift===today())return;S.gift=today();addCoins(150);S.gems+=5;addLife(1);save();refresh();toast('Подарок получен');}
function buyMayor(){if(Date.now()-S.mayor<3*3600000||S.lives>=MAX_LIVES)return;S.mayor=Date.now();addLife(1);save();refresh();toast('+1 жизнь');}
function buy(k){if(k==='m25'&&S.coins>=300){S.coins-=300;S.mat+=25;}else if(k==='m80'&&S.gems>=15){S.gems-=15;S.mat+=80;}else if(k==='c1000'&&S.gems>=25){S.gems-=25;addCoins(1000);}else return;save();refresh();toast('Покупка готова');}

// ===== PROFILE / INTRO =====
function openProfile(){
 let crest=S.crest,fl=S.flag;
 const draw=()=>{
  openModal(`<div class="row">${crestSvg(64,crest,fl,($('#pname')?.value||S.name||'М'))}<div><h2>Профиль посёлка</h2><div class="muted" style="font-weight:700">Пройдено уровней: ${S.maxLevel} · Зданий: ${builtCount()} · Жителей: ${pop()}</div></div></div>
   <label for="pname" style="font-weight:800">Название</label><input type="text" id="pname" maxlength="24" value="${esc(S.name)}">
   <div style="font-weight:800">Герб</div><div class="swatches" id="crests">${[0,1,2,3].map(i=>`<button class="${i===crest?'on':''}" data-i="${i}" style="background:#fff" aria-label="Герб ${i+1}">${crestSvg(32,i,fl,'')}</button>`).join('')}</div>
   <div style="font-weight:800">Цвет флага</div><div class="swatches" id="flags">${FLAGS.map((c,i)=>`<button class="${i===fl?'on':''}" data-i="${i}" style="background:${c}" aria-label="Цвет ${i+1}"></button>`).join('')}</div>
   <div style="font-weight:800">Жители</div><div style="display:flex;flex-direction:column;gap:8px">${PEOPLE.map((p,i)=>`<div class="who">${personFace(i,40)}<div><b>${p.n}</b> <span class="muted" style="font-weight:700">· ${p.r}</span><div style="font-size:14px">${p.c}</div></div></div>`).join('')}</div>
   <div class="acts"><button class="btn red sm" onclick="askReset()">Начать заново</button><button class="btn ghost" onclick="closeModal()">Закрыть</button><button class="btn green" id="psave">Сохранить</button></div>`);
  $('#crests').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.name=$('#pname').value.trim()||S.name;crest=+b.dataset.i;draw();});
  $('#flags').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.name=$('#pname').value.trim()||S.name;fl=+b.dataset.i;draw();});
  $('#psave').onclick=()=>{const v=$('#pname').value.trim();if(v)S.name=v;S.crest=crest;S.flag=fl;thumbCache.clear();save();closeModal();refresh();toast('Сохранено');};
 };
 draw();
}
function askReset(){openModal(`<h2>Начать заново?</h2><p style="margin:0">Весь прогресс посёлка и уровней будет удалён без возможности восстановления.</p><div class="acts"><button class="btn ghost" onclick="openProfile()">Отмена</button><button class="btn red" onclick="doReset()">Удалить прогресс</button></div>`);}
function doReset(){S=defaultState();try{localStorage.removeItem(SAVE_KEY);}catch(e){}closeModal();viewChap=null;startIntro();}
function startIntro(){
 $('#modal').dataset.lock=1;
 let fl=S.flag,crest=S.crest;
 const step1=()=>openModal(`<div class="who">${personFace(0,96)}<div><b style="font-family:var(--display);font-size:20px">Глеб Подсолнухов, мэр</b><p>Здравствуйте! У нас есть чистое поле, речка и большие мечты. Проходите головоломки, получайте строительные звёзды и превратите этот участок в настоящий город.</p></div></div><div class="acts"><button class="btn green" id="i1">Создать посёлок</button></div>`),
 step2=()=>{openModal(`<h2>Ваш посёлок</h2><label for="iname" style="font-weight:800">Придумайте название</label><input type="text" id="iname" maxlength="24" placeholder="Например, Солнечный Бор" value="${esc(S.name)}">
  <div style="font-weight:800">Герб</div><div class="swatches" id="icr">${[0,1,2,3].map(i=>`<button class="${i===crest?'on':''}" data-i="${i}" style="background:#fff">${crestSvg(32,i,fl,'')}</button>`).join('')}</div>
  <div style="font-weight:800">Цвет флага</div><div class="swatches" id="ifl">${FLAGS.map((c,i)=>`<button class="${i===fl?'on':''}" data-i="${i}" style="background:${c}"></button>`).join('')}</div>
  <div class="acts"><button class="btn green" id="i2">Основать посёлок</button></div>`);
  $('#icr').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.name=$('#iname').value;crest=+b.dataset.i;step2();});
  $('#ifl').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.name=$('#iname').value;fl=+b.dataset.i;step2();});
  $('#i2').onclick=()=>{const v=$('#iname').value.trim();if(!v){toast('Введите название посёлка');$('#iname').focus();return;}S.name=v;S.flag=fl;S.crest=crest;S.created=true;S.tut=1;save();delete $('#modal').dataset.lock;
   openModal(`<div class="row">${crestSvg(64,crest,fl,v)}<div><h2>${esc(v)}</h2><div class="muted" style="font-weight:700">Основан сегодня</div></div></div><p style="margin:0">Вы получили центральную площадь с мэрией. Начнём с первого дома — он строится сразу, без звёзд.</p><div class="acts"><button class="btn green" onclick="closeModal()">К посёлку</button></div>`,()=>{show('village');});};
 };
 step1();$('#i1').onclick=step2;
}

// ===== MATCH-3 RENDER =====
const GEMC=[['#F26B5E','#B8352B'],['#4FA3F0','#2364B8'],['#F7D046','#C99A12'],['#5CC46A','#2E8A3C'],['#B07CE8','#6E3FB0'],['#F59A3C','#C2621A']];
function gemPath(ctx,k,s){
 ctx.beginPath();
 if(k===0)ctx.arc(0,0,s*.92,0,Math.PI*2);
 else if(k===1){ctx.moveTo(0,-s);ctx.bezierCurveTo(s*.95,-s*.05,s*.85,s,0,s);ctx.bezierCurveTo(-s*.85,s,-s*.95,-s*.05,0,-s);}
 else if(k===2){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?s*.5:s;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r+s*.06);}}
 else if(k===3){ctx.moveTo(0,-s);ctx.lineTo(s*.85,0);ctx.lineTo(0,s);ctx.lineTo(-s*.85,0);}
 else if(k===4){for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;ctx.lineTo(Math.cos(a)*s*.95,Math.sin(a)*s*.95);}}
 else{const r=s*.3,w=s*.8;ctx.moveTo(-w+r,-w);ctx.arcTo(w,-w,w,w,r);ctx.arcTo(w,w,-w,w,r);ctx.arcTo(-w,w,-w,-w,r);ctx.arcTo(-w,-w,w,-w,r);}
 ctx.closePath();
}
const gemCache=new Map();
function gemSprite(color){
 let c=gemCache.get(color);if(c)return c;
 const px=72,size=Math.ceil(px*2.7);c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');x.translate(size/2,size/2);renderGem(x,color,px);gemCache.set(color,c);return c;
}
function renderGem(ctx,color,s){
 const[a,b]=GEMC[color];
 ctx.save();ctx.translate(0,s*.13);gemPath(ctx,color,s);ctx.fillStyle='rgba(0,0,0,.25)';ctx.filter='blur('+(s*.05)+'px)';ctx.fill();ctx.restore();ctx.filter='none';
 const g=ctx.createRadialGradient(-s*.35,-s*.45,s*.05,0,0,s*1.3);g.addColorStop(0,shade(a,.6));g.addColorStop(.38,a);g.addColorStop(1,shade(b,-.18));
 gemPath(ctx,color,s);ctx.fillStyle=g;ctx.fill();ctx.lineWidth=s*.09;ctx.strokeStyle=shade(b,-.25);ctx.stroke();
 ctx.save();gemPath(ctx,color,s);ctx.clip();
 const rg=ctx.createLinearGradient(0,s*.2,0,s);rg.addColorStop(0,'rgba(255,255,255,0)');rg.addColorStop(1,'rgba(255,255,255,.38)');ctx.fillStyle=rg;ctx.fillRect(-s,s*.2,s*2,s);
 ctx.scale(.6,.6);ctx.translate(0,-s*.08);gemPath(ctx,color,s);ctx.fillStyle='rgba(255,255,255,.16)';ctx.fill();ctx.restore();
 ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.ellipse(-s*.3,-s*.43,s*.26,s*.12,-.6,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(s*.3,-s*.2,s*.065,0,7);ctx.fill();
}
function drawGem(ctx,color,x,y,s){const d=s*2.7;ctx.drawImage(gemSprite(color),x-d/2,y-d/2,d,d);}
function drawAcorn(ctx,x,y,s){ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(0,s*.25,s*.7,s*.8,0,0,7);ctx.fill();
 const g=ctx.createRadialGradient(-s*.3,0,s*.1,0,s*.2,s);g.addColorStop(0,'#E6A866');g.addColorStop(1,'#A2602A');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,s*.15,s*.68,s*.78,0,0,7);ctx.fill();
 ctx.fillStyle='#6B4524';ctx.beginPath();ctx.ellipse(0,-s*.35,s*.85,s*.42,0,Math.PI,0);ctx.lineTo(s*.85,-s*.3);ctx.quadraticCurveTo(0,-s*.05,-s*.85,-s*.3);ctx.fill();
 ctx.strokeStyle='#4A2E14';ctx.lineWidth=s*.14;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,-s*.7);ctx.lineTo(s*.12,-s*.98);ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.ellipse(-s*.3,s*.05,s*.12,s*.25,.3,0,7);ctx.fill();ctx.restore();}
function drawIce(ctx,x,y,s,l){ctx.save();ctx.fillStyle=l>1?'rgba(120,190,240,.85)':'rgba(175,222,250,.8)';roundRect(ctx,x+1,y+1,s-2,s-2,s*.16);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=Math.max(1,s*.04);ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.moveTo(x+s*.18,y+s*.35);ctx.lineTo(x+s*.38,y+s*.15);ctx.moveTo(x+s*.6,y+s*.88);ctx.lineTo(x+s*.85,y+s*.62);if(l>1){ctx.moveTo(x+s*.2,y+s*.7);ctx.lineTo(x+s*.45,y+s*.55);ctx.lineTo(x+s*.55,y+s*.75);}ctx.stroke();ctx.restore();}
function drawBox(ctx,x,y,s,l){
 const cols=['#D6A764','#B07A3C','#86592A'];const c=cols[Math.min(3,l)-1];
 ctx.save();ctx.fillStyle=shade(c,-.25);roundRect(ctx,x+2,y+3,s-4,s-4,s*.12);ctx.fill();ctx.fillStyle=c;roundRect(ctx,x+2,y+1,s-4,s-5,s*.12);ctx.fill();
 ctx.strokeStyle=shade(c,-.35);ctx.lineWidth=Math.max(1.5,s*.06);ctx.strokeRect(x+s*.14,y+s*.12,s*.72,s*.68);ctx.beginPath();ctx.moveTo(x+s*.14,y+s*.12);ctx.lineTo(x+s*.86,y+s*.8);ctx.moveTo(x+s*.86,y+s*.12);ctx.lineTo(x+s*.14,y+s*.8);ctx.stroke();
 if(l>1){ctx.fillStyle='#fff';ctx.strokeStyle=shade(c,-.4);ctx.lineWidth=2;ctx.font=`700 ${s*.34}px Fredoka,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.beginPath();ctx.arc(x+s*.5,y+s*.46,s*.2,0,7);ctx.fillStyle=shade(c,-.4);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(l,x+s*.5,y+s*.48);}
 ctx.restore();}
function drawStone(ctx,x,y,s){ctx.save();const g=ctx.createLinearGradient(x,y,x+s,y+s);g.addColorStop(0,'#A9AFB6');g.addColorStop(1,'#6E757D');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x+s*.2,y+s*.1);ctx.lineTo(x+s*.75,y+s*.06);ctx.lineTo(x+s*.95,y+s*.4);ctx.lineTo(x+s*.85,y+s*.92);ctx.lineTo(x+s*.25,y+s*.95);ctx.lineTo(x+s*.05,y+s*.55);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+s*.25,y+s*.2);ctx.lineTo(x+s*.6,y+s*.16);ctx.stroke();ctx.restore();}
function drawChain(ctx,x,y,s,l){ctx.save();ctx.lineWidth=Math.max(1.5,s*.07);for(const[d,col]of[[1,l>1?'#5A5F66':'#8E959C'],[-1,l>1?'#4A4F55':'#7D848B']]){ctx.strokeStyle=col;for(let i=0;i<4;i++){const t=(i+.5)/4;const cx=x+s*t,cy=d>0?y+s*t:y+s*(1-t);ctx.beginPath();ctx.ellipse(cx,cy,s*.11,s*.065,d*Math.PI/4+(i%2?Math.PI/2:0),0,7);ctx.stroke();}}
 if(l>1){ctx.fillStyle='#4A4F55';ctx.beginPath();ctx.arc(x+s*.5,y+s*.5,s*.13,0,7);ctx.fill();}ctx.restore();}
function drawPiece(ctx,t,x,y,s,time){
 if(t.ing){drawAcorn(ctx,x,y,s*.8);return;}
 if(t.sp===SP_RAIN){ctx.save();ctx.translate(x,y);ctx.rotate(time*1.5);const g=ctx.createConicGradient?ctx.createConicGradient(0,0,0):null;if(g){['#F26B5E','#F7D046','#5CC46A','#4FA3F0','#B07CE8','#F26B5E'].forEach((c,i)=>g.addColorStop(i/5,c));ctx.fillStyle=g;}else ctx.fillStyle='#B07CE8';
  ctx.beginPath();ctx.arc(0,0,s*.88,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.arc(0,0,s*.38,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,s*.88,0,7);ctx.stroke();ctx.restore();return;}
 if(t.sp===SP_BOMB){const[a,b]=GEMC[t.color];ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.arc(0,s*.1,s*.85,0,7);ctx.fill();const g=ctx.createRadialGradient(-s*.3,-s*.3,s*.1,0,0,s);g.addColorStop(0,'#6A6A78');g.addColorStop(1,'#25252E');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,s*.05,s*.78,0,7);ctx.fill();ctx.lineWidth=s*.16;ctx.strokeStyle=a;ctx.beginPath();ctx.arc(0,s*.05,s*.6,0,7);ctx.stroke();
  ctx.strokeStyle='#C9A86B';ctx.lineWidth=s*.1;ctx.beginPath();ctx.moveTo(s*.35,-s*.55);ctx.quadraticCurveTo(s*.6,-s*.95,s*.8,-s*.8);ctx.stroke();const sp=.6+Math.sin(time*12)*.4;ctx.fillStyle='#FFD25A';ctx.beginPath();ctx.arc(s*.82,-s*.82,s*.14*sp+s*.05,0,7);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.ellipse(-s*.3,-s*.3,s*.2,s*.1,-.6,0,7);ctx.fill();ctx.restore();return;}
 drawGem(ctx,t.color,x,y,s*.84);
 if(t.sp===SP_ROW||t.sp===SP_COL){ctx.save();ctx.translate(x,y);if(t.sp===SP_COL)ctx.rotate(Math.PI/2);ctx.fillStyle='rgba(255,255,255,.92)';for(const dy of[-.28,0,.28])ctx.fillRect(-s*.5,dy*s-s*.05,s,s*.1);
  const pulse=Math.sin(time*6)*s*.05;ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1;for(const d of[-1,1]){ctx.beginPath();ctx.moveTo(d*(s*.95+pulse),0);ctx.lineTo(d*(s*.62+pulse),-s*.22);ctx.lineTo(d*(s*.62+pulse),s*.22);ctx.closePath();ctx.fill();ctx.stroke();}ctx.restore();}
}
const gcv=$('#gc'),gctx=gcv.getContext('2d');
const GV={w:0,h:0,dpr:1,S:40,ox:0,oy:0,fx:[],parts:[],dying:[]};
let game=null;
function gResize(){const r=gcv.getBoundingClientRect();if(!r.width)return;GV.dpr=Math.min(2,window.devicePixelRatio||1);GV.w=r.width;GV.h=r.height;gcv.width=r.width*GV.dpr;gcv.height=r.height*GV.dpr;if(game)layoutBoard();}
function layoutBoard(){const B=game.B;const pad=14;GV.S=Math.floor(Math.min((GV.w-pad*2)/B.W,(GV.h-pad*2)/B.H,92));GV.ox=Math.round((GV.w-GV.S*B.W)/2);GV.oy=Math.round((GV.h-GV.S*B.H)/2);}
new ResizeObserver(()=>{if(tab==='village')vResize();if(tab==='game')gResize();}).observe($('main'));
function startLevel(n){
 regen();if(S.lives<=0){toast('Нет жизней');levelPreview(n);return;}
 const L=genLevel(n);
 game={n,L,B:new Board(L,(Date.now()^(n*977))>>>0),busy:false,moved:false,sel:null,down:null,idle:0,over:false,extra:0};
 GV.fx=[];GV.parts=[];GV.dying=[];
 show('game');layoutBoard();renderHud();
 $('#gTitle').textContent='Уровень '+n;$('#gSub').textContent=CHAPTERS[L.ch].n+(L.final?' · Финал':L.challenge?' · Испытание':'');
 $('#gwrap').style.background=`radial-gradient(ellipse at 50% 30%,${shade(CHAPTERS[L.ch].bg,.25)},${CHAPTERS[L.ch].bg})`;
 game.busy=true;waitSettle().then(()=>{game.busy=false;if(n===1)banner('Меняйте соседние фигуры');else if(L.stages.length>1)banner('Этап 1');});
}
function renderHud(){
 if(!game)return;const B=game.B;$('#gMoves').textContent=B.moves;
 $('#goals').innerHTML=B.goals.map(g=>`<div class="goal ${g.left<=0?'ok':''}"><img src="${goalIcon(g,34)}" alt="${GOALN[g.k]}">${g.left<=0?'✓':g.left}</div>`).join('');
}
function banner(t){const b=$('#banner');b.textContent=t;b.style.opacity=1;b.classList.add('on');clearTimeout(banner.t);banner.t=setTimeout(()=>{b.style.opacity=0;b.classList.remove('on');},1300);}
function boardSettled(){const B=game.B;for(let r=0;r<B.H;r++)for(let c=0;c<B.W;c++){const t=B.tiles[r][c];if(t&&(Math.abs(t.x-c)>.001||Math.abs(t.y-r)>.001))return false;}return true;}
function waitSettle(min){return new Promise(res=>{const st=performance.now();(function chk(){const el=performance.now()-st;if((el>=(min||0)&&boardSettled())||el>2500){renderHud();res();}else requestAnimationFrame(chk);})();});}
function uiWait(kind){return waitSettle(kind==='clear'?210:0);}
let gLast=performance.now(),gT=0;
function cellCenter(r,c){return{x:GV.ox+(c+.5)*GV.S,y:GV.oy+(r+.5)*GV.S};}
function gFrame(now){
 requestAnimationFrame(gFrame);
 const dt=Math.min(.05,(now-gLast)/1000);gLast=now;gT+=dt;
 if(tab!=='game'||!game||!GV.w)return;
 const B=game.B,S0=GV.S,ctx=gctx,ch=CHAPTERS[game.L.ch];
 // pull engine events
 for(const f of B.fx){GV.fx.push({...f,t0:gT});if(f.t==='box'||f.t==='ice'||f.t==='chain'){const p=cellCenter(f.r,f.c);burst(p.x,p.y,f.t==='box'?'#B07A3C':f.t==='ice'?'#D8F0FF':'#9AA0A6',7);}}B.fx.length=0;
 if(B.dying.length)haptic(B.dying.length>5?'medium':'light');
 for(const t of B.dying){GV.dying.push({t,t0:gT});const p=cellCenter(t.r,t.c);burst(p.x,p.y,t.ing?'#B9773A':t.color>=0?GEMC[t.color][0]:'#fff',5);}B.dying.length=0;
 // move tiles
 for(let r=0;r<B.H;r++)for(let c=0;c<B.W;c++){const t=B.tiles[r][c];if(!t)continue;
  const dx=c-t.x;if(Math.abs(dx)>.001){const s=Math.min(Math.abs(dx),9*dt);t.x+=Math.sign(dx)*s;}else t.x=c;
  const dy=r-t.y;if(dy>.001){t.vy=Math.min(22,(t.vy||4)+46*dt);t.y=Math.min(r,t.y+t.vy*dt);if(t.y>=r){t.y=r;t.vy=0;t.land=1;}}else if(dy<-.001){t.y=Math.max(r,t.y-9*dt);}else{t.y=r;t.vy=0;}
  if(t.land)t.land=Math.max(0,t.land-dt*5);if(t.born)t.born=Math.max(0,t.born-dt*3);if(t.flash)t.flash=Math.max(0,t.flash-dt*2);
 }
 ctx.setTransform(GV.dpr,0,0,GV.dpr,0,0);
 drawScenery(ctx,ch,game.L.ch);
 const eachCell=(e,dy)=>{for(let r=0;r<B.H;r++)for(let c=0;c<B.W;c++)if(B.mask[r][c]){roundRect(ctx,GV.ox+c*S0-e,GV.oy+r*S0-e+(dy||0),S0+e*2,S0+e*2,e+5);ctx.fill();}};
 ctx.fillStyle='rgba(20,30,10,.28)';eachCell(12,9);
 ctx.fillStyle=shade(ch.bg,-.45);eachCell(12);
 ctx.fillStyle=shade(ch.bg,-.1);eachCell(9);
 ctx.fillStyle='rgba(255,252,240,.95)';eachCell(4);
 for(let r=0;r<B.H;r++)for(let c=0;c<B.W;c++)if(B.mask[r][c]){const x=GV.ox+c*S0,y=GV.oy+r*S0;ctx.fillStyle=(r+c)%2?ch.cell2:ch.cell;roundRect(ctx,x+1.5,y+1.5,S0-3,S0-3,S0*.17);ctx.fill();ctx.fillStyle='rgba(0,0,0,.05)';roundRect(ctx,x+1.5,y+S0*.62,S0-3,S0*.36,S0*.15);ctx.fill();}
 for(let r=0;r<B.H;r++)for(let c=0;c<B.W;c++){if(!B.mask[r][c])continue;const x=GV.ox+c*S0,y=GV.oy+r*S0;if(B.ice[r][c])drawIce(ctx,x,y,S0,B.ice[r][c]);
  if(B.exit[c]===r&&game.L.ing){ctx.fillStyle='rgba(126,83,40,.55)';poly(ctx,[x+S0*.35,y+S0*.97,x+S0*.65,y+S0*.97,x+S0*.5,y+S0*1.12],'rgba(126,83,40,.65)');}}
 // tiles (clip to board area)
 ctx.save();ctx.beginPath();ctx.rect(GV.ox-4,GV.oy,B.W*S0+8,B.H*S0+8);ctx.clip();
 const hint=game.idle>6&&!game.busy?game.hint:null;
 for(let r=0;r<B.H;r++)for(let c=0;c<B.W;c++){const t=B.tiles[r][c];if(!t)continue;
  let x=GV.ox+(t.x+.5)*S0,y=GV.oy+(t.y+.5)*S0,s=S0*.46;
  if(t.land)s*=1+Math.sin(t.land*Math.PI)*.06;
  if(t.born)s*=1+t.born*.5;
  if(hint&&((hint[0].r===r&&hint[0].c===c)||(hint[1].r===r&&hint[1].c===c)))s*=1+Math.abs(Math.sin(gT*5))*.12;
  const sel=game.sel&&game.sel.r===r&&game.sel.c===c;
  if(sel){ctx.fillStyle='rgba(255,255,255,.75)';roundRect(ctx,GV.ox+c*S0+2,GV.oy+r*S0+2,S0-4,S0-4,S0*.2);ctx.fill();s*=1.08;}
  drawPiece(ctx,t,x,y,s,gT);
  if(t.flash){ctx.fillStyle=`rgba(255,255,255,${t.flash*.6})`;ctx.beginPath();ctx.arc(x,y,s,0,7);ctx.fill();}
 }
 ctx.restore();
 for(let r=0;r<B.H;r++)for(let c=0;c<B.W;c++){if(!B.mask[r][c])continue;const x=GV.ox+c*S0,y=GV.oy+r*S0;if(B.box[r][c]===99)drawStone(ctx,x,y,S0);else if(B.box[r][c])drawBox(ctx,x,y,S0,B.box[r][c]);if(B.chain[r][c]&&B.tiles[r][c])drawChain(ctx,x,y,S0,B.chain[r][c]);}
 // dying
 GV.dying=GV.dying.filter(d=>{const k=(gT-d.t0)/.22;if(k>=1)return false;const p=cellCenter(d.t.r,d.t.c);ctx.globalAlpha=1-k;drawPiece(ctx,d.t,p.x,p.y,S0*.46*(1+k*.35),gT);ctx.globalAlpha=1;return true;});
 // fx
 GV.fx=GV.fx.filter(f=>{const k=(gT-f.t0)/.45;if(k>=1)return false;const a=1-k;
  if(f.t==='row'){const p=cellCenter(f.r,0);const g=ctx.createLinearGradient(0,p.y-S0*.3,0,p.y+S0*.3);g.addColorStop(0,'rgba(255,255,200,0)');g.addColorStop(.5,`rgba(255,250,210,${a})`);g.addColorStop(1,'rgba(255,255,200,0)');ctx.fillStyle=g;ctx.fillRect(GV.ox,p.y-S0*.3,B.W*S0,S0*.6);}
  else if(f.t==='col'){const p=cellCenter(0,f.c);const g=ctx.createLinearGradient(p.x-S0*.3,0,p.x+S0*.3,0);g.addColorStop(0,'rgba(255,255,200,0)');g.addColorStop(.5,`rgba(255,250,210,${a})`);g.addColorStop(1,'rgba(255,255,200,0)');ctx.fillStyle=g;ctx.fillRect(p.x-S0*.3,GV.oy,S0*.6,B.H*S0);}
  else if(f.t==='bomb'){const p=cellCenter(f.r,f.c);ctx.strokeStyle=`rgba(255,210,90,${a})`;ctx.lineWidth=S0*.25*a;ctx.beginPath();ctx.arc(p.x,p.y,S0*(f.rad+.5)*k+S0*.3,0,7);ctx.stroke();ctx.fillStyle=`rgba(255,240,200,${a*.35})`;ctx.fill();}
  else if(f.t==='rain'){const p=cellCenter(f.r,f.c);ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.lineWidth=3;for(const[r,c]of f.targets){const q=cellCenter(r,c);ctx.beginPath();ctx.moveTo(p.x,p.y);const mx=(p.x+q.x)/2+Math.sin(gT*40+r)*8,my=(p.y+q.y)/2+Math.cos(gT*40+c)*8;ctx.lineTo(mx,my);ctx.lineTo(q.x,q.y);ctx.stroke();}}
  else if(f.t==='make'){const p=cellCenter(f.r,f.c);ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,S0*(.3+k*.5),0,7);ctx.stroke();}
  return true;});
 // particles
 GV.parts=GV.parts.filter(p=>{p.life-=dt;if(p.life<=0)return false;p.vy+=500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=Math.min(1,p.life*3);ctx.fillStyle=p.col;ctx.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s);ctx.globalAlpha=1;return true;});
 if(!game.busy&&!game.over){game.idle+=dt;if(game.idle>6&&!game.hint)game.hint=B.hasMove();}
}
requestAnimationFrame(gFrame);
let scen={key:'',c:null};
function drawScenery(ctx,ch,ci){
 const key=ci+'|'+GV.w+'|'+GV.h+'|'+GV.dpr;
 if(scen.key!==key){const c=document.createElement('canvas');c.width=GV.w*GV.dpr;c.height=GV.h*GV.dpr;const x=c.getContext('2d');x.scale(GV.dpr,GV.dpr);paintScenery(x,ch,ci,GV.w,GV.h);scen={key,c};}
 ctx.drawImage(scen.c,0,0,GV.w,GV.h);
 for(let i=0;i<4;i++){const sp=7+i*4;const x=((gT*sp+i*280)%(GV.w+260))-130;cloud(ctx,x,30+i*GV.h*.09,.6+i*.15,ci>=8?'rgba(255,255,255,.18)':'rgba(255,255,255,.7)');}
}
function paintScenery(x,ch,ci,w,h){
 const night=ci>=8,R=mulberry(ci*17+3);
 const sky=x.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,night?shade(ch.bg,-.45):shade(ch.bg,.72));sky.addColorStop(.55,night?shade(ch.bg,-.05):shade(ch.bg,.5));sky.addColorStop(1,shade(ch.bg,.1));
 x.fillStyle=sky;x.fillRect(0,0,w,h);
 const sx=w*.84,sy=h*.12,sg=x.createRadialGradient(sx,sy,0,sx,sy,Math.max(w,h)*.35);
 sg.addColorStop(0,'rgba(255,250,215,.95)');sg.addColorStop(.08,night?'rgba(255,250,215,.5)':'rgba(255,236,160,.6)');sg.addColorStop(1,'rgba(255,236,160,0)');x.fillStyle=sg;x.fillRect(0,0,w,h);
 if(night){x.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<90;i++){x.beginPath();x.arc(R()*w,R()*h*.55,R()*1.3+.3,0,7);x.fill();}}
 for(let L=0;L<4;L++){
  const base=h*(.42+L*.15),f1=.004+R()*.004,f2=.011+R()*.006,p=R()*6,amp=h*(.04+R()*.03);
  const yAt=X=>base+Math.sin(X*f1+p)*amp+Math.sin(X*f2+p*2)*amp*.4;
  x.fillStyle=shade(ch.bg,night?-.1-L*.15:.38-L*.2);x.beginPath();x.moveTo(0,h);for(let X=0;X<=w+8;X+=8)x.lineTo(X,yAt(X));x.lineTo(w,h);x.closePath();x.fill();
  if(L>=1){x.fillStyle=shade(ch.bg,night?-.25-L*.15:.12-L*.22);for(let i=0;i<14;i++){const X=R()*w,Y=yAt(X),s=(3+L*3)*(.7+R()*.6);x.beginPath();if(ci===5||ci===7){x.moveTo(X-s,Y+2);x.lineTo(X,Y-s*2.8);x.lineTo(X+s,Y+2);}else{x.arc(X,Y-s*.5,s,0,7);}x.fill();}}
  if(night&&L===1){for(let i=0;i<10;i++){const X=R()*w,Y=yAt(X);x.fillStyle='rgba(255,220,120,.85)';x.fillRect(X,Y-6,3,3);}}
 }
 const v=x.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.22)');x.fillStyle=v;x.fillRect(0,0,w,h);
}
function burst(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=80+Math.random()*160;GV.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,life:.4+Math.random()*.3,col,s:3+Math.random()*4});}}
function cellAt(e){const r=gcv.getBoundingClientRect();const x=e.clientX-r.left-GV.ox,y=e.clientY-r.top-GV.oy;const c=Math.floor(x/GV.S),rr=Math.floor(y/GV.S);if(!game||c<0||rr<0||c>=game.B.W||rr>=game.B.H)return null;return{r:rr,c};}
gcv.addEventListener('pointerdown',e=>{if(!game||game.busy||game.over)return;const cell=cellAt(e);if(!cell)return;gcv.setPointerCapture(e.pointerId);game.down={...cell,x:e.clientX,y:e.clientY,moved:false};});
gcv.addEventListener('pointermove',e=>{const d=game&&game.down;if(!d||d.moved||game.busy)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.max(Math.abs(dx),Math.abs(dy))<GV.S*.35)return;d.moved=true;const t=Math.abs(dx)>Math.abs(dy)?{r:d.r,c:d.c+Math.sign(dx)}:{r:d.r+Math.sign(dy),c:d.c};game.sel=null;tryMove({r:d.r,c:d.c},t);});
gcv.addEventListener('pointerup',e=>{const d=game&&game.down;if(!d)return;game.down=null;if(d.moved||game.busy)return;const s=game.sel;if(s&&Math.abs(s.r-d.r)+Math.abs(s.c-d.c)===1){game.sel=null;tryMove(s,{r:d.r,c:d.c});}else if(s&&s.r===d.r&&s.c===d.c)game.sel=null;else game.sel=game.B.movable(d.r,d.c)?{r:d.r,c:d.c}:null;});
async function tryMove(a,b){
 const B=game.B;if(!B.inb(b.r,b.c))return;
 if(!B.movable(a.r,a.c)||!B.movable(b.r,b.c)){if(B.inb(a.r,a.c)&&B.chain[a.r][a.c])toast('Фигура скована цепью');return;}
 game.busy=true;game.idle=0;game.hint=null;
 const ok=await B.doMove(a,b,uiWait);
 if(ok){game.moved=true;await afterMove();}
 if(game)game.busy=false;
}
async function afterMove(){
 const B=game.B;renderHud();
 if(B.done()){if(B.nextStage()){renderHud();banner('Этап '+(B.stage+1)+' · +'+game.L.bonus+' ходов');return;}return winLevel();}
 if(B.moves<=0)return outOfMoves();
 if(!B.hasMove()){banner('Перемешиваем');await new Promise(r=>setTimeout(r,500));B.shuffle();await B.cascade(null,uiWait);if(B.done())return afterMove();}
}
const CHEST=`<svg class="chest" viewBox="0 0 120 100" width="140" height="117"><ellipse cx="60" cy="93" rx="46" ry="6" fill="rgba(0,0,0,.18)"/><ellipse cx="60" cy="50" rx="40" ry="10" fill="#FFE07A"/><rect x="16" y="48" width="88" height="42" rx="6" fill="#B06A2C"/><path d="M16 60h88M16 74h88" stroke="#8A4F1E" stroke-width="2"/><rect x="16" y="48" width="88" height="42" rx="6" fill="none" stroke="#6B3A12" stroke-width="3"/><rect x="28" y="48" width="9" height="42" fill="#F2B632" stroke="#B07A12" stroke-width="1.5"/><rect x="83" y="48" width="9" height="42" fill="#F2B632" stroke="#B07A12" stroke-width="1.5"/><rect x="51" y="54" width="18" height="20" rx="3" fill="#FFD25A" stroke="#B07A12" stroke-width="2"/><path d="M60 60v8" stroke="#6B3A12" stroke-width="3" stroke-linecap="round"/><g class="lid"><path d="M14 50V34C14 18 34 10 60 10s46 8 46 24v16z" fill="#C47A34" stroke="#6B3A12" stroke-width="3"/><path d="M20 26c8-8 22-11 40-11" stroke="rgba(255,255,255,.35)" stroke-width="3" fill="none"/><path d="M28 50V19h9v31zM83 50V19h9v31z" fill="#F2B632" stroke="#B07A12" stroke-width="1.5"/></g></svg>`;
function winLevel(){
 const g=game;g.over=true;const n=g.n,L=g.L,first=n===S.maxLevel+1;
 let coins=first?40+L.ch*8+g.B.moves*8:12+g.B.moves*2,mat=first?3+Math.floor(L.ch/2):0,gems=0,res=null;
 if(first){S.maxLevel=n;if(n%25===0){coins+=200;gems+=5;}if(n%100===0){coins+=800;gems+=20;}res=awardStar();}
 S.st.wins++;addCoins(coins);S.mat+=mat;S.gems+=gems;
 if(S.tut===3)S.tut=4;
 save();haptic('win');banner('Победа!');
 for(let i=0;i<6;i++)setTimeout(()=>burst(GV.w*Math.random(),GV.h*.3,['#F2B632','#D9534F','#6CC06A','#6BB7E8'][i%4],16),i*120);
 let starHtml='';
 if(res&&res.id){const full=res.stars>=res.need;starHtml=`<div class="card" style="display:flex;gap:12px;align-items:center"><img src="${thumb(res.id,Math.max(1,S.b[res.id].lvl),64)}" width="64" height="64" alt=""><div style="flex:1;min-width:0"><div style="font-weight:800">${IC.star} +1 звезда · ${BK[res.id].n}</div><div class="bar" style="margin:6px 0"><i style="width:${res.stars/res.need*100}%"></i></div><div class="muted" style="font-weight:800;font-size:14px">${res.stars} / ${res.need} · ${STAGEN[stageOf(res.id,S.b[res.id])]}</div></div></div>${full?`<div class="card" style="background:#E3F4D8;border-color:#8CC97A;font-weight:800">Звёзды собраны! Оплатите ${S.b[res.id].lvl?'улучшение':'строительство'} в посёлке.</div>`:''}`;}
 else if(res&&res.reserve)starHtml=`<div class="card" style="font-weight:700">${IC.star} +1 звезда в запас. Выберите проект на вкладке «Стройка».</div>`;
 else starHtml=`<div class="card muted" style="font-weight:700">Повторная победа: звезда не начисляется.</div>`;
 const next=Math.min(1000,S.maxLevel+1);
 setTimeout(()=>{$('#modal').dataset.lock=1;openModal(`<div class="ribbon">Победа!</div><div class="chestwrap"><div class="rays"></div>${CHEST}<div class="coins">${Array.from({length:9},(_,i)=>`<i style="--x:${(i-4)*16}px;--d:${.45+i*.06}s"></i>`).join('')}</div></div><div class="muted" style="font-weight:800;text-align:center">Уровень ${n}${n%25===0&&first?' · награда за этап главы':''}</div><div class="rwds">${rwHtml({c:coins,m:mat,g:gems})}</div>${starHtml}
  <div class="acts"><button class="btn ghost" onclick="endGame('village')">В посёлок</button>${S.maxLevel<1000?`<button class="btn green" onclick="endGame('levels');levelPreview(${next})">Уровень ${next}</button>`:''}</div>`);},700);
}
function outOfMoves(){
 const g=game;g.over=true;
 $('#modal').dataset.lock=1;
 const left=g.B.goals.filter(x=>x.left>0);
 openModal(`<h2>Ходы закончились</h2><div>Осталось выполнить:</div><div class="rwds">${left.map(x=>`<span><img src="${goalIcon(x,32)}" width="32" height="32" alt="">${x.left}</span>`).join('')}</div>
  <div class="acts"><button class="btn red" onclick="giveUp()">Сдаться ${IC.heart}−1</button><button class="btn blue" ${S.gems<12?'disabled':''} onclick="buyMoves()">+5 ходов за 12 ${IC.gem}</button></div>`);
}
function buyMoves(){if(S.gems<12)return;S.gems-=12;game.B.moves+=5;game.over=false;save();delete $('#modal').dataset.lock;closeModal();renderHud();refresh();}
function giveUp(){haptic('lose');loseLife();S.st.losses++;save();endGame('levels');toast('Жизнь потрачена. Осталось: '+S.lives);}
function endGame(t){delete $('#modal').dataset.lock;closeModal();game=null;show(t);}
$('#gBack').onclick=()=>{if(!game)return;if(game.over)return;if(!game.moved){endGame('levels');return;}openModal(`<h2>Выйти с уровня?</h2><p style="margin:0">Уровень будет засчитан как поражение: вы потеряете одну жизнь.</p><div class="acts"><button class="btn ghost" onclick="closeModal()">Продолжить игру</button><button class="btn red" onclick="giveUp()">Выйти ${IC.heart}−1</button></div>`);};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){regen();refresh();}else{try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){}}});

// ===== BOOT =====
if(TG){try{TG.ready();TG.expand();TG.disableVerticalSwipes&&TG.disableVerticalSwipes();TG.setHeaderColor&&TG.setHeaderColor('#FFF7DD');TG.setBackgroundColor&&TG.setBackgroundColor('#A9DBF0');TG.BackButton&&TG.BackButton.onClick(()=>{if(!$('#modal').hidden&&!$('#modal').dataset.lock){closeModal();return;}$('#gBack').click();});}catch(e){}
 cloudLoad(c=>{if(c&&c.created&&(c.savedAt||0)>(S.savedAt||0)){const d=defaultState();for(const k in d)if(!(k in c))c[k]=d[k];for(const b of BUILD)if(!c.b[b.id])c.b[b.id]=d.b[b.id];S=c;try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){}thumbCache.clear();initWalkers();refresh();$('#spNote').textContent='С возвращением в «'+S.name+'»';}});}
initWalkers();
show('village');
$('#spNote').textContent=S.created?'С возвращением в «'+S.name+'»':'Головоломки «три в ряд» и свой посёлок';
$('#spGo').onclick=()=>{const sp=$('#splash');sp.style.opacity=0;setTimeout(()=>sp.hidden=true,450);if(!S.created){startIntro();return;}let c=0,m=0;for(const d of BUILD){const p=pending(d.id);c+=p.c;m+=p.m;}if(c>20||m>3)setTimeout(()=>toast('Пока вас не было, посёлок заработал '+c+' монет'+(m?' и '+m+' материалов':'')+'. Нажмите «Собрать доход».'),600);}
