{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

/* в Claude весь сайт лежит в одном файле: страницы открываются по адресу #post-…, #guide-…, #calc-…, остальные ссылки листают главную.
   На korkodinov.com у каждой страницы свой адрес, и этот кусок ничего не делает */
const home=$('#home'), views=$$('.view'), title=document.title;
let from=null;
const route=(id,first)=>{
  if(!home) return;
  const [page,at]=(id||'').split('--'), v=page&&document.getElementById('v-'+page), el=id&&document.getElementById(id), was=home.hidden;
  if(v){
    if(!was&&!first) from={y:scrollY,id:v.dataset.back};
    const same=was&&!v.hidden;
    home.hidden=true; views.forEach(x=>x.hidden=x!==v);
    document.title=v.querySelector('h1').textContent+' | Паша Коркодинов';
    if(at&&el){ el.scrollIntoView({behavior:same?'smooth':'instant'}); return; }
    if(same) return;
    scrollTo({top:0,behavior:'instant'});
    if(!first) v.querySelector('h1').focus({preventScroll:true});
  }else{
    home.hidden=false; views.forEach(x=>x.hidden=true); document.title=title;
    if(!was) return;
    if(from&&(!id||id===from.id)) scrollTo({top:from.y,behavior:'instant'});
    else if(el) el.scrollIntoView({behavior:'instant'});
    else scrollTo({top:0,behavior:'instant'});
  }
};
const now=()=>location.hash.slice(1);
addEventListener('hashchange',()=>route(now()));
if(views.length) document.addEventListener('click',e=>{
  const a=e.target.closest?.('a[href^="#"]');
  if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
  e.preventDefault();
  const id=a.getAttribute('href').slice(1), was=home.hidden;
  try{ location.hash=id; }catch{}
  route(id);
  if(!was&&!home.hidden) document.getElementById(id)?.scrollIntoView();
});
route(now(),true);

/* меню на узком экране закрывается после выбора и по нажатию мимо */
const mn=$('#mn');
document.addEventListener('click',e=>{ if(mn.open&&(!mn.contains(e.target)||e.target.closest('a'))) mn.open=false; });
addEventListener('keydown',e=>{ if(e.key==='Escape') mn.open=false; });

/* на двух языках работает один и тот же код: слова берём по языку страницы, папку с картинками из data-root */
const R=document.documentElement.dataset.root||'', en=document.documentElement.lang==='en';
const W=en?{old:'The old website',now:'after',was:'before',showNew:'Show the new page',showOld:'Show the old website',and:' and\u00a0',hi:'Hi Pavel! ',any:'I’d like to\u00a0work together. ',ask:{part:'We\u00a0need a\u00a0part\u2011time marketing director. ',dir:'We’re looking for a\u00a0marketing or\u00a0commercial director. ',proj:'I\u00a0have a\u00a0project. ',advice:'I’d like some advice. '},topics:'Topics: ',topic:'Topic: ',when:'When could we\u00a0talk?',li:'Text copied. Paste it into your LinkedIn message.',copy:'Copy',done:'Copied',fail:'Select the text and copy\u00a0it'}
 :{old:'Старый сайт',now:'стало',was:'было',showNew:'Показать новый лендинг',showOld:'Показать старый сайт',and:' и\u00a0',hi:'Паша, здравствуйте! ',any:'Хочу поработать вместе. ',ask:{part:'Нужен маркетинг\u2011директор на\u00a0парт\u2011тайм. ',dir:'Ищем директора, по\u00a0маркетингу или коммерческого. ',proj:'Есть проект. ',advice:'Нужна консультация. '},topics:'Темы: ',topic:'Тема: ',when:'Когда удобно созвониться?',li:'Текст скопирован, вставьте его в\u00a0сообщение в\u00a0LinkedIn.',copy:'Скопировать',done:'Скопировано',fail:'Выделите текст и\u00a0скопируйте'};

const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ролики играют, только пока их видно */
const play=v=>{ v.muted=true; v.play?.().catch(()=>{}); };
if(!calm){
  const eye=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?play(e.target):e.target.pause()),{threshold:.35});
  $$('video[data-play]').forEach(v=>eye.observe(v));
}

