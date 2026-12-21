(() => {
  'use strict';
  const root = document.querySelector('main[data-content="about"]');
  if (!root) return;
  const create = (tag, className = '', text = null) => {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== null) n.textContent = text;
    return n;
  };
  // Only inline emphasis and safe hyperlinks are accepted from content text.
  // Scripts, event handlers, embedded assets and arbitrary markup are discarded.
  function addRichText(parent, source) {
    const parsed = new DOMParser().parseFromString('<div>' + String(source || '') + '</div>', 'text/html');
    const allowed = {STRONG:'strong', B:'strong', EM:'em', I:'em', BR:'br', A:'a'};
    function copy(node, dest) {
      for (const child of node.childNodes) {
        if (child.nodeType === Node.TEXT_NODE) dest.append(document.createTextNode(child.textContent));
        else if (child.nodeType === Node.ELEMENT_NODE) {
          const tag = allowed[child.tagName];
          if (!tag) { copy(child, dest); continue; }
          const output = create(tag);
          if (tag === 'a') {
            const href = child.getAttribute('href') || '';
            if (/^(https:\/\/[^\s<>]+|[a-z0-9_-]+\.html(?:#[a-z0-9_-]+)?)$/i.test(href)) {
              output.href = href;
              if (href.startsWith('https://')) { output.target='_blank'; output.rel='noopener noreferrer'; }
            }
          }
          copy(child, output);
          dest.append(output);
        }
      }
    }
    copy(parsed.body.firstElementChild, parent);
  }
  function applyTitleStyle(node, setting) {
    if (!setting) return;
    if (typeof setting.fontSize === 'string' && /^(\d{1,3}(?:\.\d+)?(px|rem|em)|clamp\([\w.,%\s-]+\))$/.test(setting.fontSize)) node.style.fontSize=setting.fontSize;
    if (/^#[0-9a-f]{6}$/i.test(setting.color || '')) node.style.color=setting.color;
    node.style.fontWeight=setting.bold ? '800' : '400';
    node.style.fontStyle=setting.italic ? 'italic' : 'normal';
  }
  function makeTitle(section) {
    if (!section.title1 && !section.title2) return null;
    const heading = create(section.variant==='hero' ? 'h1' : 'h2', 'section-titles');
    for (const [index, value] of [section.title1,section.title2].entries()) {
      if (!value) continue;
      if (index) heading.append(document.createElement('br'));
      const span = create('span','section-title-'+(index+1),value.text || '');
      applyTitleStyle(span,value);
      heading.append(span);
    }
    return heading;
  }
  function makeContent(block) {
    const wrapper = create('div', 'section-content-block');
    const image = block.image;
    const addImage = () => {
      if (!image || typeof image.src !== 'string' || !/^assets\/[\w./-]+\.(jpg|jpeg|png|webp|svg)$/i.test(image.src)) return;
      const figure = create('figure', 'section-block-image');
      const img = create('img');
      img.src = image.src; img.alt = image.alt || ''; img.loading = 'lazy';
      figure.append(img);
      if (image.caption) figure.append(create('figcaption', '', image.caption));
      wrapper.append(figure);
    };
    const addText = () => {
      if (typeof block.text !== 'string' || !block.text.trim()) return;
      const p = create('p', block.cssClass === 'author-bio' ? 'author-bio' : 'image-block-text');
      addRichText(p, block.text);
      wrapper.append(p);
    };
    if (block.type === 'image') {
      // An image block may contain both image and text. Respect imagePosition.
      if (block.imagePosition === 'after') { addText(); addImage(); }
      else { addImage(); addText(); }
    } else if (block.type === 'map') {
      // Google Maps location, accessible title and link text are sourced from JSON.
      // Construct a trusted Google Maps URL rather than accepting arbitrary iframe HTML.
      const m = block.map || {};
      if (m.provider === 'google' && typeof m.location === 'string' && m.location.trim()) {
        const location = m.location.trim();
        const zoom = Number.isInteger(m.zoom) && m.zoom >= 1 && m.zoom <= 21 ? m.zoom : 11;
        const panel = create('div', 'contact-map-panel');
        const frame = create('iframe', 'contact-map-frame');
        frame.title = String(m.title || location);
        frame.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(location) + '&z=' + zoom + '&output=embed';
        frame.loading = 'lazy';
        frame.referrerPolicy = 'no-referrer-when-downgrade';
        frame.setAttribute('allowfullscreen', '');
        panel.append(frame);
        if (typeof m.linkText === 'string' && m.linkText.trim()) {
          const link = create('a', 'contact-map-link', m.linkText);
          link.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(location);
          link.target = '_blank'; link.rel = 'noopener noreferrer';
          panel.append(link);
        }
        wrapper.append(panel);
      }
    } else if (block.type === 'formula') {
      if (window.ZetoMath?.renderFormula) wrapper.append(window.ZetoMath.renderFormula(block));
      else wrapper.append(create('p', '', block.expression || block.text || ''));
    } else {
      if (block.imagePosition === 'before') addImage();
      if (block.type === 'paragraph' || block.type === 'quote') {
        const contentClass = block.type === 'quote' ? 'book-question' :
          (block.cssClass === 'author-bio' ? 'author-bio' :
            (block.role === 'welcome' ? 'contact-welcome' : (block.role === 'invitation' ? 'contact-invitation' : '')));
        const p = create(block.type === 'quote' ? 'blockquote' : 'p', contentClass);
        addRichText(p, block.text); wrapper.append(p);
      } else if (block.type === 'link') {
        const a = create('a', 'text-link' + (block.role === 'email' ? ' contact-email' : ''));
        if (block.role === 'email' && typeof block.label === 'string' && block.label.trim()) {
          wrapper.append(create('div', 'contact-email-label', block.label));
        }
        if (typeof block.href === 'string' && /^(https:\/\/[^\s<>]+|mailto:[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+|[a-z0-9_-]+\.html(?:#[a-z0-9_-]+)?)$/i.test(block.href)) a.href = block.href;
        addRichText(a, block.text); wrapper.append(a);
      }
      if (block.imagePosition === 'after') addImage();
    }
    return wrapper;
  }
  function makeSection(s) {
    const variant = ['hero','standard','quote','book-intro','book-parts','contact'].includes(s.variant) ? s.variant : 'standard';
    const outer = create('section', 'section-data section-variant-'+variant+(variant==='standard' || variant==='book-intro' || variant==='book-parts' || variant==='contact'?' section':''));
    // Section backgrounds are data-driven; only validated gradients or solid hex colors are supported.
    if (s.background && typeof s.background === 'object') {
      const bg = s.background;
      const hex = value => typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
      if (bg.type === 'linear-gradient' && Array.isArray(bg.colors) && bg.colors.length === 2 && bg.colors.every(hex)) {
        const angle = Number(bg.angle);
        if (Number.isFinite(angle) && angle >= 0 && angle <= 360) {
          outer.style.background = `linear-gradient(${angle}deg, ${bg.colors[0]} 0%, ${bg.colors[1]} 100%)`;
        }
      } else if (bg.type === 'solid' && hex(bg.color)) {
        outer.style.backgroundColor = bg.color;
      }
    }
    outer.id=s.id;
    const columns = [1,2,3].includes(s.columns) ? s.columns : 1;
    outer.dataset.columns=String(columns);
    const align = ['left','center','right'].includes(s.alignment) ? s.alignment : 'left';
    const container=create('div','container'+(variant==='hero'?' narrow':''));
    container.style.textAlign=align;
    const grid=create('div','section-columns'); grid.style.setProperty('--section-columns',String(columns));
    const cells=Array.from({length:columns},()=>create('div','section-column'));
    const heading=makeTitle(s);
    if (variant==='hero') {
      container.append(create('div','kicker',s.category || ''));
      if (heading) container.append(heading);
    } else if(variant!=='quote') {
      const header=create('div','section-heading');
      header.append(create('div','kicker',s.category || ''));
      if(heading)header.append(heading);
      cells[0].append(header);
    }
    for(const block of (Array.isArray(s.content)?s.content:[])) {
      const col=Number.isInteger(block.column) && block.column>=1 && block.column<=columns ? block.column-1:0;
      cells[col].append(makeContent(block));
    }
    if(variant==='hero') {
      // The hero has a single column. Add its paragraphs after the title.
      for (const cell of cells) while(cell.firstChild)container.append(cell.firstChild);
    } else {
      cells.forEach(c=>grid.append(c));container.append(grid);
    }
    outer.append(container);return outer;
  }
  function appendReferences(data) {
    if(!Array.isArray(data.references) || !data.references.length) return;
    const section=create('section','section section-references');
    const container=create('div','container');
    container.append(create('h2','','References'));
    const list=create('ol','references-list');
    for (const ref of data.references) {
      const li=create('li');
      const label=create('span','reference-number',ref.number || '');
      label.style.fontWeight=ref.bold?'700':'400';label.style.fontStyle=ref.italic?'italic':'normal';
      li.append(label,document.createTextNode(' '));
      const anchor=create('a','',ref.hyperlinkText || 'Source');
      if(/^https:\/\//i.test(ref.hyperlink || '')){anchor.href=ref.hyperlink;anchor.target='_blank';anchor.rel='noopener noreferrer';}
      li.append(anchor);
      if(ref.remarks)li.append(document.createTextNode(' — '+ref.remarks));
      list.append(li);
    }
    container.append(list);section.append(container);root.append(section);
  }
  Promise.all([
    fetch('data/about.json?v=37',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('About JSON: '+r.status);return r.json();}),
    fetch('templates/about.html?v=37',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('About template: '+r.status);return r.text();})
  ]).then(([data,template])=>{
    if(!Array.isArray(data.sections))throw Error('Expected sections array');
    const ids=new Set();
    for (const s of data.sections) {
      if (!s.id || ids.has(s.id))throw Error('Missing or duplicate section ID');
      ids.add(s.id);
    }
    root.innerHTML=template;const mount=root.querySelector('#about-sections');
    if(!mount)throw Error('About sections mount missing');
    data.sections.slice().sort((a,b)=>a.order-b.order).forEach(s=>mount.append(makeSection(s)));
    appendReferences(data);
  }).catch(err=>{
    root.replaceChildren(create('div','container content-error','Unable to load the About page. Check data/about.json and templates/about.html.'));
    console.error(err);
  });
})();
