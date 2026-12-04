(function(){
  const input=document.getElementById('help-search'), panel=document.getElementById('search-results');
  const nav=document.getElementById('site-nav'), toggle=document.getElementById('nav-toggle');
  if(toggle&&nav) toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
  if(!input||!panel) return;
  const root=document.body.dataset.root||'./';
  const entries=window.RFID_HELP_INDEX||[];
  const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim();
  function close(){panel.hidden=true;input.setAttribute('aria-expanded','false');}
  function render(){
    const tokens=norm(input.value).split(' ').filter(Boolean);panel.replaceChildren();
    if(!tokens.length){close();return;}
    const hits=entries.map(e=>{const title=norm(e.title), text=norm(e.title+' '+e.section+' '+e.body);return {e,score:tokens.every(t=>text.includes(t))?tokens.reduce((n,t)=>n+(title.includes(t)?5:1),0):0};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.e.title.localeCompare(b.e.title));
    const status=document.createElement('div');status.className='search-status';status.setAttribute('role','status');status.textContent=hits.length?`${Math.min(15,hits.length)} of ${hits.length} matches`:'No matches. Try Reader, BEST_ACC, D04, or export.';panel.append(status);
    for(const {e} of hits.slice(0,15)){const a=document.createElement('a');a.href=root+e.path;const title=document.createElement('strong');title.textContent=e.title;const sub=document.createElement('small');sub.textContent=e.section+' · '+e.body.slice(0,125)+(e.body.length>125?'…':'');a.append(title,sub);panel.append(a);}
    panel.hidden=false;input.setAttribute('aria-expanded','true');
  }
  input.addEventListener('input',render);input.addEventListener('focus',render);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();if(panel.contains(document.activeElement))input.focus();}if(e.key==='Enter'&&document.activeElement===input&&!panel.hidden){const a=panel.querySelector('a');if(a){e.preventDefault();a.click();}}});
  input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'&&!panel.hidden){const a=panel.querySelector('a');if(a){e.preventDefault();a.focus();}}});
  document.addEventListener('click',e=>{if(!panel.contains(e.target)&&e.target!==input)close();});
})();