if(home){
/* слайдер: четыре проекта 2026 года. Листается пальцем, стрелками и кнопками с названиями */
const ys=$('#ys'), sl=$$('.sl'), yt=$$('.yt button'), yp=$('#yp'), yx=$('#yx'), ytb=$('.yt'); let yi=0, aim=null, late;
const left=i=>sl[i].offsetLeft-sl[0].offsetLeft;
const mark=i=>{ yi=i; yt.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i))); yp.disabled=i===0; yx.disabled=i===sl.length-1;
  const b=yt[i]; ytb.scrollTo({left:b.offsetLeft-(ytb.clientWidth-b.offsetWidth)/2,behavior:calm?'instant':'smooth'}); };
const near=()=>{ const x=ys.scrollLeft; return x+ys.clientWidth>=ys.scrollWidth-6?sl.length-1:sl.reduce((m,_,i)=>Math.abs(left(i)-x)<Math.abs(left(m)-x)?i:m,0); };
const go=(i,how)=>{ aim=i=Math.max(0,Math.min(sl.length-1,i)); mark(i); ys.scrollTo({left:left(i),behavior:how||(calm?'instant':'smooth')}); clearTimeout(late); late=setTimeout(()=>{ aim=null; },900); };
ys.addEventListener('scroll',()=>{ if(aim===null){ const i=near(); if(i!==yi) mark(i); } },{passive:true});
ys.addEventListener('pointerdown',()=>{ aim=null; });
ys.addEventListener('keydown',e=>{ if(e.target!==ys) return; const d={ArrowRight:1,ArrowLeft:-1}[e.key]; if(d){ e.preventDefault(); go(yi+d); } });
yt.forEach((b,i)=>b.addEventListener('click',()=>go(i))); yp.addEventListener('click',()=>go(yi-1)); yx.addEventListener('click',()=>go(yi+1));

/* «Ментика»: строка выбирает дело, картинка показывает экран; экраны платформы сменяются сами, пока их не тронули */
const pf=$('#pf'), scr=pf.querySelector('img'), PIC=JSON.parse(pf.dataset.pics), deals=$$('.mr'), pt=$$('#pt button'), pn=$('#pn'); let pic=0, ownp=false, tick=0;
const show=(i,by)=>{ pic=(i+PIC.length)%PIC.length; const [r,n,alt,cap]=PIC[pic]; if(by) ownp=true;
  scr.src=R+'img/'+n+'.webp'; scr.alt=alt; pf.dataset.r=r;
  deals.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.r===r))); pt.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===pic)));
  $('#pt').hidden=r>0; pn.hidden=!r; pn.innerHTML=cap; };
deals.forEach(b=>b.addEventListener('click',()=>show(PIC.findIndex(p=>p[0]===+b.dataset.r),true)));
pt.forEach((b,k)=>b.addEventListener('click',()=>show(k,true)));
pf.addEventListener('click',()=>show(pic+1,true));
new IntersectionObserver(es=>{ clearInterval(tick); if(!es[es.length-1].isIntersecting) return; PIC.forEach(p=>{ new Image().src=R+'img/'+p[1]+'.webp'; }); if(!calm&&!ownp) tick=setInterval(()=>ownp?clearInterval(tick):show((pic+1)%pt.length),3600); },{threshold:.5}).observe(pf);

/* лендинги: ролик доиграл, включается следующий; наклейка показывает старый сайт */
const lv=$('#lv'), lo=$('#lo'), lw=$('#lw'), rows=$$('.lr'), stage=$('#lf'); let cur=0, was=false, seen=false, own=false;
const run=()=>{ if(!calm&&seen&&!was) play(lv); else lv.pause(); };
const land=(i,by)=>{
  const b=rows[cur=(i+rows.length)%rows.length], n=b.dataset.n; if(by) own=true;
  rows.forEach(r=>{ r.setAttribute('aria-pressed',String(r===b)); r.style.setProperty('--p',calm?1:0); });
  lv.poster=R+'img/pv-'+n+'.webp'; if(calm) lv.removeAttribute('src'); else lv.src=R+'video/'+n+'.mp4';
  before(was); run();
};
const before=on=>{ was=on; const b=rows[cur], n=b.dataset.n;
  if(on){ lo.src=R+'img/o-'+n+'.webp'; lo.alt=W.old; } lo.hidden=!on; lv.hidden=on;
  const t=lw.querySelector('img'); t.src=R+(on?'img/pv-':'img/ot-')+n+'.webp'; lw.querySelector('i').textContent=on?W.now:W.was;
  lw.setAttribute('aria-label',on?W.showNew:W.showOld);
  rows.forEach(r=>{ r.querySelector('.n').hidden=on; r.querySelector('.o').hidden=!on; });
  $('#ch').innerHTML=b.querySelector('b').innerHTML; $('#cd').innerHTML=b.querySelector(on?'.o':'.n').innerHTML; };
