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

const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ролики играют, только пока их видно */
const play=v=>{ v.muted=true; v.play?.().catch(()=>{}); };
if(!calm){
  const eye=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?play(e.target):e.target.pause()),{threshold:.35});
  $$('video[data-play]').forEach(v=>eye.observe(v));
}

if(home){
/* экраны карьерной платформы */
const tabs=$$('.tabs button'), pf=$('#pf'), scr=pf.querySelector('img'); let tab=0;
const turn=(i,f)=>{ tab=(i+tabs.length)%tabs.length; const b=tabs[tab];
  tabs.forEach((t,k)=>{ t.setAttribute('aria-selected',String(k===tab)); t.tabIndex=k===tab?0:-1; });
  pf.setAttribute('aria-labelledby',b.id); scr.src=b.dataset.img; scr.alt=b.dataset.alt; if(f) b.focus(); };
tabs.forEach((b,i)=>{ b.addEventListener('click',()=>turn(i));
  b.addEventListener('keydown',e=>{ const d={ArrowRight:1,ArrowLeft:-1}[e.key]; if(d){ e.preventDefault(); turn(tab+d,true); } });
  b.addEventListener('pointerenter',()=>{ new Image().src=b.dataset.img; },{once:true}); });

/* лендинги: ролик доиграл, включается следующий; наклейка показывает старый сайт */
const lv=$('#lv'), lo=$('#lo'), lw=$('#lw'), rows=$$('.lr'), stage=$('#lf'); let cur=0, was=false, seen=false, own=false;
const run=()=>{ if(!calm&&seen&&!was) play(lv); else lv.pause(); };
const land=(i,by)=>{
  const b=rows[cur=(i+rows.length)%rows.length], n=b.dataset.n; if(by) own=true;
  rows.forEach(r=>{ r.setAttribute('aria-pressed',String(r===b)); r.style.setProperty('--p',calm?1:0); });
  lv.poster='img/pv-'+n+'.webp'; if(calm) lv.removeAttribute('src'); else lv.src='video/'+n+'.mp4';
  before(was); run();
};
const before=on=>{ was=on; const b=rows[cur], n=b.dataset.n;
  if(on){ lo.src='img/o-'+n+'.webp'; lo.alt='Старый сайт'; } lo.hidden=!on; lv.hidden=on;
  const t=lw.querySelector('img'); t.src=on?'img/pv-'+n+'.webp':'img/ot-'+n+'.webp'; lw.querySelector('i').textContent=on?'стало':'было';
  lw.setAttribute('aria-label',on?'Показать новый лендинг':'Показать старый сайт');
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
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' и\u00a0'+a[a.length-1];
const ASK={part:'Нужен маркетинг\u2011директор на\u00a0парт\u2011тайм. ',dir:'Ищем директора, по\u00a0маркетингу или коммерческого. ',proj:'Есть проект. ',advice:'Нужна консультация. '};
const letter=()=>{
  const f=forms.find(pressed), n=topics.filter(pressed);
  let t='Паша, здравствуйте! '+(f?ASK[f.dataset.f]:'Хочу поработать вместе. ');
  if(n.length) t+=(n.length>1?'Темы: ':'Тема: ')+list(n.map(b=>b.textContent.trim()))+'. ';
  t+='Когда удобно созвониться?';
  $('#tx').textContent=t;
  $('#send').href='https://t.me/korkodinov?text='+encodeURIComponent(t.replace(/\u00a0/g,' ').replace(/\u2011/g,'-'));
  const box=$('#stk'), want=[...(f?[f]:[]),...n];
  [...box.children].forEach(i=>{ if(!want.some(b=>b.dataset.s===i.dataset.s)) i.remove(); });
  want.forEach(b=>{ if([...box.children].some(i=>i.dataset.s===b.dataset.s)) return;
    const i=new Image(); i.src='img/s-'+b.dataset.s+'.webp'; i.alt=''; i.dataset.s=b.dataset.s; i.className='st stick'; i.style.setProperty('--r',(Math.random()*18-9).toFixed(1)+'deg'); box.append(i); });
};
forms.forEach(b=>b.addEventListener('click',()=>{ const on=!pressed(b); forms.forEach(x=>press(x,x===b&&on)); letter(); }));
topics.forEach(b=>b.addEventListener('click',()=>{ press(b,!pressed(b)); letter(); }));
$$('[data-need]').forEach(a=>a.addEventListener('click',()=>{ forms.forEach(x=>press(x,x.dataset.f==='proj')); topics.forEach(x=>{ if(x.dataset.s===a.dataset.need) press(x,true); }); letter(); }));
const copy=$('#copy');
copy.addEventListener('click',async()=>{ try{ await navigator.clipboard.writeText($('#tx').textContent); copy.textContent='Скопировано'; }catch{ copy.textContent='Выделите текст и\u00a0скопируйте'; } setTimeout(()=>copy.textContent='Скопировать',2200); });

/* то, что посетитель выбрал, переживает обновление страницы */
const hot=self.claude?.hot, calc=self.CALC?.state;
hot?.snapshot?.(()=>({v:6,tab,cur,own,was,f:forms.findIndex(pressed),c:topics.map(pressed),calc:calc?.get()}));
const start=d=>{
  if(d?.v===6){ was=!!d.was; own=!!d.own; turn(d.tab||0); forms.forEach((b,i)=>press(b,i===d.f)); topics.forEach((b,i)=>press(b,!!d.c?.[i])); }
  land(d?.v===6?d.cur||0:0); letter(); if(d?.calc) calc?.put(d.calc);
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
