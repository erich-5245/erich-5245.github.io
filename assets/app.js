
const T=(o)=>o==null?'':(typeof o==='string'?o:(o[L]||o.zh||''));
let L='zh';
try{L=localStorage.getItem('lang')||'zh'}catch(e){}



const UI={
  photo:{zh:'攝影',en:'Photography'},contact:{zh:'聯絡',en:'Contact'},
  cities:{zh:'旅程系列',en:'Travel series'},citiesLink:{zh:'旅程系列 →',en:'Travel series →'},seriesNav:{zh:'系列',en:'Series'},looseSub:{zh:'不屬於任何旅程的單張作品',en:'Photographs outside the travel series'},
  from:{zh:'出自',en:'From'},seriesSuffix:{zh:'系列',en:' series'},works:{zh:'影像作品',en:'Works'},about:{zh:'關於',en:'About'},watchYt:{zh:'在 YouTube 觀看 ↗',en:'Watch on YouTube ↗'},inSeries:{zh:'收錄於',en:'Part of'},film:{zh:'影片',en:'Film'},
  scroll:{zh:'往下看作品',en:'Scroll for work'},hint:{zh:'點右側下一張・按住暫停',en:'Tap right for next · hold to pause'},
  back:{zh:'← 回首頁',en:'← Home'},backAll:{zh:'← 旅程系列',en:'← Travel series'},next:{zh:'下一個系列',en:'Next series'},
  allTitle:{zh:'旅程系列',en:'Travel series'},allSub:{zh:'按旅程整理的攝影系列，一趟一組。',en:'Photo series, one per trip.'},
  photos:{zh:'張',en:'photos'},
  sintro:{zh:'〔這個系列的介紹：什麼時候去、拍了什麼、想留下什麼。〕',en:'[Series introduction: when, what, why.]'},
  year:{zh:'年份',en:'Year'},awards:{zh:'得獎',en:'Awards'},
  email:{zh:'Email',en:'Email'},ig:{zh:'Instagram',en:'Instagram'},copy:{zh:'複製',en:'Copy'},copied:{zh:'已複製',en:'Copied'},
};
const tones=['#232326','#29292c','#1f1f21','#2d2c2a','#262628','#222224'];
/* 網頁用 WebP（檔案小約四成）；找不到 WebP 時自動退回 JPG */
const WP=p=>typeof p==='string'?p.replace(/^(photos\/.+)\.jpe?g$/i,'$1.webp'):p;
const FB=`onerror="if(!this.dataset.fb&&/\\.webp$/.test(this.src)){this.dataset.fb=1;this.src=this.src.replace(/\\.webp$/,'.jpg')}else this.remove()"`;
const ph=(shape,path,tone,alt)=>`<div class="ph ${shape}" data-path="${path}" style="--tone:${tone||tones[(path.length*7)%tones.length]}"><img src="${WP(path)}" alt="${(alt||'').replace(/"/g,'&quot;')}" loading="lazy" decoding="async" ${FB}></div>`;
const thumb=p=>/^photos\/(series|works|films)\//.test(p)?p.replace(/^photos\//,'photos/thumbs/'):p;
const altOf=m=>m?T(m.caption||m.title||m.place||''):'';
const shapeOf=x=>x&&x.w&&x.h?(x.h>x.w?'p':'l'):((x&&x.s)||'l');
const ratioOf=x=>x&&x.w&&x.h?x.h/x.w:(shapeOf(x)==='p'?4/3:3/4);
const yt=id=>`https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
/* 旅程系列：章節裡的照片攤平成 s.photos（每張記得自己的資料夾 dir 和章節 ch）；舊的城市代號對應到旅程＋章節 */
const ALIAS={};
C.series.forEach(s=>{if(!s.chapters)return;
  s.photos=s.chapters.flatMap(c=>c.photos.map(p=>Object.assign(p,{dir:c.dir,ch:c.key})));
  let n=0;s.chapters.forEach(c=>{c.from=n;n+=c.photos.length;c.to=n;if(c.dir!==s.id&&!ALIAS[c.dir])ALIAS[c.dir]={id:s.id,ch:c.key}});
});
const findSeries=id=>C.series.find(s=>s.id===id)||(ALIAS[id]&&C.series.find(s=>s.id===ALIAS[id].id));
const chapterOf=id=>{const a=ALIAS[id];if(!a)return null;const s=findSeries(id);return s&&s.chapters.find(c=>c.key===a.ch)};
const coverOf=s=>`photos/series/${s.coverDir||s.id}/${s.cover||(s.photos[0]&&s.photos[0].file)||'cover.jpg'}`;
const isLoose=s=>!!s&&s.kind==='singles';
const cities=()=>C.series.filter(s=>!isLoose(s));
const sname=s=>isLoose(s)?T(s.name):T(s.name)+T(UI.seriesSuffix);
const f=(s)=>s.replace(/(〔[^〕]*〕|\[[^\]]*\])/g,'<span class="fill">$1</span>');

let lbList=[],lbIdx=0;
function nav(solid){
  const h=route(),cur=k=>(k==='series'?(h==='series'||h.startsWith('s-')):h===k)?' cur':'';
  return `<header class="nav ${solid?'solid':''}"><div class="wrap">
    <a class="brand" href="#home">${C.name.en}</a>
    <div class="links">
      <button class="sec" data-go="works">${T(UI.works)}</button>
      <button class="sec" data-go="photo">${T(UI.photo)}</button>
      <a class="sec${cur('series')}" href="#series">${T(UI.seriesNav)}</a>
      <a class="sec${cur('about')}" href="#about">${T(UI.about)}</a>
      <button class="sec" data-go="contact">${T(UI.contact)}</button>
      <button class="lang" id="lang">${L==='zh'?'EN':'中'}</button>
      <button class="menu" id="menu" aria-haspopup="dialog">${L==='zh'?'選單':'Menu'}</button>
    </div></div></header>`;
}
/* 手機選單：窄螢幕上方的連結藏起來，改成點「選單」打開全螢幕清單 */
function openMenu(){
  closeMenu();const h=route(),d=document.createElement('div');d.className='mnav';d.id='mnav';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  const it=(attr,zh,en,on)=>`<${attr[0]==='#'?`a href="${attr}"`:`button data-go="${attr}"`} class="${on?'on':''}">${zh}${zh===en?'':`<em>${en}</em>`}</${attr[0]==='#'?'a':'button'}>`;
  d.innerHTML=`<div class="mtop"><a class="brand" href="#home">${C.name.en}</a><button class="x" aria-label="Close">×</button></div><nav>
    ${it('works',T(UI.works),'Works')}${it('photo',L==='zh'?'精選':'Selected','Selected')}
    ${it('#series',T(UI.cities),'Series',h==='series'||h.startsWith('s-'))}${it('#about',T(UI.about),'About',h==='about')}${it('contact',T(UI.contact),'Contact')}</nav>`;
  document.body.appendChild(d);document.documentElement.style.overflow='hidden';d.querySelector('.x').focus();
}
function closeMenu(){const d=document.getElementById('mnav');if(d){d.remove();document.documentElement.style.overflow=''}}
document.addEventListener('click',e=>{
  if(e.target.closest('#menu')){openMenu();return}
  if(e.target.closest('#mnav')&&(e.target.closest('a,[data-go],.x')||e.target.id==='mnav'))closeMenu();
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
addEventListener('resize',()=>{if(innerWidth>640)closeMenu()});
function seriesCard(s){
  return `<a class="scard" href="#s-${s.id}">${ph('',thumb(coverOf(s)),null,T(s.name))}
    <div class="meta"><span><span class="nm">${s.name.zh}</span></span><span class="en">${s.name.en}</span></div>
    <div class="mono">${s.year?`<span class="yr">${f(s.year)}</span> · `:''}${s.photos.length} ${T(UI.photos)}</div></a>`;
}
let verIdx=0;
function workBlock(w){
  const v=w.versions[verIdx]||w.versions[0];
  return `<div class="work">
    <button class="workimg" data-lb="work" data-i="0"><img src="${WP(w.img)}" ${FB} alt="${T(w.versions[0].title)}"></button>
    <div class="worktext">
      <div class="tabs" role="tablist">${w.versions.map((x,i)=>`<button role="tab" aria-selected="${i===verIdx}" class="tab ${i===verIdx?'on':''}" data-ver="${i}">${x.title.zh}</button>`).join('')}</div>
      <p class="mono" style="margin:0 0 6px">${w.versions.length} ${L==='zh'?'個版本・同一張照片':'entries · one photograph'}</p>
      <h4 class="wtitle">${v.title.zh}${L==='en'?`<em>${f(v.title.en)}</em>`:''}</h4>
      <div class="facts">
        <div><span class="label">${L==='zh'?'比賽':'Competition'}</span>${f(T(v.contest))}${v.category?`<span style="display:block;font-size:12px;color:var(--mute);margin-top:2px">${T(v.category)}</span>`:''}</div>
        <div><span class="label">${T(UI.awards)}</span><span class="award" style="margin:0">${f(T(v.award))}</span></div>
        <div><span class="label">${T(UI.year)}</span>${f(v.year)}</div>
      </div>
      ${v.link?`<p style="margin:-8px 0 26px"><a class="seclink" href="${v.link}" target="_blank" rel="noopener">${L==='zh'?'查看得獎頁面 ↗':'View on the awards site ↗'}</a></p>`:''}
      ${w.intro?`<div class="wsec"><span class="label">${L==='zh'?'作品簡介':'About the work'}</span><p class="wlead">${f(T(w.intro))}</p></div>`:''}
      ${w.composition?`<div class="wsec"><span class="label">${L==='zh'?'構圖理念':'Composition'}</span><p class="wbody">${f(T(w.composition))}</p></div>`:''}
      <p class="place" style="margin:4px 0 14px">${f(T(w.place))}${w.from&&findSeries(w.from)?` · <a class="seclink" href="#s-${w.from}">${sname(findSeries(w.from))} →</a>`:''}</p>${exifRow(w.exif)}
    </div></div>`;
}
function home(){
  return `<div class="hero" id="hero">
      <div class="bars">${C.hero.map((_,i)=>`<div class="bar"><i id="b${i}"></i></div>`).join('')}</div>
      ${C.hero.map((h,i)=>`<div class="slide" id="sl${i}"${h.pos?` style="--pos:${h.pos}"`:''}>${heroImg(`photos/${h.file}`,i)}</div>`).join('')}
      <div class="shade"></div>
      ${nav(false)}
      <div class="hint mono">${T(UI.hint)}</div>
      <div class="cap"><div class="wrap"><h2 id="capT"></h2><p id="capS"></p></div></div>
      <div class="cue mono">${T(UI.scroll)} ↓</div>
      <a class="herolink" href="#series"><span class="label">${cities().length} ${L==='zh'?'個系列':'series'}</span><span>${T(UI.citiesLink)}</span></a>
    </div>
    <div class="wrap">
      <p class="intro">${f(T(C.intro))}</p>
      <section class="blk" id="works">
        <div class="sechead"><h3>${L==='zh'?'Works<small>影像作品</small>':'Works'}</h3></div>
        ${C.works.map(workBlock).join('')}
        ${C.films.map(fm=>{const se=findSeries(fm.series);return `<div class="film2">
          <a class="thumb" href="https://youtu.be/${fm.yt}" target="_blank" rel="noopener" style="display:block">${ph('w',fm.thumb||yt(fm.yt),'#1c1d1f')}<span class="play">▶</span></a>
          <div class="row2"><div><span class="label">${T(UI.film)}</span><h4>${f(T(fm.title))}</h4></div><div class="mono">${f(fm.year)} · ${f(fm.runtime)}${se?` · <a class="seclink" href="#s-${se.id}">${T(UI.inSeries)}：${sname(se)} →</a>`:''}</div></div>
          <div class="filmtext"><p class="wbody" style="margin:14px 0 18px">${f(T(fm.note))}</p>
          <dl class="credits">${(fm.credits||[]).map(c=>`<div><dt>${T(c.k)}</dt><dd>${T(c.v)}</dd></div>`).join('')}</dl>
          <p style="margin:18px 0 0"><a class="seclink" href="https://youtu.be/${fm.yt}" target="_blank" rel="noopener">${T(UI.watchYt)}</a></p></div></div>`}).join('')}
      </section>
      <section class="blk" id="photo">
        <div class="sechead"><h3>${L==='zh'?'Selected<small>精選</small>':'Selected'}</h3><a class="seclink" href="#series">${T(UI.citiesLink)}</a></div>
        <div class="masonry" data-mason="picks"></div>
      </section>
      <section class="blk" id="contact">
        <div class="sechead"><h3>${L==='zh'?'Contact<small>聯絡</small>':'Contact'}</h3></div>
        ${contactBlock()}
      </section>
      <footer class="mono">© ${new Date().getFullYear()} ${T(C.name)}</footer>
    </div>`;
}
function chaptersBlock(s){
  if(!s.chapters)return `<div class="masonry" data-mason="${s.id}"></div>`;
  const toc=s.chapters.length>1?`<nav class="chtoc">${s.chapters.map(c=>`<button data-go="ch-${c.key}"><span class="mono">${f(c.date)}</span>${f(T(c.name))}</button>`).join('')}</nav>`:'';
  return toc+s.chapters.map(c=>`<section class="chap" id="ch-${c.key}">
    <div class="chhead"><span class="mono">${f(c.date)}</span><h3>${f(c.name.zh)}${L==='en'||c.name.en!==c.name.zh?`<em>${f(c.name.en)}</em>`:''}</h3><span class="mono">${c.photos.length} ${T(UI.photos)}</span></div>
    ${c.note?`<p class="chnote">${f(T(c.note))}</p>`:''}
    <div class="masonry" data-mason="${s.id}" data-from="${c.from}" data-to="${c.to}"></div></section>`).join('');
}
function seriesPage(id){
  if(ALIAS[id]){pendingScroll=pendingScroll||'ch-'+ALIAS[id].ch;id=ALIAS[id].id}
  const i=C.series.findIndex(s=>s.id===id); if(i<0) return home();
  const s=C.series[i], nx=C.series[(i+1)%C.series.length];
  return `${nav(true)}<div class="split">
    <aside class="sp-cover">
      <img src="${WP(coverOf(s))}" ${FB} alt="${s.name.zh}" style="object-position:${s.coverPos||'50%'} 50%">
      <div class="sp-cap">
        <div class="mono">${s.year?f(s.year)+' · ':''}${s.photos.length} ${T(UI.photos)}</div>
        <h1>${s.name.zh}<em>${s.name.en}</em></h1>
        <p>${f(T(s.intro||UI.sintro))}</p>
      </div>
    </aside>
    <div class="sp-body">
      <a class="back" href="#series">${T(UI.backAll)}</a>
      ${C.films.filter(x=>x.series===s.id).map(fm=>`<a class="filmstrip" href="https://youtu.be/${fm.yt}" target="_blank" rel="noopener">
        <div class="thumb" style="position:relative">${ph('w',fm.thumb||yt(fm.yt),'#1c1d1f')}<span class="play" style="position:absolute;inset:0;margin:auto;width:56px;height:56px;border:1px solid rgba(236,235,231,.75);border-radius:50%;display:grid;place-items:center">▶</span></div>
        <div><span class="label">${T(UI.film)}</span><h4 style="font-family:var(--f-zh-title);font-size:22px;letter-spacing:.08em;margin:6px 0">${f(T(fm.title))}</h4><div class="mono">${f(fm.year)} · ${f(fm.runtime)}</div><p class="watchyt" style="margin:12px 0 0;font-size:13px">${T(UI.watchYt)}</p></div></a>`).join('')}
      ${chaptersBlock(s)}
      <a class="nextlink" href="#s-${nx.id}"><span><span class="label">${T(UI.next)}</span><br><span class="nm">${nx.name.zh}</span> <span class="mono">${nx.name.en}</span></span><span style="font-size:28px">→</span></a>
      <footer class="mono">© ${new Date().getFullYear()} ${T(C.name)}</footer>
    </div></div>`;
}
function contactBlock(){
  return `<div class="contact">
          <div class="item"><div class="label">${T(UI.email)}</div><div class="val">${f(C.contact.email)}</div><button class="mono" data-copy="${C.contact.email}" style="margin-top:10px">${T(UI.copy)}</button></div>
          ${C.contact.ig?`<div class="item"><div class="label">${T(UI.ig)}</div><div class="val">${f(C.contact.ig)}</div></div>`:''}
        </div>`;
}
function aboutPage(){
  return `${nav(true)}<div class="wrap">
    <a class="back" href="#home">${T(UI.back)}</a>
    <div class="about">
      ${ph('p','photos/about/portrait.jpg','#202022')}
      <div><h1 style="margin:0 0 24px;font-family:var(--f-zh-title);font-weight:600;font-size:clamp(40px,6vw,72px);letter-spacing:.1em;line-height:1">${C.name.zh}<em style="display:block;font-family:var(--f-display);font-weight:400;font-size:.45em;color:var(--mute);letter-spacing:.02em;margin-top:10px">${C.name.en}</em></h1>
        <p class="bio">${f(T(C.about))}</p>
        <div class="sechead" style="margin:56px 0 0"><h3 style="font-size:30px">${L==='zh'?'Awards<small>獲獎</small>':'Awards'}</h3></div>
        <div class="exp">${C.works.flatMap(w=>w.versions).slice().sort((a,b)=>{const r=x=>['Gold','Silver','Bronze'].findIndex(k=>(x.award.en||'').includes(k));return (b.year>a.year)-(b.year<a.year)||r(a)-r(b)}).map(v=>`<div class="row"><span class="mono">${f(v.year)}</span><div><div class="t">${T(v.contest)}</div><div class="r">${v.category?T(v.category):''}</div></div><div><span class="award" style="margin:0">${f(T(v.award))}</span><div class="r" style="margin-top:4px">${L==='zh'?'《'+v.title.zh+'》':'<i>'+v.title.en+'</i>'}</div></div></div>`).join('')}</div>
        <div class="sechead" style="margin:56px 0 0"><h3 style="font-size:30px">${L==='zh'?'Experience<small>經歷</small>':'Experience'}</h3></div>
        <div class="exp">${C.experience.map(e=>`<div class="row"><span class="mono">${f(e.time)}</span><div><div class="t">${T(e.title)}</div><div class="r">${f(T(e.role))}</div></div><div>${f(T(e.desc))}</div></div>`).join('')}</div>
        ${(C.projects||[]).length?`<div class="sechead" style="margin:56px 0 0"><h3 style="font-size:30px">${L==='zh'?'Projects<small>其他作品</small>':'Projects'}</h3></div>
        <div class="projs">${C.projects.map(p=>`<div class="proj"><img class="pico" src="${p.icon}" alt="" width="72" height="72" loading="lazy"><div><div class="phead"><span class="t">${f(p.name)}</span><span class="r">${f(T(p.tag))}</span><span class="mono">${f(p.time)}</span></div><p class="pdesc">${f(T(p.desc))}</p><div class="plinks">${p.links.map(k=>`<a href="${k.url}" target="_blank" rel="noopener">${f(T(k.label))} ↗</a>`).join('')}</div></div></div>`).join('')}</div>`:''}
        <div class="sechead" style="margin:56px 0 0" id="about-contact"><h3 style="font-size:30px">${L==='zh'?'Contact<small>聯絡</small>':'Contact'}</h3></div>
        ${contactBlock()}
      </div></div>
    <footer class="mono">© ${new Date().getFullYear()} ${T(C.name)}</footer></div>`;
}
function allPage(){
  return `${nav(true)}<div class="wrap">
    <a class="back" href="#home">${T(UI.back)}</a>
    <div class="ptitle"><h1>${T(UI.allTitle)}<em>${L==='zh'?'Travel series':''}</em></h1><p>${T(UI.allSub)}</p></div>
    ${mapBlock()}
    <div class="sechead" style="margin-top:64px"><h3 style="font-size:30px">${L==='zh'?'Series<small>系列</small>':'Series'}</h3><span class="mono">${cities().length} ${L==='zh'?'個系列':'series'}</span></div>
    <div class="series">${cities().map(seriesCard).join('')}</div>
    ${C.series.filter(isLoose).map(s=>`<div class="sechead" style="margin-top:72px"><h3 style="font-size:30px">${L==='zh'?'Singles<small>單張</small>':'Singles'}</h3><span class="mono">${T(UI.looseSub)}</span></div><div class="series">${seriesCard(s)}</div>`).join('')}
    <footer class="mono">© ${new Date().getFullYear()} ${T(C.name)}</footer></div>`;
}


/* 時間軸：依系列的年月排序，每個年月是一步；地點在它第一次出現的那一步亮起 */
function mapTimeline(pts){
  /* 每趟旅程是一步（依年月排）；弧線從台灣出發，依章節順序一站接一站，到站時那個點亮起 */
  const yr=id=>{const se=findSeries(id);return se&&se.year||''};
  const dates=[...new Set(pts.filter(p=>!p.home).flatMap(p=>p.series.map(yr)).filter(Boolean))].sort();
  const names=p=>p.members?p.members.map(q=>q.zh):[p.zh];
  const lightAt=pts.map(p=>p.home?-1:Infinity),trips=[];
  C.series.filter(se=>!isLoose(se)).forEach(se=>{
    const step=dates.indexOf(se.year);if(step<0)return;
    const hit=i=>{const p=pts[i];return !p.home&&p.series.some(id=>{const t=findSeries(id);return t&&t.id===se.id})};
    let seq=[];
    (se.chapters||[]).forEach(c=>{const nm=T(c.name)&&c.name.zh;
      pts.map((p,i)=>[i,Math.min(...names(p).map(n=>{const k=nm.indexOf(n);return k<0?1e9:k}))]).filter(([i,k])=>k<1e9&&hit(i)).sort((x,y)=>x[1]-y[1]).forEach(([i])=>{if(!seq.includes(i))seq.push(i)})});
    pts.forEach((p,i)=>{if(hit(i)&&!seq.includes(i))seq.push(i)});
    const n=seq.length;seq.forEach((i,j)=>{lightAt[i]=Math.min(lightAt[i],step+(j+1)*.6/n)});
    trips.push({step,seq});
  });
  return {dates,stepOf:lightAt.map(v=>v===Infinity?0:v),trips};
}
const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
/* 足跡地圖自動循環播放（畫線 → 停留 → 淡出 → 重來，毫秒）：地圖六成進到畫面才開始；離開畫面、滑鼠停在地點上、或打開地點卡片時暫停；滑走再回來從頭播 */
const MAP_PLAY=5500,MAP_HOLD=3500,MAP_FADE=600;
let mapS=null,mapRaf=0;
function mapScroll(){if(!mapRaf)mapRaf=requestAnimationFrame(mapTick)}
function mapTick(now){
  mapRaf=0;const sc=document.querySelector('[data-fscroll]');if(!sc)return;
  if(!mapS||mapS.el!==sc){mapS={el:sc,t:0,last:0,off:false,seen:false};mapDraw(sc,reduceMotion()?1:0)}
  if(reduceMotion()){mapDraw(sc,1);return}
  const m=mapS,open=!sc.querySelector('.mpop').hidden,w=sc.querySelector('.fmap').getBoundingClientRect(),vis=Math.min(innerHeight,w.bottom)-Math.max(0,w.top);
  if(vis<=0){if(m.seen&&!open){m.t=0;m.seen=false;mapDraw(sc,0)}m.last=0;return}
  if(!m.seen){if(vis<Math.min(w.height,innerHeight)*.6){m.last=0;return}m.seen=true}
  const busy=m.off||open||(canHover()&&sc.querySelector('.mpt:hover'));
  if(m.last&&!busy)m.t+=Math.min(100,now-m.last);
  m.last=now;
  const end=MAP_PLAY+MAP_HOLD+MAP_FADE;if(m.t>=end)m.t=0;
  mapDraw(sc,Math.min(1,m.t/MAP_PLAY),Math.max(0,(m.t-MAP_PLAY-MAP_HOLD)/MAP_FADE));
  if(!m.off)mapScroll();
}
function mapDraw(sc,p,fade=0){
  const dates=mapTimeline(mapPoints()).dates,s=p*dates.length*1.0001,fm=sc.querySelector('.fmap');
  /* 線寬照地圖縮放換算；不能用 non-scaling-stroke，大螢幕上弧線會畫不到終點 */
  fm.style.setProperty('--u',(window.MAPDATA.w/(fm.clientWidth||window.MAPDATA.w)).toFixed(3));
  sc.querySelectorAll('.arc').forEach(a=>{const k=+a.dataset.a,t=Math.min(1,Math.max(0,(s-k)/(+a.dataset.b-k)));a.style.strokeDashoffset=(1-t).toFixed(3);a.style.opacity=t>0?1-fade:0});
  let lit=0;sc.querySelectorAll('.mpt').forEach(b=>{const k=+b.dataset.step,on=k<0||s>=k,was=!b.classList.contains('dim');b.classList.toggle('dim',!on||(fade>0&&k>=0));if(on&&k>=0)lit++;
    if(on&&!was&&!fade&&b.classList.contains('local')){b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse')}});
  const i=Math.min(dates.length-1,Math.floor(s)),fd=sc.querySelector('[data-fd]'),fn=sc.querySelector('[data-fn]'),fb=sc.querySelector('[data-fb]');
  if(fd)fd.textContent=p>=1?`${dates[0].slice(0,4)} — ${dates[dates.length-1].slice(0,4)}`:dates[Math.max(0,i)];
  if(fn)fn.textContent=L==='zh'?`${lit} 個地方`:`${lit} places`;
  if(fb){fb.hidden=reduceMotion();
    const off=mapS&&mapS.off,x=off?(L==='zh'?'播放':'Play'):(L==='zh'?'暫停':'Pause');if(fb.getAttribute('aria-label')!==x){fb.setAttribute('aria-label',x);fb.innerHTML=`<i>${off?'▶':'❚❚'}</i><em>${x}</em>`}}
}
document.addEventListener('click',e=>{if(!e.target.closest('[data-fb]')||!mapS)return;mapS.off=!mapS.off;mapS.last=0;mapScroll()});
addEventListener('scroll',mapScroll,{passive:true});
addEventListener('resize',mapScroll);
/* 照片和系列卡片滑進畫面時淡入 */
let revealIO=null;
function reveal(animate){
  const els=document.querySelectorAll('.mcol > button, .series .scard');
  if(!animate||reduceMotion()||!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('rv','in'));return}
  if(revealIO)revealIO.disconnect();
  revealIO=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');revealIO.unobserve(en.target)}}),{rootMargin:'0px 0px -8% 0px'});
  els.forEach((e,i)=>{const r=e.getBoundingClientRect();if(r.top<innerHeight*.92){e.classList.add('rv','in');return}e.classList.add('rv');e.style.transitionDelay=((i%3)*70)+'ms';revealIO.observe(e)});
}
/* 足跡地圖：陸地輪廓來自 assets/map.js，地點來自 content.js 的 places */
const mapNarrow=()=>innerWidth<700;
function mapPoints(){
  const P=C.places||[];if(!mapNarrow())return P.map(p=>({...p}));
  const out=[],seen={};
  P.forEach(p=>{
    if(!p.group){out.push({...p});return}
    if(seen[p.group])return;seen[p.group]=1;
    const mem=P.filter(q=>q.group===p.group),g=(C.groups||{})[p.group]||{};
    out.push({zh:g.zh||mem.map(q=>q.zh).join('・'),en:g.en||mem.map(q=>q.en).join(' · '),side:g.side||'r',
      lon:mem.reduce((a,q)=>a+q.lon,0)/mem.length,lat:mem.reduce((a,q)=>a+q.lat,0)/mem.length,
      series:[...new Set(mem.flatMap(q=>q.series))],members:mem});
  });
  return out;
}
function mapXY(lon,lat){const M=window.MAPDATA,r=Math.PI/180,my=a=>Math.log(Math.tan(Math.PI/4+a*r/2));
  return [((lon-M.L0)*r*M.s)/M.w*100,((my(M.B1)-my(lat))*M.s)/M.h*100]}
function mapBlock(){
  const M=window.MAPDATA;if(!M||!C.places)return '';
  const pts=mapPoints();
  const dots=pts.map((p,i)=>{const [x,y]=mapXY(p.lon,p.lat);
    return `<button class="mpt s-${p.side||'r'}${p.home?' home':''}${p.local?' local':''}" data-mp="${i}" data-step="${p.home?-1:mapTimeline(pts).stepOf[i]}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%" aria-label="${f(T(p))}"><i></i><span>${f(T(p))}</span></button>`}).join('');
  const T0=mapTimeline(pts),home=pts.find(p=>p.home);
  const hx=home?mapXY(home.lon,home.lat):[50,50];
  const XY=i=>{const q=pts[i],[x,y]=mapXY(q.lon,q.lat);return [x*M.w/100,y*M.h/100]};
  const arc=(a,b,t0,t1)=>{const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),cx=(a[0]+b[0])/2-dy*.22,cy=(a[1]+b[1])/2+dx*.22-len*.08;
    return `<path class="arc" data-a="${t0.toFixed(3)}" data-b="${t1.toFixed(3)}" pathLength="1" d="M${a[0].toFixed(1)},${a[1].toFixed(1)}Q${cx.toFixed(1)},${cy.toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)}"/>`};
  const H=[hx[0]*M.w/100,hx[1]*M.h/100];
  /* local:true 的地點（台灣境內，例如玉山）不畫弧線，只在那一步亮起並閃一圈 */
  const arcs=T0.trips.map(t=>{const n=t.seq.length;return t.seq.map((i,j)=>pts[i].local?'':arc(j&&!pts[t.seq[j-1]].local?XY(t.seq[j-1]):H,XY(i),t.step+j*.6/n,t.step+(j+1)*.6/n)).join('')}).join('');
  return `<div class="sechead fsec"><h3 style="font-size:30px">${L==='zh'?'Footprints<small>足跡</small>':'Footprints'}</h3><span class="mono">${L==='zh'?'點一個地方，看那裡的照片':'Pick a place to see its photos'}</span></div>
    <div class="fscroll" data-fscroll style="--steps:${T0.dates.length}"><div class="fstick">
    <div class="fwrap" data-fmap><div class="fmap" style="aspect-ratio:${M.w}/${M.h}"><svg viewBox="0 0 ${M.w} ${M.h}" aria-hidden="true" preserveAspectRatio="none"><path class="land" d="${M.d}"/>${arcs}</svg>${dots}</div>
      <div class="fdate"><span class="mono" data-fd>${T0.dates[0]}</span><small class="mono" data-fn></small><button class="fbtn" data-fb></button></div><div class="mpop" hidden></div></div>
    </div></div>`;
}
function mapPop(btn){
  const box=btn.closest('[data-fmap]'),pop=box.querySelector('.mpop'),p=mapPoints()[+btn.dataset.mp];
  const list=p.series.map(id=>{const se=findSeries(id),c=chapterOf(id);return se&&{id,se,c}}).filter(Boolean);
  pop.innerHTML=`<div class="mpop-h">${f(T(p))}${p.members?`<span class="mono">${p.members.map(q=>f(T(q))).join(' · ')}</span>`:''}</div>`+
    list.map(({id,se,c})=>`<a class="mpop-i" href="#s-${id}">${ph('',thumb(c?`photos/series/${c.dir}/${c.cover||c.photos[0].file}`:coverOf(se)),null,T(c?c.name:se.name))}<span><b>${f(T(c?c.name:se.name))}</b><span class="mono">${se.year?f(se.year)+' · ':''}${(c||se).photos.length} ${T(UI.photos)}</span>${c?`<span class="mono mpop-trip">${f(T(se.name))}</span>`:''}</span></a>`).join('');
  pop.hidden=false;box.querySelectorAll('.mpt.on').forEach(b=>b.classList.remove('on'));btn.classList.add('on');pop.dataset.for=btn.dataset.mp;
  if(mapNarrow()){pop.style.left=pop.style.top='';return}
  const bw=box.clientWidth,bh=box.clientHeight,x=btn.offsetLeft,y=btn.offsetTop,pw=pop.offsetWidth,phh=pop.offsetHeight;
  let left=x+14,top=y-phh/2;if(left+pw>bw-4)left=x-14-pw;if(left<4)left=Math.max(4,Math.min(bw-pw-4,x-pw/2));
  if(top<4)top=4;if(top+phh>bh-4)top=Math.max(4,bh-phh-4);
  pop.style.left=left+'px';pop.style.top=top+'px';
}
function mapHide(box){const pop=box&&box.querySelector('.mpop');if(pop){pop.hidden=true;delete pop.dataset.for}box&&box.querySelectorAll('.mpt.on').forEach(b=>b.classList.remove('on'))}
const canHover=()=>matchMedia('(hover:hover)').matches;
document.addEventListener('mouseover',e=>{if(!canHover())return;const b=e.target.closest('.mpt');if(b){mapPop(b);return}
  const box=document.querySelector('[data-fmap]');if(box&&!e.target.closest('[data-fmap]'))mapHide(box)});
document.addEventListener('click',e=>{
  const b=e.target.closest('.mpt');
  if(b){const p=mapPoints()[+b.dataset.mp],pop=b.closest('[data-fmap]').querySelector('.mpop');
    if(p.series.length===1&&(canHover()||pop.dataset.for===b.dataset.mp)){goTo('s-'+p.series[0]);return}
    if(pop.dataset.for===b.dataset.mp&&!canHover()){mapHide(b.closest('[data-fmap]'));return}
    mapPop(b);return}
  if(!e.target.closest('.mpop'))mapHide(document.querySelector('[data-fmap]'));
});
let mapWasNarrow=mapNarrow();
addEventListener('resize',()=>{const n=mapNarrow();if(n!==mapWasNarrow){mapWasNarrow=n;const box=document.querySelector('[data-fmap]');const sc=document.querySelector('[data-fscroll]');if(sc){const sec=sc.previousElementSibling;const t=document.createElement('div');t.innerHTML=mapBlock();sec.replaceWith(t.children[0]);sc.replaceWith(t.children[0]);mapScroll()}}});
/* Pinterest 排法：放進最短的欄，再微裁每欄最後一張讓底部切齊（最多裁 15%） */
function layoutMasonry(){
  document.querySelectorAll('[data-mason]').forEach(el=>{
    const key=el.dataset.mason,all=itemsFor(key),a=+(el.dataset.from||0),b=el.dataset.to?+el.dataset.to:all.length,items=all.slice(a,b),W=el.clientWidth;if(!W||!items.length)return;
    const n=Math.min(W<720?2:3,items.length),g=12,w=(W-g*(n-1))/n;
    const cols=Array.from({length:n},()=>({h:-g,items:[]}));
    items.forEach((x,j)=>{const h=w*ratioOf(x);const c=cols.reduce((p,q)=>q.h<p.h?q:p);c.items.push({i:a+j,h});c.h+=g+h});
    const used=cols.filter(c=>c.items.length),T0=Math.min(...used.map(c=>c.h));
    if(used.every(c=>c.h-T0<=0.15*c.items[c.items.length-1].h))used.forEach(c=>{c.items[c.items.length-1].h-=c.h-T0});
    el.innerHTML=cols.map(c=>`<div class="mcol">${c.items.map(it=>`<button data-lb="${key}" data-i="${it.i}" style="height:${it.h.toFixed(1)}px">${ph('',thumb(pathFor(key,it.i)),null,altOf(itemsFor(key)[it.i]))}</button>`).join('')}</div>`).join('');
  });
}
let rz;window.addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{layoutMasonry();reveal(false)},120)});
/* hero slideshow */
let cur=0,t=0,paused=false,last=0,raf=0;const D=5000;
/* 首頁輪播：一開始只下載第一張（優先），其他張輪到前一張才開始下載 */
const heroImg=(path,i)=>`<div class="ph" data-path="${path}"><img ${i?'data-src':'src'}="${WP(path)}" alt="" decoding="async"${i?'':' fetchpriority="high"'} ${FB}></div>`;
function heroLoad(j){const im=document.querySelector(`#sl${(j+C.hero.length)%C.hero.length} img[data-src]`);if(im){im.src=im.dataset.src;im.removeAttribute('data-src')}}
function showSlide(i){
  const n=C.hero.length;cur=(i+n)%n;t=0;heroLoad(cur);
  {const k=cur+1,im=document.querySelector(`#sl${cur} img`);if(!im||im.complete)heroLoad(k);else{im.addEventListener('load',()=>heroLoad(k),{once:true});im.addEventListener('error',()=>heroLoad(k),{once:true})}}
  for(let j=0;j<n;j++){const s=document.getElementById('sl'+j),b=document.getElementById('b'+j);if(!s)return;s.classList.toggle('on',j===cur);b.style.width=j<cur?'100%':'0'}
  document.getElementById('capT').innerHTML=f(T(C.hero[cur].title));
  document.getElementById('capS').innerHTML=f(T(C.hero[cur].sub));
}
function tick(now){
  const b=document.getElementById('b'+cur);if(!b){raf=0;return}
  const dt=now-(last||now);last=now;if(!paused){t+=dt;if(t>=D)showSlide(cur+1)}
  const bb=document.getElementById('b'+cur);if(bb)bb.style.width=Math.min(100,t/D*100)+'%';
  raf=requestAnimationFrame(tick);
}
function bindHero(){
  const h=document.getElementById('hero');if(!h)return;
  showSlide(0);last=0;if(!raf)raf=requestAnimationFrame(tick);
  let down=0;
  h.addEventListener('pointerdown',e=>{if(e.target.closest('.nav,.herolink'))return;paused=true;down=performance.now()});
  h.addEventListener('pointerup',e=>{if(e.target.closest('.nav,.herolink'))return;paused=false;if(performance.now()-down<250){const r=h.getBoundingClientRect();showSlide(e.clientX-r.left>r.width/2?cur+1:cur-1)}});
  h.addEventListener('pointerleave',()=>{paused=false});
}