rows.forEach((r,i)=>r.addEventListener('click',()=>{ was=false; land(i,true); }));
stage.addEventListener('click',()=>{ was=false; land(cur+1,true); });
lw.addEventListener('click',()=>{ own=true; before(!was); run(); });
lv.addEventListener('timeupdate',()=>{ if(lv.duration) rows[cur].style.setProperty('--p',lv.currentTime/lv.duration); });
lv.addEventListener('ended',()=>{ if(own){ lv.currentTime=0; run(); } else land(cur+1); }); // выбрали сами, значит ролик повторяется
new IntersectionObserver(es=>{ seen=es[es.length-1].isIntersecting; run(); },{threshold:.3}).observe(stage);

/* письмо собирается из формата и тем */
const forms=$$('.fm'), topics=$$('.chip[data-t]'), pressed=b=>b.getAttribute('aria-pressed')==='true', press=(b,on)=>b.setAttribute('aria-pressed',String(on));
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+W.and+a[a.length-1];
const letter=()=>{
  const f=forms.find(pressed), n=topics.filter(pressed);
  let t=W.hi+(f?W.ask[f.dataset.f]:W.any);
  if(n.length) t+=(n.length>1?W.topics:W.topic)+list(n.map(b=>b.textContent.trim()))+'. ';
  t+=W.when;
  $('#tx').textContent=t;
  $('#send').href='https://t.me/korkodinov?text='+encodeURIComponent(t.replace(/\u00a0/g,' ').replace(/\u2011/g,'-'));
  const box=$('#stk'), want=[...(f?[f]:[]),...n];
  [...box.children].forEach(i=>{ if(!want.some(b=>b.dataset.s===i.dataset.s)) i.remove(); });
  want.forEach(b=>{ if([...box.children].some(i=>i.dataset.s===b.dataset.s)) return;
    const i=new Image(); i.src=R+'img/s-'+b.dataset.s+'.webp'; i.alt=''; i.dataset.s=b.dataset.s; i.className='st stick'; i.style.setProperty('--r',(Math.random()*18-9).toFixed(1)+'deg'); box.append(i); });
};
forms.forEach(b=>b.addEventListener('click',()=>{ const on=!pressed(b); forms.forEach(x=>press(x,x===b&&on)); letter(); }));
topics.forEach(b=>b.addEventListener('click',()=>{ press(b,!pressed(b)); letter(); }));
$$('[data-need]').forEach(a=>a.addEventListener('click',()=>{ forms.forEach(x=>press(x,x.dataset.f==='proj')); topics.forEach(x=>{ if(x.dataset.s===a.dataset.need) press(x,true); }); letter(); }));
/* в LinkedIn письмо не подставить по ссылке, поэтому текст кладём в буфер */
$('#sendli').addEventListener('click',()=>{ navigator.clipboard?.writeText($('#tx').textContent).then(()=>{ $('#ln').textContent=W.li; },()=>{}); });
const copy=$('#copy');
copy.addEventListener('click',async()=>{ try{ await navigator.clipboard.writeText($('#tx').textContent); copy.textContent=W.done; }catch{ copy.textContent=W.fail; } setTimeout(()=>copy.textContent=W.copy,2200); });

/* то, что посетитель выбрал, переживает обновление страницы */
const hot=self.claude?.hot, calc=self.CALC?.state;
hot?.snapshot?.(()=>({v:7,yi,pic,ownp,cur,own,was,f:forms.findIndex(pressed),c:topics.map(pressed),calc:calc?.get()}));
const start=d=>{
  if(d?.v===7){ was=!!d.was; own=!!d.own; ownp=!!d.ownp; show(d.pic||0); if(d.yi) go(d.yi,'instant'); forms.forEach((b,i)=>press(b,i===d.f)); topics.forEach((b,i)=>press(b,!!d.c?.[i])); }
  land(d?.v===7?d.cur||0:0); letter(); if(d?.calc) calc?.put(d.calc);
};
hot?.ready?hot.ready(start):start(hot?.data);
}

/* содержание гайда: отмечаем раздел, который читают */
const toc=$$('.toc');
if(toc.length&&'IntersectionObserver' in self){
  const mark=new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return; const n=e.target.closest('.gd')?.querySelector('.toc'); n?.querySelectorAll('a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+e.target.id)); }),{rootMargin:'-80px 0px -70% 0px'});
  $$('.gd h2[id]').forEach(h=>mark.observe(h));
}
}
