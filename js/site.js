// Calendar and quote validation are shared by the home page and price board.
(function () {
  'use strict';
  const zone = 'Australia/Sydney';
  const local = new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  const display = new Intl.DateTimeFormat('en-AU',{timeZone:zone,day:'numeric',month:'long',year:'numeric'});
  const sydney = d => local.format(d).replace(' ', 'T');
  function seasons(date) {
    const [year,month] = sydney(date).slice(0,7).split('-').map(Number);
    const start = year - (month<7?1:0);
    return [start,start-1,start-2].map(y=>y+'/'+String(y+1).slice(-2));
  }
  const text = v=>typeof v==='string'&&v.trim().length>0;
  function verified(sheet,now) {
    if(!sheet || sheet.approved!==true || !text(sheet.source) || !Array.isArray(sheet.rows) || !sheet.rows.length) return false;
    if(!text(sheet.asOf)||!/^\d{4}-\d{2}-\d{2}T\d\d:\d\d:\d\d\+1[01]:00$/.test(sheet.asOf))return false;
    const at = new Date(sheet.asOf);
    if (!Number.isFinite(+at) || at>now || sydney(at)!==sheet.asOf.slice(0,19) || sydney(at).slice(0,10)!==sydney(now).slice(0,10)) return false;
    return sheet.rows.every(r=>r && [r.grain,r.grade,r.zone,r.basis].every(text) && Number.isFinite(r.audPerTonne) && r.audPerTonne>=0.01);
  }
  if(typeof document==='undefined') {
    if(typeof module!=='undefined') module.exports={seasons,verified};
    return;
  }
  const one = sel=>document.querySelector(sel);
  const all = sel=>Array.from(document.querySelectorAll(sel));
  const menu = one('.menu-btn'), links=one('.nav-links');
  function toggle(open) {links.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));}
  menu.addEventListener('click',()=>toggle(!links.classList.contains('open')));
  links.addEventListener('click',()=>toggle(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){toggle(false);menu.focus()}});
  // Historic email links may carry contact details. Never forward them to a form.
  const params=new URLSearchParams(location.search);
  if (one('iframe') && location.search) {
    try { history.replaceState(null,'',location.pathname+location.hash); } catch { /* Local preview */ }
  }
  if(one('#request')) {
    const parts=[];
    for(const [key,title] of Object.entries({commodity:'Grain',grade:'Grade',tonnes:'Tonnes',delivery:'Delivery',window:'Window'})) {
      const v=(params.get(key)||'').trim();
      if(v && v.length<=72 && !/[<>{}@]/.test(v))parts.push(title+' · '+v);
    }
    const need=(params.get('need')||'').trim();
    if(!parts.length && need && need.length<=160 && !/[<>{}@]/.test(need))parts.push(need);
    if(parts.length){one('#request-text').textContent=parts.join('\n');one('#request').hidden=false;}
  }
  function board(now) {
    const sheet=window.GRAIN_DESK_BIDS;
    const valid=verified(sheet,now);
    const quotes=one('#quotes'),body=one('#quotes tbody');
    quotes.hidden=true;
    body.replaceChildren();
    one('#source').textContent='';
    one('#no-bids').hidden=valid;
    if(!valid)return;
    for(const r of sheet.rows) {
      const row=body.insertRow();
      [r.grain,r.grade,r.zone,r.basis,r.audPerTonne.toFixed(2)].forEach((v,i)=>{
        const cell=row.insertCell();cell.textContent=v;if(i===4)cell.className='num';
      });
    }
    one('#source').textContent=sheet.source+' · '+display.format(new Date(sheet.asOf))+' at '+sheet.asOf.slice(11,16)+' Sydney time · Indicative only. Confirm a firm bid with Jack.';
    quotes.hidden=false;
  }
  function refresh() {
    const now=new Date(), [current,previous,older]=seasons(now);
    all('[data-market-day]').forEach(el=>el.textContent=display.format(now));
    all('[data-year]').forEach(el=>el.textContent=sydney(now).slice(0,4));
    all('[data-harvest]').forEach(el=>el.textContent=current+' harvest');
    const hint=one('#season-guide');
    if(hint)hint.textContent='Enter '+current+' for this crop. For carryover grain, use the actual season, such as '+previous+', '+older+' or earlier.';
    if(one('#bids'))board(now);
  }
  refresh();
  window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',refresh);
  window.setInterval(refresh,30000);
  if(one('#feed')){
    const labels={au:'Australian grain',world:'Black Sea and world',agtech:'Agtech briefing'};
    function render(feed) {
      const list=one('#feed');
      if(!Array.isArray(window.GB_NEWS))return;
      list.replaceChildren();
      for(const n of window.GB_NEWS) {
        if(feed!=='all' && n.feed!==feed)continue;
        const article=document.createElement('article');article.className='news-item';
        for(const [tag,copy,cls] of [['p',labels[n.feed]+' · '+n.date,'meta'],['h2',n.title,''],['p',n.summary,''],['p',n.source,'credit']]) {
          if(copy){const child=document.createElement(tag);child.textContent=copy;child.className=cls;article.append(child);}
        }
        list.append(article);
      }
      if(!list.children.length)list.textContent='No reports in this section yet.';
    }
    all('.news-tab').forEach(btn=>btn.addEventListener('click',()=>{
      all('.news-tab').forEach(other=>{other.classList.toggle('sel',other===btn);other.setAttribute('aria-pressed',String(other===btn));});
      render(btn.dataset.feed);
    }));
    render('all');
  }
})();

// Inbound chat belongs on the four public enquiry pages only.
(function () {
  'use strict';
  const pages = ['/', '/index.html', '/sell.html', '/buy.html', '/founding-growers.html'];
  if (!pages.includes(window.location.pathname)) return;
  if (document.querySelector('script[data-widget-id="6b206035997a66bd187b7dd5"]')) return;
  const chat = document.createElement('script');
  chat.src = 'https://widgets.leadconnectorhq.com/loader.js';
  chat.dataset.resourcesUrl = 'https://widgets.leadconnectorhq.com/chat-widget/loader.js';
  chat.dataset.widgetId = '6b206035997a66bd187b7dd5';
  chat.async = true;
  document.body.appendChild(chat);
})();