/* lightbox */
function shapesFor(key){
  if(key==='picks')return C.singles.map(shapeOf);
  if(key==='work')return ['img'];
  const s=findSeries(key);return s?s.photos.map(shapeOf):[];
}
function itemsFor(key){
  if(key==='picks')return C.singles;
  const s=findSeries(key);return s?s.photos:[];
}
function pathFor(key,i){
  if(key==='picks')return `photos/${C.singles[i].file}`;
  const se=findSeries(key);const p=se&&se.photos[i];return p?`photos/series/${p.dir||se.id}/${p.file}`:'';
}
function openLb(key,i){lbList=shapesFor(key);lbIdx=i;lbKey=key;
  const th=document.querySelector(`[data-lb="${key}"][data-i="${i}"] img`);
  if(!canVT()||!th){drawLb();return}
  const full=new Image();full.src=WP(lbList[i]==='img'?C.works[0].img:pathFor(key,i));
  Promise.race([full.decode().catch(()=>{}),new Promise(r=>setTimeout(r,350))]).then(()=>{
    vtClear();vtName(th,'lbimg');document.documentElement.dataset.vt='lb';
    const t=document.startViewTransition(()=>{vtClear();drawLb();vtName(document.querySelector('#lb .stage img'),'lbimg')});
    t.finished.finally(()=>{vtClear();delete document.documentElement.dataset.vt});
  });
}
let lbKey='';
function exifRow(e){
  if(!e||!Object.keys(e).length)return '';const A='–';
  const it=[[L==='zh'?'相機':'Camera',e.camera],[L==='zh'?'焦距':'Focal',e.focal],[L==='zh'?'光圈':'Aperture',e.aperture],[L==='zh'?'快門':'Shutter',e.shutter],['ISO',e.iso]];
  return `<div class="exif">${it.map(([k,v])=>`<div><span>${k}</span>${f(v||A)}</div>`).join('')}</div>`;
}
function metaFor(key,i){
  if(key==='picks')return C.singles[i];
  if(key==='work')return {place:C.works[0].place,exif:C.works[0].exif};
  const se=findSeries(key);const m=(se&&se.photos[i])||{};
  return m;
}
function drawLb(){
  closeLb();const d=document.createElement('div');d.id='lb';
  const sh=lbList[lbIdx],m=metaFor(lbKey,lbIdx),panel=lbKey==='picks';
  d.className='lb'+(panel?' panel':'');
  const body=`<img src="${WP(sh==='img'?C.works[0].img:pathFor(lbKey,lbIdx))}" ${FB} alt="">`;
  let src='';
  if(panel){const se=m.from&&findSeries(m.from),cc=m.from&&chapterOf(m.from);if(se)src=`<p style="margin:20px 0 0"><a class="lbsrc" href="#s-${m.from}">${T(UI.from)}：${sname(se)}${cc?' · '+f(T(cc.name)):''} →</a></p>`}
  const info=panel
    ?`<div class="info"><span class="label">${L==='zh'?'精選':'Selected'} ${String(lbIdx+1).padStart(2,'0')}</span><h4>${f(T(m.title))}</h4><p class="desc">${f(T(m.text))}</p><p class="place" style="margin:0 0 16px">${f(T(m.place))}</p>${exifRow(m.exif)}${src}</div>`
    :`<div class="cap2">${m.title?`<span class="place" style="font-weight:600">${f(T(m.title))}</span>`:''}${m.caption?`<span class="place" style="color:var(--paper)">${f(T(m.caption))}</span>`:''}${m.place?`<span class="place">${f(T(m.place))}</span>`:''}${exifRow(m.exif)}</div>`;
  const multi=lbList.length>1;
  d.innerHTML=`<div class="stage">${body}</div>${info}<button class="x" aria-label="Close">×</button>${multi?'<button class="pv" aria-label="Previous">‹</button><button class="nx" aria-label="Next">›</button>':''}${multi?`<div class="cnt mono">${lbIdx+1} / ${lbList.length}</div>`:''}`;
  if(!panel){const im=d.querySelector('.stage img'),cp=d.querySelector('.cap2');
    const place=()=>{if(!cp)return;cp.style.left=cp.style.top='';const md=getComputedStyle(cp).getPropertyValue('--m').trim();if(!md){cp.classList.add('on');return}const r=im.getBoundingClientRect();if(!r.width)return;const off=new DOMMatrix(getComputedStyle(im.parentNode).transform).m41;if(md==='below'){cp.style.top=(r.bottom+18)+'px'}else{cp.style.left=(r.right-off+28)+'px';cp.style.top=(r.bottom-cp.offsetHeight)+'px'}cp.classList.add('on')};
    im.addEventListener('load',place);requestAnimationFrame(place);window.addEventListener('resize',place);d._place=place}
  const a=d.querySelector('.lbsrc');if(a)a.onclick=closeLb;
  d.querySelector('.x').onclick=closeLbAnimated;
  if(multi){
    d.querySelector('.pv').onclick=()=>lbStep(-1);
    d.querySelector('.nx').onclick=()=>lbStep(1);
  }
  d.addEventListener('click',e=>{if(e.target===d||e.target.classList.contains('stage'))closeLbAnimated()});
  if(multi){
    /* 手指拖曳：照片和文字跟著手指走，放開超過門檻就翻頁，否則彈回 */
    let sx=null,sy=0,dx=0,lock=0;const parts=()=>[d.querySelector('.stage'),d.querySelector('.cap2,.info')].filter(Boolean);
    d.addEventListener('touchstart',e=>{if(e.touches.length>1){sx=null;return}const t=e.touches[0];sx=t.clientX;sy=t.clientY;dx=0;lock=0},{passive:true});
    d.addEventListener('touchmove',e=>{if(sx===null)return;const t=e.touches[0];dx=t.clientX-sx;const dy=t.clientY-sy;
      if(!lock&&(Math.abs(dx)>8||Math.abs(dy)>8))lock=Math.abs(dx)>Math.abs(dy)*1.3?1:-1;
      if(lock===1&&!reduceMotion())parts().forEach(el=>{el.style.transform=`translateX(${dx}px)`})},{passive:true});
    const end=()=>{if(sx===null)return;sx=null;
      if(lock===1&&Math.abs(dx)>50){lbStep(dx<0?1:-1);return}
      if(lock===1)parts().forEach(el=>{const from=el.style.transform;el.style.transform='';if(from&&el.animate)el.animate([{transform:from},{transform:'none'}],{duration:220,easing:'cubic-bezier(.22,.7,.18,1)'})})};
    d.addEventListener('touchend',end);d.addEventListener('touchcancel',end);
    [1,-1].forEach(k=>{const j=(lbIdx+k+lbList.length)%lbList.length;if(lbList[j]!=='img'){const im=new Image();im.src=WP(pathFor(lbKey,j))}});
  }
  const im0=d.querySelector('.stage img');if(im0)im0.alt=altOf(metaFor(lbKey,lbIdx));
  document.body.appendChild(d);
}
/* 上一張／下一張：舊的照片和文字往一邊滑出、新的從另一邊滑入（背景和頁碼不動） */
function lbStep(dir){
  const o=document.getElementById('lb');if(!o||lbList.length<2)return;
  const anim=!reduceMotion()&&!!o.animate,ghosts=[];
  if(anim)['.stage img','.cap2,.info'].forEach(sel=>{const el=o.querySelector(sel);if(!el)return;const r=el.getBoundingClientRect();if(!r.width||!r.height)return;
    const g=el.cloneNode(true);g.removeAttribute('onerror');g.classList.add('lbghost');
    g.style.cssText+=`;position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;right:auto;bottom:auto;margin:0;max-width:none;max-height:none;transform:none;visibility:visible;pointer-events:none;z-index:1;opacity:${getComputedStyle(el).opacity}`;
    ghosts.push(g)});
  lbIdx=(lbIdx+dir+lbList.length)%lbList.length;drawLb();
  if(!anim)return;
  const d=document.getElementById('lb'),D=Math.max(260,innerWidth*.5),o2={duration:400,easing:'cubic-bezier(.22,.7,.18,1)',fill:'both'};
  ghosts.forEach(g=>{d.appendChild(g);g.animate([{transform:'translateX(0)'},{transform:`translateX(${-dir*D}px)`,opacity:0}],o2).onfinish=()=>g.remove()});
  [d.querySelector('.stage'),d.querySelector('.cap2,.info')].filter(Boolean).forEach(el=>{const a=el.animate([{transform:`translateX(${dir*D}px)`,opacity:0},{transform:'translateX(0)',opacity:1}],o2);a.onfinish=()=>{a.cancel();d._place&&d._place()}});
}
function closeLb(){const o=document.getElementById('lb');if(o){if(o._place)window.removeEventListener('resize',o._place);o.remove()}}
function closeLbAnimated(){
  const o=document.getElementById('lb');if(!o)return;
  const th=document.querySelector(`[data-lb="${lbKey}"][data-i="${lbIdx}"] img`),big=o.querySelector('.stage img');
  const r=th&&th.getBoundingClientRect();
  if(!canVT()||!th||!big||r.bottom<0||r.top>innerHeight){closeLb();return}
  vtClear();vtName(big,'lbimg');document.documentElement.dataset.vt='lb';
  const t=document.startViewTransition(()=>{vtClear();closeLb();vtName(th,'lbimg')});
  t.finished.finally(()=>{vtClear();delete document.documentElement.dataset.vt});
}
document.addEventListener('keydown',e=>{if(!document.getElementById('lb'))return;if(e.key==='Escape')closeLbAnimated();if(e.key==='ArrowRight')lbStep(1);if(e.key==='ArrowLeft')lbStep(-1)});

