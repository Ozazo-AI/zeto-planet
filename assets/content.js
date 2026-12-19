(() => {
  'use strict';
  const target = document.querySelector('main[data-content]');
  if (!target) return;
  const page = target.dataset.content;
  const el = (tag, className, label) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (label !== undefined) node.textContent = label;
    return node;
  };
  function setAttributes(node, values, allowed) {
    if (!values) return;
    for (const [name,value] of Object.entries(values)) {
      if (allowed.includes(name) && typeof value === 'string') node.setAttribute(name, value);
    }
  }
  function renderArticle(template, data) {
    // Markup comes ONLY from locally authored template files, never from JSON.
    target.innerHTML = template;
    // The Home Preamble is structured content; HTML styling remains in the template/CSS.
    const preambleRoot = target.querySelector('[data-preamble]');
    if (preambleRoot) {
      const paragraphs = data.preamble?.paragraphs;
      if (Array.isArray(paragraphs)) {
        preambleRoot.replaceChildren();
        for (const segments of paragraphs) {
          if (!Array.isArray(segments)) continue;
          const paragraph = el('p');
          for (const segment of segments) {
            if (!segment || typeof segment.text !== 'string') continue;
            paragraph.append(el(segment.strong ? 'strong' : 'span', '', segment.text));
          }
          preambleRoot.append(paragraph);
        }
      }
    }
    target.querySelectorAll('[data-text]').forEach(node => {
      const value = data.content?.[node.dataset.text];
      if (typeof value === 'string') node.textContent = value;
    });
    target.querySelectorAll('[data-media]').forEach(node => {
      setAttributes(node, data.media?.[node.dataset.media], ['src','alt','title']);
    });
    target.querySelectorAll('[data-link]').forEach(node => {
      setAttributes(node, data.links?.[node.dataset.link], ['href','title']);
    });
    // References are structured content records, not 150 numbered template bindings.
    const referencesRoot = target.querySelector('[data-references]');
    if (referencesRoot) {
      const items = Array.isArray(data.references) ? data.references : [];
      referencesRoot.replaceChildren();
      if (!items.length) {
        referencesRoot.append(el('li', 'content-error', 'References could not be loaded. Check data/problem.json.'));
      } else {
        for (const reference of items) {
          const item = el('li');
          for (const part of (reference.parts || [])) {
            if (typeof part.text !== 'string') continue;
            const tag = part.style === 'strong' ? 'strong' : part.style === 'em' ? 'em' : 'span';
            const piece = el(tag, '', part.text);
            if (typeof part.href === 'string' && /^https:\/\//i.test(part.href)) {
              const anchor = el('a');
              anchor.href = part.href;
              anchor.target = '_blank';
              anchor.rel = 'noopener noreferrer';
              anchor.append(piece);
              item.append(anchor);
            } else item.append(piece);
          }
          referencesRoot.append(item);
        }
      }
    }
    for (const attribute of ['aria-label','title','placeholder']) {
      const datasetKey = 'attr' + attribute.replace(/-([a-z])/g, (_,c)=>c.toUpperCase()).replace(/^./,c=>c.toUpperCase());
      target.querySelectorAll('[data-attr-'+attribute+']').forEach(node => {
        const binding = node.getAttribute('data-attr-'+attribute);
        const entry = data.attributes?.[binding];
        if (entry?.attribute === attribute && typeof entry.value === 'string') node.setAttribute(attribute,entry.value);
      });
    }
  }
  function renderBlogs(data) {
    target.replaceChildren();
    const hero=el('section','page-hero blogs-hero');
    const heading=el('div','container narrow');
    heading.append(el('div','kicker',data.intro?.eyebrow || 'BLOGS'));
    heading.append(el('h1','',data.intro?.title || 'Blogs'));
    heading.append(el('p','',data.intro?.description || ''));
    hero.append(heading);target.append(hero);
    const section=el('section','section blogs-section');
    const container=el('div','container');
    const grid=el('div','blog-grid');
    (data.items || []).forEach((item,i) => {
      const card=el('article','blog-card');
      const media=el('div','blog-image');
      media.append(el('span','blog-fallback','ZETO  /  '+String(i+1).padStart(2,'0')));
      if(item.image) {
        const img=el('img'); img.src=item.image;
        img.alt=item.imageAlt || item.title || '';
        img.loading='lazy';
        img.addEventListener('load',()=>media.classList.add('has-image'));
        img.addEventListener('error',()=>img.remove());
        media.append(img);
      }
      card.append(media);
      const body=el('div','blog-card-body');
      body.append(el('span','blog-category',item.category || 'ESSAY'));
      body.append(el('h2','',item.title || 'Untitled'));
      body.append(el('p','',item.excerpt || ''));
      const a=el('a','blog-link','Read on Medium ↗');
      a.href=/^https:\/\//i.test(item.url || '') ? item.url : 'https://medium.com/';
      a.target='_blank';a.rel='noopener noreferrer';
      a.setAttribute('aria-label','Read '+(item.title || 'article')+' on Medium');
      body.append(a);card.append(body);grid.append(card);
    });
    container.append(grid);
    if(data.notice)container.append(el('p','micro-note blog-note',data.notice));
    section.append(container);target.append(section);
  }
  const contentVersion='20';
  const jsonURL='data/'+encodeURIComponent(page)+'.json?v='+contentVersion;
  const requests=[fetch(jsonURL,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error(jsonURL+' '+r.status);return r.json();})];
  if (page!=='blogs') requests.push(fetch('templates/'+encodeURIComponent(page)+'.html?v='+contentVersion,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Template '+r.status);return r.text();}));
  Promise.all(requests).then(([data,template])=>{
    if(page==='blogs')renderBlogs(data);
    else renderArticle(template,data);
    if(location.hash)requestAnimationFrame(()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView());
  }).catch(error=>{
    target.replaceChildren();
    const box=el('div','container content-error');
    box.append(el('h1','','Content could not be loaded'));
    box.append(el('p','','Start a local server (python3 -m http.server 8080) and check the data/ and templates/ directories.'));
    target.append(box); console.error('ZETO content loading:',error);
  });
})();
