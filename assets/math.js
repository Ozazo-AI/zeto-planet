/* Shared mathematical content renderer for every ZETO page.
   MathJax is downloaded only when an actual formula block is inserted.
   Any page-specific renderer can call ZetoMath.renderFormula(block), or insert
   an element with data-zeto-formula="LaTeX expression" and class="zeto-math".
*/
(() => {
  'use strict';
  const MATHJAX_URL = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js';
  let libraryPromise;
  let scanScheduled = false;
  let renderChain = Promise.resolve();
  const validAlign = new Set(['left', 'center', 'right']);
  const cleanExpression = value => String(value ?? '')
    .trim().replace(/^\$\$\s*/, '').replace(/\s*\$\$$/, '')
    .replace(/^\\\[\s*/, '').replace(/\s*\\\]$/, '').trim();

  function renderFormula(block) {
    const expression=cleanExpression(block.expression ?? block.text);
    const node=document.createElement('div');
    node.className='zeto-math';
    node.dataset.zetoFormula=expression;
    node.dataset.zetoDisplay=block.display==='inline'?'inline':'block';
    const align=block.alignment||'center';
    if(validAlign.has(align))node.style.textAlign=align;
    // Readable LaTeX fallback while the CDN is unavailable or loading.
    node.textContent=expression ? (node.dataset.zetoDisplay==='inline'?'\\('+expression+'\\)':'\\['+expression+'\\]') : '';
    return node;
  }

  function ensureLibrary() {
    if (window.MathJax?.typesetPromise) return Promise.resolve(window.MathJax);
    if (libraryPromise) return libraryPromise;
    window.MathJax = {
      tex: {inlineMath: [['\\(', '\\)']], displayMath: [['\\[', '\\]']]},
      startup: {typeset: false}
    };
    libraryPromise=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=MATHJAX_URL;
      script.async=true;
      script.crossOrigin='anonymous';
      script.onload=()=>{
        if(window.MathJax?.typesetPromise)resolve(window.MathJax);
        else reject(new Error('MathJax did not initialise'));
      };
      script.onerror=()=>reject(new Error('Could not load MathJax CDN'));
      document.head.append(script);
    });
    return libraryPromise;
  }

  function scan() {
    for (const node of document.querySelectorAll('[data-zeto-formula]:not([data-zeto-math-state])')) {
      const expression=cleanExpression(node.dataset.zetoFormula);
      if (!expression) continue;
      node.dataset.zetoMathState='pending';
      // Chain calls because MathJax typesetting modifies the DOM.
      renderChain=renderChain.then(async()=>{
        const mathjax=await ensureLibrary();
        node.textContent=(node.dataset.zetoDisplay==='inline'?'\\('+expression+'\\)':'\\['+expression+'\\]');
        if(!node.isConnected)return;
        await mathjax.typesetPromise([node]);
        node.dataset.zetoMathState='done';
      }).catch(error=>{
        console.warn('ZETO MathJax:',error);
        node.dataset.zetoMathState='unavailable';
        // Keep the original equation text visible if the CDN is blocked.
      });
    }
  }
  function scheduleScan(){
    if(scanScheduled)return;
    scanScheduled=true;
    queueMicrotask(()=>{scanScheduled=false;scan();});
  }
  window.ZetoMath={renderFormula,typeset:scheduleScan};
  const observer=new MutationObserver(scheduleScan);
  function start(){observer.observe(document.body,{childList:true,subtree:true});scheduleScan();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
