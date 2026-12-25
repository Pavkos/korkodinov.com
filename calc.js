/* Калькуляторы. Формулы и вёрстка общие для браузера и для сборки, поэтому страница с цифрами видна и без скриптов */
(function(root){
const S='\u00a0', R='\u20bd', T='\u20b8';
let cur=R;                                   // рубли или тенге, меняет только знак и пример
const fmt=n=>{ n=Math.round(n); return (n<0?'\u2212':'')+String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g,S); };
const dec=(n,k=1)=>String(+n.toFixed(k)).replace('.',',').replace('-','\u2212');
const mon=n=>fmt(n)+S+cur;
const mln=n=>Math.abs(n)>=1e6?dec(n/1e6,2)+S+'млн'+S+cur:mon(n);
const pct=(n,k=1)=>dec(n*100,k)+S+'%';
const pl=(n,a,b,c)=>{ n=Math.abs(Math.round(n))%100; const d=n%10; return n>10&&n<20?c:d===1?a:d>1&&d<5?b:c; };
const cnt=(n,a,b,c)=>fmt(n)+S+pl(n,a,b,c);
const up=x=>Math.ceil(x-1e-9);

/* ---------- 1. план по выручке */
const plan=v=>{ const all=up(v.rev/v.chk), ads=up(v.rev*(1-v.own/100)/v.chk), leads=up(ads/(v.cr/100)), bud=leads*v.cpl; return {all,ads,leads,bud}; };
/* ---------- 2. окупаемость ученика */
const unit=v=>{ const rev=v.chk*v.n, back=rev*v.ret/100, net=rev-back, bank=net*v.ins/100*v.fee/100, teach=v.cost*v.n, mgr=net*v.mgr/100, tax=net*v.tax/100;
  const left=net-bank-teach-mgr-tax, cac=v.cpl/(v.cr/100); return {rev,back,bank,teach,mgr,tax,left,cac,win:left-cac,max:left*v.cr/100}; };
/* ---------- 3. менеджеры */
const team=v=>{ const h=v.leads*v.min/60, cap=v.hrs*v.days, n=Math.max(1,up(h/cap)), pay=v.leads*v.cr/100, rev=pay*v.chk, fund=n*v.base+rev*v.pct/100; return {h,cap,n,pay,rev,fund,lost:v.leads*v.late/100*v.cr/100*.5*v.chk}; };
/* ---------- 4. директор: шкала НДФЛ и взносы 2027 года */
const NDFL=[[2.4e6,.13],[5e6,.15],[20e6,.18],[50e6,.2],[Infinity,.22]], CAP=3311000;
const tax=g=>{ let t=0,p=0; for(const [lim,r] of NDFL){ if(g>p) t+=(Math.min(g,lim)-p)*r; p=lim; } return t; };
const gross=net=>{ let a=net,b=net*1.4; for(let i=0;i<80;i++){ const m=(a+b)/2; m-tax(m)<net?a=m:b=m; } return b; };
const boss=v=>{ const g=gross(v.net*12), nd=tax(g), fee=Math.min(g,CAP)*.3+Math.max(0,g-CAP)*.151+g*.002, hire=g*v.hire/100, year=g+fee; return {g,nd,fee,hire,year,first:year+hire,part:v.part*12}; };
/* ---------- 5. рутина: часы в месяц у «Ментики», от и до */
const JOBS=[['an','Свести расходы на рекламу с оплатами',40,80],['da','Собрать утренний отчёт по продажам',40,40],['br','Перенести переписку из Telegram в CRM',16,32],['wa','Проверить базу перед рассылкой в WhatsApp',6,12],
 ['se','Ответить на одинаковые вопросы: цена, старт, рассрочка',5,9],['le','Посчитать зарплату отдела продаж',3,5],['so','Перенести заявки из соцсетей в CRM',2,4],['pa','Выдать чеки по рассрочке',2,3],['va','Ответить кандидатам на вакансию',1,2]];

const F=(id,t,u,min,max,def,o={})=>({id,t,u,min,max,def,...o});
const C={
plan:{ name:'План по выручке', fields:[
  F('rev','План по выручке в месяц','₽',1e5,1e8,3e6,{log:1,kz:15e6}), F('chk','Средний чек','₽',1e3,1e6,6e4,{log:1,kz:3e5}),
  F('cr','Сколько заявок покупают','%',1,60,15,{step:.5,hint:'В моей лекции: в среднем 15 %, по каналам от 5 до 30 %'}),
  F('cpl','Сколько стоит заявка','₽',50,3e4,2e3,{log:1,kz:8e3,hint:'На рынке онлайн-школ в 2026 году 1500–4000 ₽'}),
  F('own','Выручка без рекламы','%',0,90,20,{step:1,hint:'Повторные покупки, своя база, рекомендации'})],
 run(v){ const r=plan(v), f=x=>plan({...v,...x}).bud, L=[];
  const cr=Math.min(60,v.cr+5); if(cr>v.cr) L.push([`Продавать лучше: ${dec(cr)}${S}% вместо ${dec(v.cr)}${S}%`,r.bud-f({cr})]);
  L.push([`Заявка дешевле на 20${S}%`,r.bud-f({cpl:v.cpl*.8})],[`Чек выше на 10${S}%`,r.bud-f({chk:v.chk*1.1})]);
  if(v.own<=80) L.push([`Ещё 10${S}% выручки без рекламы`,r.bud-f({own:v.own+10})]);
  L.sort((a,b)=>b[1]-a[1]);
  return {lab:'Нужно с рекламы',big:fmt(r.leads),unit:pl(r.leads,'заявка','заявки','заявок')+' в'+S+'месяц',sub:`Это ${cnt(Math.max(1,r.leads/30),'заявка','заявки','заявок')} в${S}день`,
   mini:[cnt(r.leads,'заявка','заявки','заявок'),mln(r.bud)+' на'+S+'рекламу'],
   rows:[['Всего оплат в'+S+'месяц',fmt(r.all)],['Из них с'+S+'рекламы',fmt(r.ads)],['Бюджет на'+S+'рекламу',mon(r.bud),1],['Один покупатель обходится в',mon(r.bud/r.ads)],['Реклама заберёт из'+S+'выручки',pct(r.bud/v.rev)]],
   lev:{t:'Что сильнее сократит бюджет',L:L.map(([t,d])=>[t,(d>0?'\u2212':'')+mln(Math.max(0,d)),Math.max(0,d)])},
   msg:`Посчитал план: ${mln(v.rev)} в месяц при чеке ${mon(v.chk)}. Нужно ${cnt(r.leads,'заявка','заявки','заявок')} и ${mln(r.bud)} на рекламу.`}; }},

unit:{ name:'Окупаемость ученика', fields:[
  F('chk','Средний чек','₽',1e3,1e6,6e4,{log:1,kz:3e5}), F('n','Сколько раз покупает один ученик','',1,10,1.2,{step:.1,hint:'Первый курс и всё, что он купил потом'}),
  F('cost','Обучение одного ученика','₽',0,3e5,12e3,{pow:1,kz:6e4,hint:'Преподаватели, кураторы, платформа на один курс'}),
  F('cpl','Сколько стоит заявка','₽',50,3e4,2e3,{log:1,kz:8e3}), F('cr','Сколько заявок покупают','%',1,60,15,{step:.5}),
  F('ins','Покупают в рассрочку','%',0,100,80,{more:1,step:1,hint:'В моей лекции 2022 года: четверо из пяти'}), F('fee','Банк берёт за рассрочку','%',0,30,8,{more:1,step:.5}),
  F('ret','Возвраты','%',0,50,5,{more:1,step:.5}), F('mgr','Процент менеджера','%',0,30,5,{more:1,step:.5}), F('tax','Налог с выручки','%',0,30,6,{more:1,step:.5})], more:'Банк, возвраты, менеджер, налог',
 run(v){ const r=unit(v), f=x=>unit({...v,...x}).win-r.win, ok=r.win>=0, L=[];
  const cr=Math.min(60,v.cr+5); if(cr>v.cr) L.push([`Продавать лучше: ${dec(cr)}${S}% вместо ${dec(v.cr)}${S}%`,f({cr})]);
  L.push([`Заявка дешевле на 20${S}%`,f({cpl:v.cpl*.8})],[`Чек выше на 10${S}%`,f({chk:v.chk*1.1})]); if(v.n<9.7) L.push([`Чаще покупают снова: ${dec(v.n+.3)} вместо ${dec(v.n)}`,f({n:v.n+.3})]);
  L.sort((a,b)=>b[1]-a[1]);
  const P=[['Обучение',r.teach,'kb'],['Банк, возвраты, налог',r.back+r.bank+r.tax,'ks'],['Менеджер',r.mgr,'km'],['Реклама',r.cac,'kp'],['Остаётся',Math.max(0,r.win),'ky']];
  return {lab:ok?'С'+S+'одного ученика остаётся':'Каждый ученик забирает',big:fmt(Math.abs(r.win))+S+cur,unit:'',sub:ok?'после рекламы, обучения, комиссий и'+S+'налога':'сверх того, что заплатил сам',bad:!ok,
   mini:[(ok?'Остаётся ':'Минус ')+mon(Math.abs(r.win)),'с'+S+'ученика'],
   rows:[['Ученик приносит за'+S+'всё время',mon(r.rev)],['Остаётся до'+S+'рекламы',mon(r.left)],['Один покупатель обходится в',mon(r.cac)],['Заявка окупается, пока стоит меньше',r.max>0?mon(r.max):'не'+S+'окупается',1]],
   pie:{t:'Куда уходят деньги ученика',P:P.map(([t,x,c])=>[t,x,c,mon(x),pct(x/Math.max(r.rev,r.rev-r.win),0)])},
   note:ok?'Из'+S+'этих денег ещё платят команде и'+S+'за'+S+'сервисы.':'',
   lev:{t:'Что добавит больше',L:L.map(([t,d])=>[t,(d>0?'+':'')+mon(Math.max(0,d)),Math.max(0,d)])},
   msg:`Посчитал окупаемость: чек ${mon(v.chk)}, ${ok?'с одного ученика остаётся':'каждый ученик забирает'} ${mon(Math.abs(r.win))}, предельная цена заявки ${r.max>0?mon(r.max):'ниже нуля'}.`}; }},

team:{ name:'Сколько нужно менеджеров', fields:[
  F('leads','Заявок в'+S+'месяц','',10,2e4,600,{log:1}), F('min','Минут на'+S+'одну заявку','мин',3,180,35,{step:1,hint:'Все звонки, сообщения и записи в CRM'}),
  F('hrs','Часов в'+S+'день на'+S+'заявки','ч',1,8,5,{step:.5,hint:'Без планёрок, обучения и перерывов'}),
  F('cr','Сколько заявок покупают','%',1,60,15,{step:.5}), F('chk','Средний чек','₽',1e3,1e6,6e4,{log:1,kz:3e5}), F('late','Ждут звонка до'+S+'завтра','%',0,100,20,{step:1}),
  F('days','Рабочих дней в'+S+'месяце','',15,31,21,{more:1,step:1}), F('base','Оклад менеджера','₽',0,1e6,5e4,{more:1,pow:1,kz:25e4}), F('pct','Процент с'+S+'продаж','%',0,30,5,{more:1,step:.5})], more:'График и зарплата',
 run(v){ const r=team(v), per=v.leads/r.n, near=[r.n-1,r.n,r.n+1].filter(n=>n>0).map(n=>[n,r.h/(n*r.cap)]), top=Math.max(...near.map(x=>x[1]));
  return {lab:'Нужно',big:fmt(r.n),unit:pl(r.n,'менеджер','менеджера','менеджеров'),sub:`На${S}каждого ${cnt(per,'заявка','заявки','заявок')} в${S}месяц, ${cnt(Math.max(1,per/v.days),'новая','новые','новых')} в${S}день`,
   mini:[cnt(r.n,'менеджер','менеджера','менеджеров'),'план'+S+mln(r.rev/r.n)],
   rows:[['Работы с'+S+'заявками',cnt(r.h,'час','часа','часов')+' в'+S+'месяц'],['План на'+S+'менеджера',cnt(r.pay/r.n,'оплата','оплаты','оплат')+', '+mln(r.rev/r.n)],['Зарплата отдела',mon(r.fund)],['Зарплата заберёт из'+S+'выручки',pct(r.fund/Math.max(1,r.rev))],['Звонок завтра стоит в'+S+'месяц',mon(r.lost),1]],
   bars:{t:'Загрузка, если менеджеров будет',B:near.map(([n,l])=>[cnt(n,'менеджер','менеджера','менеджеров')+(l>1?', не'+S+'успеют':''),pct(l,0),l/top,l>1?'kp':n===r.n?'ky':'ks'])},
   note:v.late>0?`Если на${S}следующий день покупают вдвое реже, как у${S}нас после вебинаров, ${cnt(v.leads*v.late/100,'заявка','заявки','заявок')} без звонка обходятся в${S}${mon(r.lost)}.`:'',
   msg:`Посчитал отдел продаж: ${cnt(v.leads,'заявка','заявки','заявок')} в месяц, нужно ${cnt(r.n,'менеджер','менеджера','менеджеров')}, план каждого ${mln(r.rev/r.n)}.`}; }},

boss:{ name:'Директор в штат или парт-тайм', rub:1, fields:[
  F('net','Зарплата директора на'+S+'руки','₽',8e4,2e6,3e5,{log:1,hint:'В декабре 2026 на hh.ru предлагали 250–350 тысяч'}), F('hire','Подбор, от'+S+'годового дохода','%',0,35,18,{step:1,hint:'Ноль, если ищете сами'}),
  F('part','Парт-тайм в'+S+'месяц','₽',3e4,1e6,25e4,{log:1,hint:'Публичные цены: 150–400 тысяч за 10–20 часов в неделю'})],
 run(v){ const r=boss(v), m=Math.max(r.first,r.part), B=[['Штат, первый год',r.first,'kp'],['Штат, второй год',r.year,'ks'],['Парт-тайм, год',r.part,'ky']];
  const d=r.first-r.part;
  return {lab:'Директор в'+S+'штате за'+S+'первый год',big:mln(r.first),unit:'',sub:`${mon(r.first/12)} в${S}месяц вместе с${S}подбором`,
   mini:['Штат'+S+mln(r.first),'парт-тайм'+S+mln(r.part)],
   rows:[['На'+S+'руки за'+S+'год',mon(v.net*12)],['НДФЛ',mon(r.nd)],['Страховые взносы',mon(r.fee)],['Подбор',mon(r.hire)],['Второй год, без подбора',mon(r.year),1]],
   bars:{t:'Сколько стоит год',B:B.map(([t,x,c])=>[t,mln(x),x/m,c])},
   note:d>0?`Парт-тайм в${S}первый год дешевле на${S}${mln(d)}.`:`Парт-тайм в${S}первый год дороже на${S}${mln(-d)}: за${S}эти деньги берите человека на${S}полный день.`,
   msg:`Посчитал директора по маркетингу: в штате ${mln(r.first)} за первый год, парт-тайм ${mln(r.part)}.`}; }},

hours:{ name:'Сколько рутины отдать программам', jobs:JOBS, fields:[F('rate','Час работы сотрудника','₽',100,1e4,700,{log:1,kz:3500,hint:'Зарплата с налогами, поделённая на 168 часов'})],
 run(v){ const J=JOBS.filter(j=>v[j[0]]), a=J.reduce((s,j)=>s+j[2],0), b=J.reduce((s,j)=>s+j[3],0), h=a===b?fmt(a):fmt(a)+'\u2013'+fmt(b);
  return {lab:'Вернётся в'+S+'месяц',big:h,unit:pl(b,'час','часа','часов'),sub:a?`Это ${dec(a/8,0)===dec(b/8,0)?dec(b/8,0):dec(a/8,0)+'\u2013'+dec(b/8,0)}${S}${pl(b/8,'рабочий день','рабочих дня','рабочих дней')}`:'Отметьте, что у'+S+'вас делают руками',
   mini:[h+S+pl(b,'час','часа','часов'),'в'+S+'месяц'],
   rows:[['В'+S+'деньгах за'+S+'месяц',a?(a===b?mon(a*v.rate):fmt(a*v.rate)+'\u2013'+mon(b*v.rate)):mon(0),1],['За'+S+'год',a?(a===b?cnt(a*12,'час','часа','часов'):fmt(a*12)+'\u2013'+cnt(b*12,'час','часа','часов')):'0'+S+'часов']],
   bars:J.length?{t:'С чего начать',B:[...J].sort((x,y)=>y[2]+y[3]-x[2]-x[3]).slice(0,3).map(j=>[j[1],(j[2]===j[3]?j[2]:j[2]+'\u2013'+j[3])+S+'ч',j[3]/Math.max(...J.map(q=>q[3])),'kb'])}:null,
   note:'Часы из'+S+'нашей практики в'+S+'«Ментике», у'+S+'неё больше 4500'+S+'клиентов. У'+S+'маленькой школы будет меньше.',
   msg:a?`Посчитал рутину: ${h} ${pl(b,'час','часа','часов')} в месяц. Хочу отдать программам: ${J.map(j=>j[1].charAt(0).toLowerCase()+j[1].slice(1)).join('; ')}.`:'Хочу разобраться, какую рутину отдать программам.'}; }}
};

const defs=k=>{ const v={}; C[k].fields.forEach(f=>v[f.id]=cur===T&&f.kz!=null?f.kz:f.def); (C[k].jobs||[]).forEach(j=>v[j[0]]=true); return v; };
const run=(k,v)=>C[k].run(v);

/* ---------- вёрстка */
const dela=t=>t.replace(/[\u20bd\u20b8]/g,'<i class="rub">$&</i>').replace(/[\u2212\u2013]/g,'<i class="mi"><span class="sr">$&</span></i>'); // этих знаков нет в шрифте заголовков
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const show=(f,x)=>f.step&&f.step<1?dec(x,1):fmt(x);
const pos=(f,x)=>f.log?1000*Math.log(x/f.min)/Math.log(f.max/f.min):f.pow?1000*Math.sqrt((x-f.min)/(f.max-f.min)):x;
const nice=x=>{ if(x<10) return Math.round(x); const p=Math.pow(10,Math.floor(Math.log10(x))-1); return Math.round(x/p)*p; };
const back=(f,p)=>f.log?nice(f.min*Math.pow(f.max/f.min,p/1000)):f.pow?nice(f.min+(f.max-f.min)*(p/1000)**2):p;
const field=(k,f,v)=>{ const id=k+'-'+f.id, w=f.log||f.pow, u=f.u==='₽'?`<i class="cu">${cur}</i>`:f.u?`<i>${f.u}</i>`:'';
  return `<div class="cf"><label for="${id}">${e(f.t)}</label><span class="ci"><input id="${id}" data-f="${f.id}" type="text" inputmode="decimal" autocomplete="off" value="${show(f,v)}">${u}</span><input class="rg" id="${id}-r" data-r="${f.id}" type="range" aria-label="${e(f.t)}" min="${w?0:f.min}" max="${w?1000:f.max}" step="${w?1:f.step||1}" value="${pos(f,v).toFixed(w?0:2)}">${f.hint?`<small>${e(f.hint)}</small>`:''}</div>`; };
const form=(k,v)=>{ const c=C[k], a=c.fields.filter(f=>!f.more), b=c.fields.filter(f=>f.more);
  const cu=c.rub?'':`<div class="cc" role="group" aria-label="Валюта">${[R,T].map(x=>`<button type="button" data-cur="${x}" aria-pressed="${x===cur}" aria-label="${x===R?'Рубли':'Тенге'}">${x}</button>`).join('')}</div>`;
  return (c.jobs?'':cu)+(c.jobs?`<div class="cj" role="group" aria-label="Что делают руками">${c.jobs.map(j=>`<label><input type="checkbox" id="${k}-${j[0]}" data-j="${j[0]}"${v[j[0]]?' checked':''}><span>${e(j[1])}</span><b>${j[2]===j[3]?j[2]:j[2]+'\u2013'+j[3]}${S}ч</b></label>`).join('')}</div>`:'')+(c.jobs?`<div class="cw">${cu}`:'')+a.map(f=>field(k,f,v[f.id])).join('')+(c.jobs?'</div>':'')+(b.length?`<details class="cm"><summary>${e(c.more)}</summary>${b.map(f=>field(k,f,v[f.id])).join('')}</details>`:''); };
const res=(k,v)=>{ const r=run(k,v), m=r.lev?Math.max(1,...r.lev.L.map(x=>x[2])):1;
  return `<div class="ro${r.bad?' bad':''}"><p class="rl">${r.lab}</p><p class="rn"><b style="--l:${r.big.length}">${dela(r.big)}</b>${r.unit?` <span>${r.unit}</span>`:''}</p>${r.sub?`<p class="rs">${r.sub}</p>`:''}</div>
<dl class="rr">${r.rows.map(x=>`<div${x[2]?' class="k"':''}><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>${r.note?`<p class="rt">${r.note}</p>`:''}${
 r.pie?`<div class="rp"><p class="rq">${r.pie.t}</p><div class="sb">${r.pie.P.filter(p=>p[1]>0).map(p=>`<i class="${p[2]}" style="flex-grow:${Math.max(p[1],1).toFixed(0)}"></i>`).join('')}</div><ul>${r.pie.P.map(p=>`<li><i class="${p[2]}"></i>${p[0]}<b>${p[3]}</b></li>`).join('')}</ul></div>`:''}${
 r.bars?`<div class="rp"><p class="rq">${r.bars.t}</p><ul class="hb">${r.bars.B.map(b=>`<li><span><em>${b[0]}</em><b>${b[1]}</b></span><i class="${b[3]}" style="width:${(b[2]*100).toFixed(1)}%"></i></li>`).join('')}</ul></div>`:''}${
 r.lev?`<div class="rp"><p class="rq">${r.lev.t}</p><ul class="hb">${r.lev.L.map(x=>`<li><span><em>${x[0]}</em><b>${x[1]}</b></span><i class="ky" style="width:${(x[2]/m*100).toFixed(1)}%"></i></li>`).join('')}</ul></div>`:''}`; };
const mini=(k,v)=>{ const r=run(k,v); return `<b>${r.mini[0]}</b><span>${r.mini[1]}</span>`; };
const text=(k,v)=>`Паша, здравствуйте! ${run(k,v).msg} ${k==='hours'?'Давайте обсудим':'Хочу обсудить'}.`;

const API={C,defs,run,form,res,mini,text,plan,unit,team,boss,tax,gross,setCur:c=>{cur=c}};
if(typeof module!=='undefined'&&module.exports){ module.exports=API; return; }
root.CALC=API;

/* ---------- страница */
const ascii=s=>s.replace(/\u00a0/g,' ').replace(/\u2011/g,'-');
const all=[...document.querySelectorAll('.calc')].map(box=>{
  const k=box.dataset.c, c=C[k], out=box.querySelector('.cres'), frm=box.querySelector('.cform'), bar=box.querySelector('.mini'), send=box.querySelector('.csend'), copy=box.querySelector('.ccopy');
  let v=defs(k), touched=false;
  const F=id=>c.fields.find(f=>f.id===id);
  let say; const draw=()=>{ out.innerHTML=res(k,v); bar.innerHTML=mini(k,v); clearTimeout(say); if(touched) say=setTimeout(()=>{ const r=run(k,v); box.querySelector('.sr').textContent=r.lab+' '+r.big+' '+r.unit; },900); send.href='https://t.me/korkodinov?text='+encodeURIComponent(ascii(text(k,v))); };
  const paint=()=>{ const open=frm.querySelector('details')?.open; frm.innerHTML=form(k,v); if(open) frm.querySelector('details').open=true; draw(); };
  const set=(id,x,from)=>{ const f=F(id); x=Math.min(f.max,Math.max(f.min,x)); v[id]=x; touched=true;
    const a=box.querySelector('#'+k+'-'+id), r=box.querySelector('#'+k+'-'+id+'-r'); if(from!=='t') a.value=show(f,x); if(from!=='r') r.value=pos(f,x); draw(); };
  frm.addEventListener('input',ev=>{ const t=ev.target;
    if(t.dataset.r) set(t.dataset.r,back(F(t.dataset.r),+t.value),'r');
    else if(t.dataset.f){ const x=parseFloat(t.value.replace(/[^\d.,]/g,'').replace(',','.')); if(isFinite(x)) set(t.dataset.f,x,'t'); }
    else if(t.dataset.j){ v[t.dataset.j]=t.checked; touched=true; draw(); } });
  frm.addEventListener('submit',ev=>ev.preventDefault());
  frm.addEventListener('change',ev=>{ const t=ev.target; if(t.dataset.f) t.value=show(F(t.dataset.f),v[t.dataset.f]); });
  frm.addEventListener('focusin',ev=>{ if(ev.target.dataset.f) ev.target.select?.(); });
  frm.addEventListener('click',ev=>{ const b=ev.target.closest('[data-cur]'); if(!b||b.dataset.cur===cur) return; const o=defs(k); cur=b.dataset.cur; const n=defs(k); c.fields.forEach(f=>{ if(v[f.id]===o[f.id]) v[f.id]=n[f.id]; }); paint(); all.forEach(x=>x!==me&&x.re(o)); });
  copy.addEventListener('click',async()=>{ const r=run(k,v), t=ascii([c.name,...c.fields.map(f=>f.t+': '+show(f,v[f.id])+(f.u?' '+(f.u==='₽'?cur:f.u):'')),'',r.lab+': '+r.big+(r.unit?' '+r.unit:''),...r.rows.map(x=>x[0]+': '+x[1]),'','korkodinov.com'].join('\n')); const was=copy.textContent;
    try{ await navigator.clipboard.writeText(t); copy.textContent='Скопировано'; }catch{ copy.textContent='Не получилось'; } setTimeout(()=>copy.textContent=was,1900); });
  // в LinkedIn письмо не подставить по ссылке, поэтому текст кладём в буфер
  const li=box.querySelector('.cli'), ln=box.querySelector('.ln');
  li?.addEventListener('click',()=>{ navigator.clipboard?.writeText(ascii(text(k,v))).then(()=>{ ln.textContent='Текст письма скопирован, вставьте его в\u00a0сообщение в\u00a0LinkedIn.'; },()=>{}); });
  // на телефоне итог едет за полями, пока сам блок с итогом не виден
  let inF=false,inR=false; const mark=()=>bar.classList.toggle('on',inF&&!inR);
  new IntersectionObserver(a=>{ inF=a[a.length-1].isIntersecting; mark(); },{rootMargin:'-30% 0px -12% 0px'}).observe(frm);
  new IntersectionObserver(a=>{ inR=a[a.length-1].isIntersecting; mark(); },{rootMargin:'0px 0px -20% 0px'}).observe(out);
  bar.addEventListener('click',()=>out.scrollIntoView({block:'center'}));
  const me={k,get:()=>touched?v:null,put:x=>{ if(!x) return; for(const i in v) if(typeof x[i]===typeof v[i]) v[i]=x[i]; touched=true; paint(); },re:()=>{ paint(); }};
  draw(); return me; });
API.state={get:()=>({cur,v:Object.fromEntries(all.map(a=>[a.k,a.get()]).filter(x=>x[1]))}),put:d=>{ if(!d) return; if(d.cur===T||d.cur===R) cur=d.cur; all.forEach(a=>d.v?.[a.k]?a.put(d.v[a.k]):a.re()); }};
})(typeof window!=='undefined'?window:globalThis);
