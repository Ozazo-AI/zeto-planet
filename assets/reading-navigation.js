(() => {
  'use strict';
  const page = document.querySelector('main[data-content="problem"], main[data-content="origin"]');
  if (!page) return;
  const isProblem = page.dataset.content === 'problem';
  const navId = isProblem ? 'problem-navigation' : 'origin-sidebar';
  let initialized = false;

  function setup() {
    if (initialized) return true;
    const nav = page.querySelector('#' + navId);
    if (!nav || !nav.querySelector('a[href^="#"]')) return false;
    // Problem navigation: flat list of article and heading anchors.
    // Populate all links before the active-section tracker takes its snapshot.
    if (isProblem) {
      const entries = [
        ['Affordability Crisis', 'affordability-crisis', false],
        ['Capitalism', 'capitalism', false],
        ['Human History', 'human-history', false],
        ['Key Question', 'key-question', false],
        ['Government for Whom?', 'government-for-whom', false],
        ['Concept of the Government', 'concept-of-government', false],
        ['References', 'references', false]
      ];
      nav.querySelectorAll('a[href^="#"]').forEach(a => a.remove());
      for (const [label, anchor] of entries) {
        if (!document.getElementById(anchor)) continue;
        const link = document.createElement('a');
        link.href = '#' + anchor;
        link.textContent = label;
        nav.append(link);
      }
    }
    // Extend Origin's navigation with its four existing JSON article anchors.
    // This runs after Origin's page renderer has populated its original links.
    if (!isProblem) {
      const entries = [
        ['Convergence', '8-the-convergence-of-six-intellectual-traditions'],
        ['Socialism to Communism', '9-where-does-zeto-lie-from-socialism-to-democratic-socialism-to-c'],
        ['Measurable Prosperity', '10-from-intellectual-ideas-to-measurable-prosperity'],
        ['Conclusion', '11-conclusion-what-should-civilization-aspire-to']
      ];
      const references = [...nav.querySelectorAll('a[href^="#"]')]
        .find(a => a.getAttribute('href') === '#references-epilogue');
      for (const [label, anchor] of entries) {
        if (!document.getElementById(anchor) || nav.querySelector('a[href="#' + anchor + '"]')) continue;
        const link = document.createElement('a');
        link.textContent = label;
        link.href = '#' + anchor;
        if (references) nav.insertBefore(link, references);
        else nav.append(link);
      }
    }
    const aside = nav.closest('.article-sidebar');
    if (!aside) return false;
    initialized = true;

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'zeto-reading-nav-toggle';
    toggle.textContent = 'ON THIS PAGE';
    toggle.setAttribute('aria-controls', navId);
    toggle.setAttribute('aria-expanded', 'false');
    aside.insertBefore(toggle, nav);
    toggle.addEventListener('click', () => {
      const open = aside.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const sections = links.map(link => ({
      link,
      section: document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1)))
    })).filter(item => item.section);

    for (const {link} of sections) {
      link.addEventListener('click', () => {
        aside.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    }
    if (!sections.length) return true;

    let pending = false;
    function updateActive() {
      pending = false;
      const cutoff = Math.min(220, window.innerHeight * .30);
      let current = sections[0];
      for (const item of sections) {
        if (item.section.getBoundingClientRect().top <= cutoff) current = item;
        else break;
      }
      for (const item of sections) {
        if (item === current) item.link.setAttribute('aria-current', 'location');
        else item.link.removeAttribute('aria-current');
      }
    }
    function onScroll() {
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(updateActive);
    }
    window.addEventListener('scroll', onScroll, {passive:true});
    window.addEventListener('resize', onScroll, {passive:true});
    updateActive();
    return true;
  }

  if (!setup()) {
    const observer = new MutationObserver(() => {if (setup()) observer.disconnect();});
    observer.observe(page, {childList:true, subtree:true});
  }
})();
