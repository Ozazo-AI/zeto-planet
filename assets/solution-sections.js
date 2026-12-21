(() => {
  'use strict';
  const root = document.querySelector('main[data-content="solution"]');
  if (!root) return;
  const make = (tag, className='', text) => {
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=text;
    return node;
  };
  const validHref = url => /^(https:\/\/[^\s<>"']+|#[a-z0-9_-]+|[a-z0-9_-]+\.html(?:#[a-z0-9_-]+)?)$/i.test(url||'');
  const validImage = path => /^assets\/[a-z0-9_./-]+\.(?:jpe?g|png|webp|svg)$/i.test(path||'') && !path.includes('..');
  // User-authored inline markup is restricted to formatting and safe links.
  function inline(parent, value) {
    const parsed=new DOMParser().parseFromString('<div>'+String(value||'')+'</div>','text/html');
    function walk(input, output) {
      for(const child of input.childNodes){
        if(child.nodeType===3){output.append(document.createTextNode(child.textContent));continue;}
        if(child.nodeType!==1)continue;
        const tag=child.tagName.toLowerCase();
        if(!['strong','b','em','i','a','br','sup','sub'].includes(tag)){walk(child,output);continue;}
        const element=make(tag==='b'?'strong':tag==='i'?'em':tag);
        if(tag==='a'){
          const href=child.getAttribute('href');
          if(validHref(href)){element.href=href;if(href.startsWith('https://')){element.target='_blank';element.rel='noopener noreferrer';}}
        }
        if(tag!=='br')walk(child,element);
        output.append(element);
      }
    }
    walk(parsed.body.firstElementChild,parent);
  }
  function styleTitle(node,data) {
    if(!data)return;
    if(/^(\d{1,3}(?:\.\d+)?(?:px|em|rem)|clamp\([\w.,%\s-]+\))$/.test(data.fontSize||''))node.style.fontSize=data.fontSize;
    if(/^#[a-f0-9]{6}$/i.test(data.color||''))node.style.color=data.color;
    node.style.fontWeight=data.bold?'800':'400';
    node.style.fontStyle=data.italic?'italic':'normal';
  }
  function block(b) {
    switch(b.type){
      case 'formula': return window.ZetoMath.renderFormula(b);
      case 'article-grid': {
        // Category, group labels, article counts, and article data are all JSON-driven.
        const figure=make('figure','solution-risk-quote solution-article-quote');
        figure.setAttribute('aria-label',b.caption||'Constitution articles');
        const rows=Array.isArray(b.rows)?b.rows:[];
        const groups=Array.isArray(b.groups)?b.groups:[];
        const columns=Array.isArray(b.columns)?b.columns:[];
        for(const group of groups){
          const items=rows.filter(row=>row.articleCategory===group.title);
          const detail=make('details','solution-article-group');
          if(group.expanded===true)detail.open=true;
          const summary=make('summary','solution-article-group-heading');
          summary.append(make('span','solution-article-group-name',group.title||''));
          summary.append(make('span','solution-article-group-count',items.length+' '+(items.length===1?'article':'articles')));
          detail.append(summary);
          const scroller=make('div','solution-risk-scroll solution-article-group-body');
          const table=make('table','solution-risk-table solution-article-table');
          table.append(make('caption','visually-hidden',group.title+' — '+(b.caption||'Constitution articles')));
          const thead=make('thead'),header=make('tr');
          for(const column of columns)header.append(make('th','',column.label||''));
          thead.append(header);table.append(thead);
          const tbody=make('tbody');
          for(const row of items){
            const tr=make('tr');
            for(const column of columns){
              const td=make('td','',String(row[column.key]||''));
              if(column.key==='articleNumber')td.classList.add('solution-risk-number');
              tr.append(td);
            }
            tbody.append(tr);
          }
          table.append(tbody);scroller.append(table);detail.append(scroller);figure.append(detail);
        }
        return figure;
      }
      case 'risk-grid': {
        // Table contents and labels are sourced exclusively from solution.json.
        const figure=make('figure',b.type==='article-grid'?'solution-risk-quote solution-article-quote':'solution-risk-quote');
        const scroller=make('div','solution-risk-scroll');
        const table=make('table',b.type==='article-grid'?'solution-risk-table solution-article-table':'solution-risk-table');
        const caption=make('caption','visually-hidden',b.caption||'ZETO rule book');
        table.append(caption);
        const columns=Array.isArray(b.columns)?b.columns:[];
        const thead=make('thead'),header=make('tr');
        for(const column of columns)header.append(make('th','',column.label||''));
        thead.append(header);table.append(thead);
        const tbody=make('tbody');
        for(const r of b.rows||[]){
          const tr=make('tr');
          for(const column of columns){
            const cell=make('td');
            if(column.key==='rule'){
              cell.append(make('strong','solution-risk-number',r.number||''));
              cell.append(document.createTextNode(' — '+(r.name||'')));
            }else if(column.key==='structuralRisk')cell.textContent=r.structuralRisk||'';
            else if(column.key==='leadInstitution')cell.textContent=r.leadInstitution||'';
            else {cell.textContent=String(r[column.key]||'');if(column.key==='articleNumber')cell.classList.add('solution-risk-number');}
            tr.append(cell);
          }
          tbody.append(tr);
        }
        table.append(tbody);scroller.append(table);figure.append(scroller);
        return figure;
      }

      case 'image': {
        if(!b.image||!validImage(b.image.src))return make('p','content-error','Image unavailable');
        const fig=make('figure','source-figure');
        const img=make('img');img.src=b.image.src;img.alt=b.image.alt||'';img.loading='lazy';img.decoding='async';fig.append(img);
        if(b.image.caption)fig.append(make('figcaption','',b.image.caption));
        return fig;
      }
      case 'idea': {
        const card=make('article','solution-idea');const heading=make('h3','',b.title||'');
        card.append(make('span','solution-idea-number',b.number||''),heading,make('p','',b.description||''));return card;
      }
      case 'list': {
        const list=make(b.ordered?'ol':'ul');for(const item of b.items||[]){const li=make('li');inline(li,item);list.append(li);}return list;
      }
      case 'quote':{
        const quote=make('blockquote');const paragraph=make('p');inline(paragraph,b.text);quote.append(paragraph);return quote;
      }
      case 'link':{
        const link=make('a','solution-action');if(validHref(b.href))link.href=b.href;inline(link,b.text);return link;
      }
      case 'heading':{
        const heading=make(b.level===4?'h4':'h5','',b.text||'');if(b.anchor)heading.id=b.anchor;return heading;
      }
      default: {const paragraph=make('p');inline(paragraph,b.text);return paragraph;}
    }
  }
  function hero(section,mount){
    const wrapper=make('section','page-hero solution-hero');const container=make('div','container narrow');
    container.append(make('div','kicker',section.category));const heading=make('h1');
    [section.title1,section.title2].forEach((title,i)=>{
      if(!title)return;if(i)heading.append(document.createElement('br'));
      const span=make(i?'em':'span','',title.text||'');styleTitle(span,title);heading.append(span);
    });container.append(heading);
    const actions=make('div','hero-page-actions');
    for(const b of section.content||[]){if(b.type==='link')actions.append(block(b));else container.append(block(b));}
    container.append(actions);wrapper.append(container);mount.append(wrapper);
  }
  function framework(section,mount){
    const wrapper=make('section','section muted solution-framework');wrapper.id=section.anchor||'framework';
    const container=make('div','container'), introduction=make('div','section-intro'),left=make('div');
    left.append(make('div','kicker',section.category));
    const heading=make('h2','',section.title1?.text||'');styleTitle(heading,section.title1);left.append(heading);
    introduction.append(left);
    for(const b of section.content||[])if(b.type==='paragraph')introduction.append(block(b));
    container.append(introduction);const grid=make('div','framework-grid solution-framework-compact');
    for(const b of section.content||[])if(b.type==='idea')grid.append(block(b));
    container.append(grid);wrapper.append(container);mount.append(wrapper);
  }
  function article(section,mount){
    const wrapper=make('section','solution-article-section');wrapper.id=section.anchor||section.id;
    const tag=section.category==='Conclusion — The Future of the World'?'h4':'h5';
    const heading=make(tag,'',section.title1?.text||section.category);styleTitle(heading,section.title1);wrapper.append(heading);
    for(const b of section.content||[])wrapper.append(block(b));
    mount.append(wrapper);
  }
  function references(entries,mount){
    const section=make('section','shared-references solution-references');section.id='references';
    section.append(make('h4','','References'));
    const list=make('ul','solution-reference-list');
    for(const entry of entries){
      const li=make('li');const num=make('strong','reference-number',entry.number||'');
      num.style.fontWeight=entry.bold?'700':'400';num.style.fontStyle=entry.italic?'italic':'normal';
      li.append(num,document.createTextNode(' '));
      // Citation may itself include linked source titles; do not duplicate links.
      inline(li,entry.citation||'');
      if(entry.remarks)inline(li,entry.remarks);
      list.append(li);
    }
    section.append(list);mount.append(section);
  }
  Promise.all([
    fetch('data/solution.json?v=43',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Solution JSON: '+r.status);return r.json();}),
    fetch('templates/solution.html?v=25',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Solution template: '+r.status);return r.text();})
  ]).then(([data,template])=>{
    if(!Array.isArray(data.sections)||!Array.isArray(data.references))throw Error('Invalid Solution schema');
    const ids=new Set();
    for(const sec of data.sections){if(!sec.id||ids.has(sec.id)||![1,2,3].includes(sec.columns))throw Error('Invalid section schema');ids.add(sec.id);}
    root.innerHTML=template;
    const mounts={hero:root.querySelector('#solution-hero'),framework:root.querySelector('#solution-framework'),article:root.querySelector('#solution-article')};
    if(Object.values(mounts).some(v=>!v))throw Error('Solution mount missing');
    for(const sec of [...data.sections].sort((a,b)=>a.order-b.order)){
      if(sec.variant==='hero')hero(sec,mounts.hero);
      else if(sec.variant==='framework')framework(sec,mounts.framework);
      else if(sec.variant==='references')references(data.references,mounts.article);
      else article(sec,mounts.article);
    }
  }).catch(error=>{
    console.error('Solution content failed:',error);
    root.replaceChildren(make('div','container content-error','Unable to load Solution content. Please check the Solution JSON and template files.'));
  });
})();
