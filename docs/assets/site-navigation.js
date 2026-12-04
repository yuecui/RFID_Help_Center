/* Cross-portal links and bounded, accessible horizontal table scrolling. */
(function () {
  'use strict';
  const isLocal = host => ['localhost', '127.0.0.1', '::1', '[::1]'].includes(host);
  function updatePeerLinks(host = window.location.hostname) {
    for (const link of document.querySelectorAll('[data-peer-link]')) {
      const label = link.dataset.label;
      const url = isLocal(host) ? link.dataset.previewUrl : link.dataset.publishedUrl;
      if (url) {
        link.setAttribute('href', url);
        link.removeAttribute('aria-disabled');
        link.removeAttribute('role');
        link.textContent = label;
        link.title = 'Open ' + label;
      } else {
        link.removeAttribute('href');
        link.setAttribute('role', 'link');
        link.setAttribute('aria-disabled', 'true');
        link.textContent = label + ' (not linked)';
        link.title = 'Published destination has not been configured.';
      }
    }
  }
  // Export the pure host-selection operation for offline verification.
  window.RFIDSiteLinks = { updatePeerLinks };
  updatePeerLinks();
  const regions = [...document.querySelectorAll('.table-wrap')].map(region => {
    const hint = document.createElement('p');
    hint.className = 'table-scroll-hint';
    hint.textContent = 'Swipe or scroll horizontally to see all columns.';
    hint.hidden = true;
    region.before(hint);
    return { region, hint };
  });
  function updateTables() {
    for (const { region, hint } of regions) {
      const overflow = region.clientWidth > 0 && region.scrollWidth > region.clientWidth + 1;
      hint.hidden = !overflow;
      if (overflow) {
        region.tabIndex = 0;
        region.setAttribute('role', 'region');
        region.setAttribute('aria-label', 'Scrollable data table');
      } else {
        region.removeAttribute('tabindex');
        region.removeAttribute('role');
        region.removeAttribute('aria-label');
      }
    }
  }
  updateTables();
  window.addEventListener('resize', updateTables);
  document.addEventListener('toggle', updateTables, true);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(updateTables);
    for (const { region } of regions) observer.observe(region);
  }
})();

/* Accessible horizontal diagram scrolling. */
(function () {
  'use strict';
  const diagrams=[...document.querySelectorAll('.diagram-wrap')].map(region=>{
    const hint=document.createElement('p');hint.className='diagram-scroll-hint';hint.textContent='Swipe or scroll horizontally to see the entire diagram.';hint.hidden=true;region.before(hint);return {region,hint};
  });
  function refresh(){for(const {region,hint} of diagrams)hint.hidden=!(region.clientWidth>0&&region.scrollWidth>region.clientWidth+1);}
  refresh();window.addEventListener('resize',refresh);window.addEventListener('load',refresh);
  if('ResizeObserver' in window){const o=new ResizeObserver(refresh);for(const {region} of diagrams)o.observe(region);}
})();

/* Copy only the explicitly selected connection address. */
(function () {
  'use strict';
  async function copy(value) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(value); return true; } } catch (_) {}
    const box = document.createElement('textarea'); box.value = value; box.readOnly = true;
    box.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0';
    document.body.append(box); box.focus(); box.select(); box.setSelectionRange(0, value.length);
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (_) {} finally { box.remove(); }
    return copied;
  }
  for (const button of document.querySelectorAll('[data-copy-endpoint]')) {
    let timer;
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      const ok = await copy(button.dataset.copyEndpoint);
      button.textContent = ok ? 'Copied!' : 'Select address to copy';
      if (!ok) { const code = button.parentElement.querySelector('code'); const range = document.createRange(); range.selectNodeContents(code); const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range); }
      button.focus({preventScroll:true});
      timer = setTimeout(() => {button.textContent='Copy';}, 2500);
    });
  }
})();