/* router */
let pendingScroll=null;
/* 每個系列另有獨立網頁 s/<id>/（給 Google 和分享預覽用），在那裡時 START 會是 's-<id>' */
let onSub=!!window.START;
const ROOT=new URL('./',document.baseURI).href+(location.protocol==='file:'?'index.html':'');
const route=()=>location.hash?location.hash.slice(1):(onSub?window.START:'home');
function goTo(h){
  if(!onSub){location.hash=h;return}
  try{history.pushState(null,'',ROOT+'#'+h);onSub=false;navigate()}catch(_){location.href=ROOT+'#'+h}
}
document.addEventListener('click',e=>{if(!onSub)return;const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();goTo(a.getAttribute('href').slice(1))},true);
addEventListener('popstate',()=>{onSub=!!window.START&&location.href.split('#')[0]!==ROOT.split('#')[0];navigate()});
function render(){
  const h=route();lastRoute=h;
  let html;
  if(h.startsWith('s-'))html=seriesPage(h.slice(2));
  else if(h==='series')html=allPage();
  else if(h==='about')html=aboutPage();
  else html=home();
  closeLb();closeMenu();
  if(raf){cancelAnimationFrame(raf);raf=0}
  document.getElementById('app').innerHTML=html;
  document.documentElement.lang=L==='zh'?'zh-Hant':'en';
  const base=C.name.en+(L==='zh'?'｜攝影作品集':' · Photography');
  const se=h.startsWith('s-')&&findSeries(h.slice(2));
  document.title=se?`${T(se.name)} · ${base}`:h==='series'?`${T(UI.allTitle)} · ${base}`:h==='about'?`${T(UI.about)} · ${base}`:base;
  if(C.analytics&&window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:'/'+(h==='home'?'':h),title:document.title});
  bindHero();
  layoutMasonry();
  reveal(true);mapScroll();
  if(pendingScroll){const el=document.getElementById(pendingScroll);pendingScroll=null;if(el)el.scrollIntoView()}else window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
  const go=e.target.closest('[data-go]');
  if(go){const id=go.dataset.go;const el=document.getElementById(id);if(el)el.scrollIntoView({behavior:'smooth'});else{pendingScroll=id;goTo('home')}return}
  if(e.target.closest('#lang')){L=L==='zh'?'en':'zh';try{localStorage.setItem('lang',L)}catch(_){}const y=window.scrollY;render();window.scrollTo(0,y);return}
  const vb=e.target.closest('[data-ver]');if(vb){if(+vb.dataset.ver===verIdx)return;verIdx=+vb.dataset.ver;
    const swap=()=>{const el=document.querySelector('.work');if(el)el.outerHTML=workBlock(C.works[0])};
    const names=()=>{const w=document.querySelector('.work');if(!w)return;vtName(w.querySelector('.wtitle'),'wtitle');vtName(w.querySelector('.facts'),'wfacts');const l=w.querySelector('.facts + p');if(l&&l.querySelector('a.seclink'))vtName(l,'wlink')};
    if(!canVT()){swap();return}
    vtClear();names();document.documentElement.dataset.vt='ver';
    const t=document.startViewTransition(()=>{vtClear();swap();names()});
    t.finished.finally(()=>{vtClear();delete document.documentElement.dataset.vt});return}
  const lb=e.target.closest('[data-lb]');if(lb){openLb(lb.dataset.lb,+lb.dataset.i);return}
  const cp=e.target.closest('[data-copy]');
  if(cp){const v=cp.dataset.copy;const done=()=>{cp.textContent=T(UI.copied)};if(navigator.clipboard)navigator.clipboard.writeText(v).then(done,done);else done()}
});
/* 換頁動畫（瀏覽器支援 View Transitions 才有；不支援或開了「減少動態效果」就直接切換） */
const canVT=()=>!!document.startViewTransition&&!reduceMotion();
let vtSrc=null,lastRoute=null,navTo=null;
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#s-"]');vtSrc=a?a.querySelector('.ph'):null},true);
const vtClear=()=>document.querySelectorAll('[data-vtn]').forEach(el=>{el.style.viewTransitionName='';delete el.dataset.vtn});
const vtName=(el,n)=>{if(el){el.style.viewTransitionName=n;el.dataset.vtn=1}};
function navigate(){
  const from=lastRoute||'home',to=route();if(to===navTo||(from===to&&document.getElementById('app').children.length))return;navTo=to;
  if(!canVT()){render();navTo=null;return}
  const fs=from.startsWith('s-'),ts=to.startsWith('s-');
  const kind=fs&&ts?'next':ts?'enter':fs?'leave':'page';
  const root=document.documentElement;root.dataset.vt=kind;
  vtClear();
  if(kind==='enter'&&vtSrc)vtName(vtSrc,'cover');
  if(kind==='leave')vtName(document.querySelector('.sp-cover'),'cover');
  if(kind==='next')vtName(document.querySelector('.sp-cover'),'cover');
  const t=document.startViewTransition(()=>{
    vtClear();render();navTo=null;
    if(kind==='enter'||kind==='next')vtName(document.querySelector('.sp-cover'),'cover');
    if(kind==='leave'){const card=document.querySelector(`.scard[href="#${from}"] .ph`);
      if(card){vtName(card,'cover');const r=card.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)scrollTo(0,scrollY+r.top-(innerHeight-r.height)/2)}}
  });
  t.finished.finally(()=>{vtClear();delete root.dataset.vt;vtSrc=null;navTo=null});
}
window.addEventListener('hashchange',navigate);
render();

if(C.analytics){const g=document.createElement('script');g.async=true;g.src='https://gc.zgo.at/count.js';g.dataset.goatcounter=`https://${C.analytics}.goatcounter.com/count`;g.dataset.goatcounterSettings='{"no_onload":true}';g.onload=()=>{const h=route();window.goatcounter.count({path:'/'+(h==='home'?'':h),title:document.title})};document.head.appendChild(g)}
