(() => {
  'use strict';
  const root=document.querySelector('main[data-content="problem"]');
  if(!root)return;
  const make=(tag,cls='',text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const safeHref=u=>/^(https:\/\/[^\s<>"']+|#[a-z0-9_-]+|[a-z0-9_-]+\.html(?:#[a-z0-9_-]+)?)$/i.test(u||'');
  const safeImg=u=>/^assets\/[a-z0-9_./-]+\.(jpe?g|png|webp|svg)$/i.test(u||'')&&!u.includes('..');
  // The only tags interpreted from JSON are harmless inline formatting and safe links.
  function inline(parent,html){
    const doc=new DOMParser().parseFromString('<div>'+String(html||'')+'</div>','text/html');
    const copy=(from,to)=>{
      for(const child of from.childNodes){
        if(child.nodeType===3){to.append(document.createTextNode(child.textContent));continue;}
        if(child.nodeType!==1)continue;
        const tag=child.tagName.toLowerCase();
        if(!['strong','b','em','i','a','br','sup','sub'].includes(tag)){copy(child,to);continue;}
        const result=make(tag==='b'?'strong':tag==='i'?'em':tag);
        if(tag==='a'){
          const href=child.getAttribute('href');
          if(!safeHref(href)){copy(child,to);continue;}
          result.href=href;
          if(href.startsWith('https://')){result.target='_blank';result.rel='noopener noreferrer';}
        }
        if(tag!=='br')copy(child,result);
        to.append(result);
      }
    };
    copy(doc.body.firstElementChild,parent);
  }
  function titleStyle(node,t){
    if(!t)return;
    if(/^(\d{1,3}(?:\.\d+)?(?:px|rem|em)|clamp\([\w.,%\s-]+\))$/.test(t.fontSize||''))node.style.fontSize=t.fontSize;
    if(/^#[0-9a-f]{6}$/i.test(t.color||''))node.style.color=t.color;
    node.style.fontWeight=t.bold?'800':'400';node.style.fontStyle=t.italic?'italic':'normal';
  }
  function block(b){
    if(b.type==='formula')return window.ZetoMath.renderFormula(b);
    if(b.type==='image'){
      if(!b.image||!safeImg(b.image.src))return make('p','content-error','Image unavailable');
      const fig=make('figure','source-figure'),img=make('img');img.src=b.image.src;img.alt=b.image.alt||'';img.loading='lazy';img.decoding='async';fig.append(img);
      if(b.image.caption)fig.append(make('figcaption','',b.image.caption));return fig;
    }
    if(b.type==='list'){
      const list=make(b.ordered?'ol':'ul');for(const item of b.items||[]){const li=make('li');inline(li,item);list.append(li);}return list;
    }
    if(b.type==='quote'){
      const quote=make('blockquote'),p=make('p');inline(p,b.text);quote.append(p);return quote;
    }
    if(b.type==='heading'){
      const heading=make(b.level===4?'h4':'h5','',b.text||'');if(b.anchor)heading.id=b.anchor;return heading;
    }
    if(b.type==='link'){
      const link=make('a','problem-action');if(safeHref(b.href))link.href=b.href;inline(link,b.text);return link;
    }
    const p=make('p');inline(p,b.text);return p;
  }
  function hero(sec,mount){
    const s=make('section','page-hero'),container=make('div','container narrow');
    container.append(make('div','kicker',sec.category));const h=make('h1');
    [sec.title1,sec.title2].forEach((t,i)=>{if(!t)return;if(i)h.append(document.createElement('br'));const span=make(i?'em':'span','',t.text||'');titleStyle(span,t);h.append(span);});container.append(h);
    const actions=make('div','hero-page-actions');for(const b of sec.content||[]){if(b.type==='link')actions.append(block(b));else container.append(block(b));}container.append(actions);s.append(container);mount.append(s);
  }
  function facts(sec,mount){
    const s=make('section','fact-band'),wrap=make('div','container three-facts');
    for(const b of sec.content||[]){const item=make('div');item.append(make('b','',b.number||''));const p=make('span');inline(p,b.description);item.append(p);wrap.append(item);}s.append(wrap);mount.append(s);
  }
  function article(sec,mount){
    const s=make('section','problem-article-section');if(sec.anchor)s.id=sec.anchor;
    const h=make(sec.category.startsWith('Future of')?'h3':'h4','',sec.title1?.text||sec.category);titleStyle(h,sec.title1);s.append(h);
    for(const b of sec.content||[])s.append(block(b));mount.append(s);
  }
  function references(refs,mount){
    const s=make('section','shared-references problem-references');s.id='references';s.append(make('h4','','References'));
    const list=make('ol','problem-reference-list');
    for(const ref of refs){
      const li=make('li');li.id='reference-'+(ref.number||'').replace(/\D/g,'');
      const num=make('span','problem-reference-number',ref.number||'');num.style.fontWeight=ref.bold?'700':'400';num.style.fontStyle=ref.italic?'italic':'normal';li.append(num,document.createTextNode(' '));
      inline(li,ref.citation||'');if(ref.remarks)inline(li,ref.remarks);list.append(li);
    }
    s.append(list);mount.append(s);
  }
  Promise.all([
    fetch('data/problem.json?v=26',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('JSON '+r.status);return r.json();}),
    fetch('templates/problem.html?v=26',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Template '+r.status);return r.text();})
  ]).then(([data,template])=>{
    if(!Array.isArray(data.sections)||!Array.isArray(data.references))throw Error('Invalid Problem schema');
    const ids=new Set();for(const sec of data.sections){if(!sec.id||ids.has(sec.id)||![1,2,3].includes(sec.columns))throw Error('Invalid Problem section');ids.add(sec.id);}
    root.innerHTML=template;
    const mounts={hero:root.querySelector('#problem-hero'),facts:root.querySelector('#problem-facts'),article:root.querySelector('#problem-article')};
    if(Object.values(mounts).some(v=>!v))throw Error('Mount not found');
    for(const sec of [...data.sections].sort((a,b)=>a.order-b.order)){
      if(sec.variant==='hero')hero(sec,mounts.hero);
      else if(sec.variant==='facts')facts(sec,mounts.facts);
      else if(sec.variant==='references')references(data.references,mounts.article);
      else article(sec,mounts.article);
    }
    const sidebar=root.querySelector('#problem-navigation');
    if(sidebar){sidebar.append(make('div','kicker','ON THIS PAGE'));
      for(const sec of data.sections.filter(s=>s.variant==='article'&&['Capitalism','Government for Whom?','Concept of Government'].includes(s.category))){const a=make('a','',sec.category);a.href='#'+sec.anchor;sidebar.append(a);}
      const a=make('a','','References');a.href='#references';sidebar.append(a);
    }
  }).catch(err=>{console.error('Problem load failed:',err);root.replaceChildren(make('div','container content-error','Unable to load Problem content. Check data/problem.json and templates/problem.html.'));});
})();
