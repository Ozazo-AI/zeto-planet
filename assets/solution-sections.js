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
        // Derive grouping from article rows, even if an older deployed JSON lacks b.groups.
        // Keep any explicit JSON group ordering and append categories added later.
        const explicitGroups=Array.isArray(b.groups)?b.groups:[];
        const groups=[];
        const seen=new Set();
        for(const group of explicitGroups){
          const title=String(group.title||'').trim();
          if(!title||seen.has(title))continue;
          groups.push({...group,title});seen.add(title);
        }
        for(const row of rows){
          const title=String(row.articleCategory||'').trim();
          if(!title||seen.has(title))continue;
          groups.push({title,expanded:false});seen.add(title);
        }
        const columns=Array.isArray(b.columns)&&b.columns.length===3&&
          ['articleNumber','articleName','description'].every(key=>b.columns.some(col=>col.key===key))
          ? b.columns : [
            {key:'articleNumber',label:'Article Number'},
            {key:'articleName',label:'Name'},
            {key:'description',label:'One-line Description'}
          ];
        if(!rows.length||!groups.length){
          return make('p','content-error','The Constitution article data could not be loaded.');
        }
        for(const group of groups){
          const items=rows.filter(row=>String(row.articleCategory||'').trim()===group.title);
          if(!items.length)continue;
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

      case 'framework-carousel': {
        const slides=Array.isArray(b.slides)?b.slides:[];
        if(!slides.length)return make('p','content-error','No framework carousel slides configured.');
        const region=make('section','solution-ideas-carousel');region.id=b.id||'zeto-ideas-carousel';
        region.setAttribute('aria-roledescription','carousel');region.setAttribute('aria-label',b.title||'ZETO ideas');
        region.tabIndex=0;
        const head=make('div','solution-carousel-heading');
        head.append(make('h3','',b.title||'Explore the framework'));
        if(b.intro)head.append(make('p','',b.intro));
        region.append(head);
        const viewport=make('div','solution-carousel-viewport');
        const cards=slides.map((slide,index)=>{
          const card=make('article','solution-carousel-slide');
          card.setAttribute('role','group');card.setAttribute('aria-roledescription','slide');
          card.setAttribute('aria-label',(index+1)+' of '+slides.length+': '+(slide.title||''));
          card.hidden=index!==0;
          const visual=make('div','solution-carousel-visual');
          if(slide.image && validImage(slide.image.src)){
            const img=make('img');img.src=slide.image.src;img.alt=slide.image.alt||slide.title||'';
            img.loading=index===0?'eager':'lazy';img.decoding='async';
            if(validImage(slide.image.fallbackSrc)){
              const fallback=slide.image.fallbackSrc;
              img.addEventListener('error',()=>{if(img.src.endsWith(fallback))return;img.src=fallback;},{once:true});
            }
            visual.append(img);
          }
          const details=make('div','solution-carousel-copy');
          const titleLine=make('div','solution-carousel-title-line');
          const number=make('span','solution-carousel-number',String(slide.number ?? String(index).padStart(2,'0')));
          number.setAttribute('aria-label','Idea number '+number.textContent);
          const slideTitle=make('h4','',slide.title||'');
          titleLine.append(number,slideTitle);
          const explanation=make('p','solution-carousel-description',slide.description||'');
          details.append(titleLine,explanation);
          card.append(visual,details);viewport.append(card);return card;
        });
        region.append(viewport);
        const footer=make('div','solution-carousel-controls');
        const prev=make('button','solution-carousel-arrow','‹');prev.type='button';prev.setAttribute('aria-label','Previous idea');
        const next=make('button','solution-carousel-arrow','›');next.type='button';next.setAttribute('aria-label','Next idea');
        const indicator=make('span','solution-carousel-status');indicator.setAttribute('aria-live','polite');
        const dots=make('div','solution-carousel-dots');dots.setAttribute('aria-label','Select carousel slide');
        const buttons=slides.map((slide,i)=>{
          const dot=make('button','solution-carousel-dot');dot.type='button';
          dot.setAttribute('aria-label','Show slide '+(i+1)+': '+(slide.title||''));
          dots.append(dot);return dot;
        });
        footer.append(prev,indicator,dots,next);region.append(footer);
        let current=Math.max(0,Math.min(slides.length-1,Number(b.initialSlide)||0));
        const update=(index)=>{
          current=Math.max(0,Math.min(slides.length-1,index));
          cards.forEach((card,i)=>{card.hidden=i!==current;});
          buttons.forEach((dot,i)=>{dot.classList.toggle('is-active',i===current);dot.setAttribute('aria-current',i===current?'true':'false');});
          indicator.textContent=(current+1)+' / '+slides.length;
          prev.disabled=current===0;next.disabled=current===slides.length-1;
        };
        prev.addEventListener('click',()=>update(current-1));next.addEventListener('click',()=>update(current+1));
        buttons.forEach((dot,i)=>dot.addEventListener('click',()=>update(i)));
        region.addEventListener('keydown',event=>{
          if(event.key==='ArrowLeft'){event.preventDefault();update(current-1);}
          if(event.key==='ArrowRight'){event.preventDefault();update(current+1);}
        });
        let startX=null;
        viewport.addEventListener('touchstart',e=>{startX=e.touches[0]?.clientX??null;},{passive:true});
        viewport.addEventListener('touchend',e=>{
          if(startX===null)return;
          const delta=(e.changedTouches[0]?.clientX??startX)-startX;startX=null;
          if(Math.abs(delta)>45)update(current+(delta<0?1:-1));
        },{passive:true});
        update(current);
        return region;
      }
      case 'youtube-video': {
        // Only allow a plain YouTube video ID, never an arbitrary embed URL.
        const id=String(b.videoId||'');
        if(!/^[A-Za-z0-9_-]{11}$/.test(id))return make('p','content-error','Video unavailable');
        const figure=make('figure','solution-video-figure');
        const frame=make('div','solution-video-frame');
        const iframe=make('iframe');
        iframe.src='https://www.youtube-nocookie.com/embed/'+id;
        iframe.title=b.title||'ZETO Planet introduction video';
        iframe.loading='lazy';
        iframe.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen=true;
        iframe.referrerPolicy='strict-origin-when-cross-origin';
        frame.append(iframe);
        figure.append(frame);
        if(b.caption)figure.append(make('figcaption','solution-video-caption',String(b.caption)));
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
    container.append(grid);
    for(const b of section.content||[]){
      if(b.type==='framework-carousel')container.append(block(b));
      if(b.type==='youtube-video'){
        const media=make('section','solution-framework-video');
        if(b.heading)media.append(make('h3','',b.heading));
        media.append(block(b));
        container.append(media);
      }
    }
    wrapper.append(container);mount.append(wrapper);
  }
  function article(section,mount){
    const wrapper=make('section','solution-article-section');wrapper.id=section.anchor||section.id;
    const tag=section.category==='Conclusion — The Future of the World'?'h4':'h5';
    if(!section.hideHeading){const heading=make(tag,'',section.title1?.text||section.category);styleTitle(heading,section.title1);wrapper.append(heading);}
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
  // Section navigation derives its destinations from the same JSON as the article.
  // No duplicate anchors or hard-coded links need maintaining in the HTML.
  function renderContents(sections, mount) {
    if (!mount) return;
    const names = new Map([
      [3, 'ZETO Planet'],
      [4, 'Two Dimensions'],
      [5, 'Hierarchy'],
      [6, 'Economic Org'],
      [7, 'Constitution'],
      [8, 'Structural Risk'],
      [9, 'Automation Risk'],
      [10, 'Prosperity Index'],
      [11, 'Artificial Intelligence'],
      [12, 'Safe Guards'],
      [13, 'Conclusion'],
      [15, 'References']
    ]);
    const details=make('details','solution-toc-details');
    details.open=window.matchMedia('(min-width: 901px)').matches;
    const summary=make('summary','solution-toc-summary','ON THIS PAGE');
    details.append(summary);
    const nav=make('nav','solution-toc-links');
    nav.setAttribute('aria-label','Solution page sections');
    const links=[];
    for (const section of sections) {
      const label=names.get(section.order);
      if(!label || !section.anchor)continue;
      const a=make('a','',label);
      a.href='#'+encodeURIComponent(section.anchor);
      nav.append(a);
      links.push({anchor:section.anchor,element:a});
      a.addEventListener('click',()=>{
        if(window.matchMedia('(max-width: 900px)').matches)details.open=false;
      });
    }
    details.append(nav);
    mount.replaceChildren(details);
    // Identify the current section without altering the page's scroll behaviour.
    let scheduled=false;
    function updateActive(){
      scheduled=false;
      const offset=155;
      let active=links[0]?.anchor;
      for(const item of links){
        const target=document.getElementById(item.anchor);
        if(target && target.getBoundingClientRect().top<=offset)active=item.anchor;
      }
      for(const item of links){
        const isActive=item.anchor===active;
        item.element.classList.toggle('is-active',isActive);
        if(isActive)item.element.setAttribute('aria-current','location');
        else item.element.removeAttribute('aria-current');
      }
    }
    function scheduleUpdate(){if(!scheduled){scheduled=true;requestAnimationFrame(updateActive);}}
    window.addEventListener('scroll',scheduleUpdate,{passive:true});
    window.addEventListener('resize',scheduleUpdate,{passive:true});
    updateActive();
  }
  Promise.all([
    fetch('data/solution.json?v=56',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Solution JSON: '+r.status);return r.json();}),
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
    renderContents(data.sections,root.querySelector('#solution-on-this-page'));
  }).catch(error=>{
    console.error('Solution content failed:',error);
    root.replaceChildren(make('div','container content-error','Unable to load Solution content. Please check the Solution JSON and template files.'));
  });
})();
