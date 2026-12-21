(() => {
  'use strict';
  const root = document.querySelector('main[data-content="index"]');
  if (!root) return;
  const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const child=(parent,tag,cls,text)=>{const n=node(tag,cls,text);parent.append(n);return n;};
  // The JSON supports only inline emphasis. It cannot execute scripts or introduce arbitrary HTML.
  function rich(parent,text){
    const doc=new DOMParser().parseFromString('<div>'+String(text||'')+'</div>','text/html');
    function walk(source,dest){for(const ch of source.childNodes){if(ch.nodeType===3)dest.append(document.createTextNode(ch.textContent));else if(ch.nodeType===1){let tag={STRONG:'strong',B:'strong',EM:'em',I:'em'}[ch.tagName];if(tag){let el=node(tag);walk(ch,el);dest.append(el);}else walk(ch,dest);}}}
    walk(doc.body.firstElementChild,parent);
  }
  function addImage(parent,img,cls=''){if(!img?.src || !/^assets\/[\w./-]+\.(webp|png|jpg|jpeg)$/i.test(img.src))return;const i=node('img',cls);i.src=img.src;i.alt=img.alt||'';i.loading='lazy';i.decoding='async';parent.append(i);return i;}
  function titleValue(t){return typeof t==='string'?t:(t&&typeof t.text==='string'?t.text:'');}
  function titleStyle(n,t){
    if(!t||typeof t!=='object')return;
    if(/^#[0-9a-f]{6}$/i.test(t.color||''))n.style.color=t.color;
    if(/^(?:\d{1,3}(?:\.\d+)?(?:px|rem|em)|clamp\([\w,.%\s-]+\))$/.test(t.fontSize||''))n.style.fontSize=t.fontSize;
    if(typeof t.bold==='boolean')n.style.fontWeight=t.bold?'800':'400';
    if(typeof t.italic==='boolean')n.style.fontStyle=t.italic?'italic':'normal';
  }
  function title(parent,s,tag='h2'){
    if(!titleValue(s.title1)&&!titleValue(s.title2))return;
    const h=child(parent,tag);
    [s.title1,s.title2].forEach((t,i)=>{const value=titleValue(t);if(!value)return;if(i)h.append(document.createElement('br'));const span=child(h,'span','',value);titleStyle(span,t);});return h;
  }
  function applySectionColors(element,s){
    const c=s.colors||{};
    const safeColor=v=>typeof v==='string' && /^#[0-9a-f]{6}$/i.test(v);
    if(safeColor(c.backgroundColor))element.style.setProperty('--section-bg',c.backgroundColor);
    if(safeColor(c.textColor))element.style.setProperty('--section-text',c.textColor);
    if(safeColor(c.eyebrowColor))element.style.setProperty('--section-eyebrow',c.eyebrowColor);
    if(safeColor(c.emphasisColor))element.style.setProperty('--section-emphasis',c.emphasisColor);
  }
  function paragraphs(where,s,cls=''){for(const b of s.content||[]){if(b.type==='formula'){where.append(window.ZetoMath.renderFormula(b));}else if(b.type==='paragraph'){const p=child(where,'p',b.role==='note'?'micro-note':cls);rich(p,b.text);}}}
  function sectionHead(container,s){const header=child(container,'div','section-intro');const left=child(header,'div');child(left,'div','kicker',s.category.toUpperCase());title(left,s);const desc=child(header,'div','section-description');paragraphs(desc,s);return header;}
  function action(where,a){if(!/^(?:[a-z0-9_-]+\.html(?:#[\w-]+)?|#[\w-]+)$/i.test(a.href||''))return;const link=child(where,'a','btn '+(a.variant||'secondary'),a.text||'Read more');link.href=a.href;}
  function renderHero(s){const section=child(root,'section','hero');const container=child(section,'div','container hero-grid');const copy=child(container,'div','hero-copy');const eyebrow=child(copy,'div','eyebrow');child(eyebrow,'span','eyebrow-dot');child(eyebrow,'span','',s.eyebrow);title(copy,s,'h1');(s.content||[]).forEach((b,i)=>{if(b.type==='formula')copy.append(window.ZetoMath.renderFormula(b));else{const para=child(copy,'p',i?'hero-description':'hero-lede');rich(para,b.text);}});const actions=child(copy,'div','actions');(s.actions||[]).forEach(a=>action(actions,a));const tags=child(copy,'div','hero-meta');(s.tags||[]).forEach((t,i)=>{if(i)child(tags,'i');child(tags,'span','',t);});const visual=child(container,'div','hero-visual');child(visual,'div','orbit orbit-one');child(visual,'div','orbit orbit-two');const disc=child(visual,'div','hero-disc');addImage(disc,s.image);(s.notes||[]).forEach((n,i)=>{const note=child(visual,'div','floating-note '+(i?'note-two':'note-one'));child(note,'span','note-symbol',n.icon);const text=child(note,'span');child(text,'b','',n.title);child(text,'small','',n.description);});}
  function renderStatement(s){const wrap=child(root,'section','statement home-statement-themed');applySectionColors(wrap,s);const row=child(wrap,'div','container statement-layout');child(row,'div','kicker',s.category.toUpperCase());const quote=child(row,'p');(s.content||[]).forEach(c=>{if(c.type==='formula')row.append(window.ZetoMath.renderFormula(c));else rich(quote,c.text);});}
  function renderDimensions(s){const wrap=child(root,'section','section');const c=child(wrap,'div','container');sectionHead(c,s);const cards=child(c,'div','two-cards');(s.cards||[]).forEach(item=>{const card=child(cards,'article','principle-card');child(card,'div','number',item.number+' / '+item.label);child(card,'div','principle-icon '+item.theme,item.symbol);child(card,'h3','',item.title);child(card,'p','',item.description);child(card,'span','card-end',item.footer);});const figure=child(c,'figure','dimensions-banner');addImage(figure,s.banner);}
  function renderFramework(s){const wrap=child(root,'section','section muted');wrap.id=s.anchor||'framework';const c=child(wrap,'div','container');sectionHead(c,{...s,content:(s.content||[]).filter(b=>b.type==='paragraph')});const grid=child(c,'div','framework-grid');(s.cards||[]).forEach(v=>{const card=child(grid,'article');child(card,'span','',v.number);child(card,'h3','',v.title);child(card,'p','',v.description);});(s.content||[]).filter(b=>b.type==='image').forEach(b=>{const figure=child(c,'div','figure-panel');const img=addImage(figure,b.image);if(img){img.onerror=()=>figure.style.display='none';if(b.image.caption)child(figure,'p','',b.image.caption);}});}
  function renderPreamble(s){const wrap=child(root,'section','section muted home-preamble-section');const c=child(wrap,'div','container article-body home-preamble-wrap');const heading=titleValue(s.title1)?child(c,'h2','home-preamble-title',titleValue(s.title1)):null;if(heading)titleStyle(heading,s.title1);const quote=child(c,'blockquote','home-preamble');quote.setAttribute('aria-label','Preamble of the Constitution of Planet ZETO');paragraphs(quote,s);}
  function renderIndex(s){const wrap=child(root,'section','section');const c=child(wrap,'div','container');sectionHead(c,{...s,content:(s.content||[]).filter(b=>b.role!=='note')});const grid=child(c,'div','index-grid');(s.indicators||[]).forEach(v=>{const card=child(grid,'div','index-main');const num=child(card,'div','index-number');child(num,'span','',String(v.value));child(num,'span','',v.unit);child(card,'h3','',v.title);child(card,'p','',v.description);child(card,'div','index-bar '+v.theme);});(s.content||[]).filter(b=>b.role==='note').forEach(b=>child(c,'p','micro-note',b.text));}
  function renderJourney(s){const wrap=child(root,'section','journey home-journey-themed');applySectionColors(wrap,s);const grid=child(wrap,'div','container journey-grid');const head=child(grid,'div');child(head,'div','kicker',s.category.toUpperCase());title(head,s);paragraphs(head,s);const links=child(grid,'div','journey-links');(s.links||[]).forEach(item=>{if(!/^[a-z0-9_-]+\.html$/i.test(item.href||''))return;const a=child(links,'a');a.href=item.href;const t=child(a,'span');child(t,'b','',item.title);child(t,'small','',item.description);child(a,'span','','↗');});}
  function renderTeaser(s){const wrap=child(root,'section','section solution-teaser');const c=child(wrap,'div','container');sectionHead(c,s);(s.actions||[]).forEach(a=>action(c,a));}
  const views={hero:renderHero,statement:renderStatement,dimensions:renderDimensions,framework:renderFramework,preamble:renderPreamble,index:renderIndex,journey:renderJourney,teaser:renderTeaser};
  fetch('data/index.json?v=30',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Home JSON HTTP '+r.status);return r.json();}).then(data=>{
    if(!Array.isArray(data.sections))throw Error('Missing sections array');
    const orders=new Set(),ids=new Set();data.sections.forEach(s=>{if(orders.has(s.order)||ids.has(s.id))throw Error('Duplicate section order/id');orders.add(s.order);ids.add(s.id);if(!views[s.variant])throw Error('Unknown section variant '+s.variant);});
    root.replaceChildren();data.sections.slice().sort((a,b)=>a.order-b.order).forEach(s=>views[s.variant](s));
  }).catch(error=>{root.replaceChildren();const message=child(root,'div','container content-error');child(message,'h2','','Home content unavailable');child(message,'p','','Please check data/index.json and reload.');console.error('ZETO Home:',error);});
})();
