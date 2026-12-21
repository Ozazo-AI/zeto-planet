(() => {
  'use strict';
  const root = document.querySelector('main[data-content="origin"]');
  if (!root) return;
  const el = (tag, cls, value) => { const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const validHref = url => /^(https:\/\/[^\s<>"']+|#[a-z0-9_-]+|[a-z0-9_-]+\.html(?:#[a-z0-9_-]+)?)$/i.test(url||'');
  const validImage = path => /^assets\/[a-z0-9_./-]+\.(?:jpe?g|png|webp|svg)$/i.test(path||'') && !path.includes('..');
  function rich(parent,value) {
    const doc=new DOMParser().parseFromString('<div>'+String(value||'')+'</div>','text/html');
    function walk(node,out){
      for(const child of node.childNodes){
        if(child.nodeType===3){out.append(document.createTextNode(child.textContent));continue;}
        if(child.nodeType!==1)continue;
        const tag=child.tagName.toLowerCase();
        if(!['strong','b','em','i','a','br'].includes(tag)){walk(child,out);continue;}
        const next=el(tag==='b'?'strong':tag==='i'?'em':tag);
        if(tag==='a'){
          const href=child.getAttribute('href');
          if(validHref(href)){next.href=href;if(href.startsWith('https://')){next.target='_blank';next.rel='noopener noreferrer';}}
        }
        if(tag!=='br')walk(child,next);
        out.append(next);
      }
    }
    walk(doc.body.firstElementChild,parent);
  }
  function styleTitle(node,t){
    if(!t)return;
    if(/^((\d{1,3}(\.\d+)?(px|rem|em))|clamp\([\w.,%\s-]+\))$/.test(t.fontSize||''))node.style.fontSize=t.fontSize;
    if(/^#[0-9a-f]{6}$/i.test(t.color||''))node.style.color=t.color;
    node.style.fontWeight=t.bold?'800':'400';node.style.fontStyle=t.italic?'italic':'normal';
  }
  function block(b){
    if(b.type==='heading') {const n=el(b.level===4?'h4':'h5','',b.text||'');if(b.anchor)n.id=b.anchor;return n;}
    if(b.type==='image'){
      const i=b.image;
      if(!i || !validImage(i.src))return el('p','','Image unavailable');
      const fig=el('figure','source-figure');const img=el('img');img.src=i.src;img.alt=i.alt||'';img.loading='lazy';img.decoding='async';fig.append(img);
      if(i.caption)fig.append(el('figcaption','',i.caption));return fig;
    }
    if(b.type==='list'){
      const list=el(b.ordered?'ol':'ul');for(const item of (b.items||[])){const li=el('li');rich(li,item);list.append(li);}return list;
    }
    if(b.type==='person'){
      const n=el('div','origin-thinker');n.append(el('b','',b.name||''),el('span','',b.description||''));return n;
    }
    if(b.type==='formula') {
      if(window.ZetoMath?.renderFormula) return window.ZetoMath.renderFormula(b);
      const fallback=el('div','zeto-math');
      fallback.dataset.zetoFormula = String(b.expression||b.text||'').replace(/^\s*\$\$|\$\$\s*$/g,'').trim();
      fallback.textContent='\\['+fallback.dataset.zetoFormula+'\\]';
      return fallback;
    }
    if(b.type==='link'){
      const a=el('a','origin-action');if(validHref(b.href))a.href=b.href;rich(a,b.text);return a;
    }
    if(b.type==='quote'){
      const q=el('blockquote');const p=el('p');rich(p,b.text);q.append(p);return q;
    }
    const p=el('p');rich(p,b.text);
    if(!b.image || !validImage(b.image.src))return p;
    const wrapper=el('div','origin-content-with-image');
    const figure=block({type:'image',image:b.image});
    if(b.imagePosition==='before')wrapper.append(figure,p);
    else wrapper.append(p,figure);
    return wrapper;
  }
  function renderHero(s,mount){
    const section=el('section','page-hero origin-hero');section.id=s.anchor||s.id;
    const wrap=el('div','container narrow');wrap.append(el('div','kicker',s.category));const h=el('h1');
    for(const [index,t] of [s.title1,s.title2].entries())if(t){if(index)h.append(document.createElement('br'));const child=el(index?'em':'span','',t.text||'');styleTitle(child,t);h.append(child);}
    wrap.append(h);for(const b of s.content||[])wrap.append(block(b));section.append(wrap);mount.append(section);
  }
  function renderThinkers(s,mount){
    const section=el('section','thinkers-section');section.id=s.id;const container=el('div','container');
    container.append(el('div','kicker',s.category));const strip=el('div','thinker-strip');
    (s.content||[]).forEach(b=>strip.append(block(b)));container.append(strip);section.append(container);mount.append(section);
  }
  function renderArticle(s,mount){
    const section=el('section','origin-article-section');section.id=s.anchor||s.id;
    const heading=el(s.headingLevel===3?'h3':'h4','',s.title1?.text||s.category);
    styleTitle(heading,s.title1);section.append(heading);
    for(const b of s.content||[])section.append(block(b));mount.append(section);
  }
  function renderReferences(refs,mount){
    const section=el('section','origin-references');section.id='references-epilogue';section.append(el('h4','','References'));
    const list=el('ul','origin-reference-list');
    for(const r of refs){
      const li=el('li');const tag=el('span','reference-number',r.number||'');tag.style.fontWeight=r.bold?'700':'400';tag.style.fontStyle=r.italic?'italic':'normal';li.append(tag,document.createTextNode(' '));
      rich(li,r.citation||'');
      if(r.hyperlinkText){
        const link=el('a','',r.hyperlinkText);if(validHref(r.hyperlink)){link.href=r.hyperlink;link.rel='noopener noreferrer';link.target='_blank';}
        li.append(link);
      }
      rich(li,r.remarks||'');list.append(li);
    }
    section.append(list);mount.append(section);
  }
  Promise.all([
    fetch('data/origin.json?v=33',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('JSON '+r.status);return r.json();}),
    fetch('templates/origin.html?v=33',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Template '+r.status);return r.text();})
  ]).then(([data,template])=>{
    if(!Array.isArray(data.sections)||!Array.isArray(data.references))throw Error('Invalid Origin schema');
    const ids=new Set();for(const s of data.sections){if(!s.id||ids.has(s.id)||![1,2,3].includes(s.columns))throw Error('Section schema invalid');ids.add(s.id);}
    root.innerHTML=template;
    const hero=root.querySelector('#origin-hero'), thinkers=root.querySelector('#origin-thinkers'),article=root.querySelector('#origin-article'),side=root.querySelector('#origin-sidebar');
    if(!hero||!thinkers||!article||!side)throw Error('Origin mount missing');
    for(const s of [...data.sections].sort((a,b)=>a.order-b.order)){
      if(s.variant==='hero')renderHero(s,hero);
      else if(s.variant==='thinkers')renderThinkers(s,thinkers);
      else renderArticle(s,article);
    }
    const navSections=data.sections.filter(s=>s.variant==='article'&&/^(Karl Marx|John Maynard Keynes|Elinor Ostrom|Amartya Sen|Herman Daly|Kate Raworth)/.test(s.category));
    for(const s of navSections){const a=el('a','',s.category.replace(/\s*\(.*$/,''));a.href='#'+(s.anchor||s.id);side.append(a);}
    const link=el('a','','References');link.href='#references-epilogue';side.append(link);
    renderReferences(data.references,article);
  }).catch(err=>{console.error('Origin load failed',err);root.replaceChildren(el('div','container content-error','Unable to load Origin content. Check data/origin.json and templates/origin.html.'));});
})();
