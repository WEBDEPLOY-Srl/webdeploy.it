// One browsing session, two full-width live documents, a permanent reveal handle.
(() => {
  const stage = document.querySelector('#wd-stage');
  if (!stage || window.top !== window) return;
  const day = document.querySelector('#wd-day');
  const night = document.querySelector('#wd-night');
  const frames = [day, night];
  const divider = stage.querySelector('wd-live-divider');
  const comparisonMode = new URL(location.href).searchParams.get('compare') === '1';
  let position = 50;
  let scrollJob = 0;
  let routeGeneration = 0;
  const attached = new WeakSet();
  const echoes = new WeakMap();
  const ready = new Map();
  const viewOf = f => f === day ? 'day' : 'night';
  const visible = f => f === day ? position > 0 : position < 100;
  const other = f => f === day ? night : day;
  const documentOf = f => {
    try { const d = f.contentDocument; return d?.documentElement.dataset.wdView === viewOf(f) ? d : null; }
    catch { return null; }
  };

  const clean = href => {
    const url = new URL(href, location.href);
    for (const key of ['compare','__wd_pane','__wd_view','__wd_frame','__wd_until']) url.searchParams.delete(key);
    return url;
  };
  const withMode = href => {
    const url = clean(href);
    if (comparisonMode) url.searchParams.set('compare','1');
    return url;
  };
  let address = clean(location.href);
  const exitLink = document.createElement('a');
  exitLink.className = 'wd-exit-comparison';
  exitLink.href = address.pathname + address.search + address.hash;
  exitLink.textContent = 'Exit comparison';
  stage.append(exitLink);

  function updateExitLink(href) {
    const url = clean(href);
    exitLink.href = url.pathname + url.search + url.hash;
  }

  function setPosition(value) {
    if (!Number.isFinite(value)) return;
    position = Math.max(0, Math.min(100,value));
    stage.style.setProperty('--wd-split',position + '%');
    stage.dataset.position = position === 100 ? 'day' : position === 0 ? 'night' : 'split';
    for (const frame of frames) {
      if (visible(frame)) {
        frame.inert = false;
        frame.removeAttribute('tabindex');
        frame.removeAttribute('aria-hidden');
      } else {
        if (document.activeElement === frame) divider.querySelector('[role="slider"]')?.focus({preventScroll:true});
        frame.inert = true;
        frame.tabIndex = -1;
        frame.setAttribute('aria-hidden','true');
      }
    }
    divider.render?.(position);
    const activeDoc = documentOf(position >= 50 ? day : night);
    if (activeDoc?.title && document.title !== activeDoc.title) document.title = activeDoc.title;
  }

  const maxY = d => Math.max(0, d.scrollingElement.scrollHeight - d.documentElement.clientHeight);
  const bound = (v,lo,hi) => Math.max(lo,Math.min(v,hi));
  function sectionY(d,selector) {
    const el = d.querySelector(selector);
    if (!el) return null;
    return bound(d.defaultView.scrollY + el.getBoundingClientRect().top - (d.querySelector('header')?.offsetHeight || 0),0,maxY(d));
  }
  function stops(d) {
    const light = d.documentElement.dataset.wdView === 'day';
    if (address.pathname === '/' && d.querySelector(light ? '.opening' : '.home-hero')) {
      const list = (light ? ['#proposal','#tools','.home-closing','footer'] : ['#services','.home-about','.contact-band','footer'])
        .map(s=>sectionY(d,s));
      if (list.every(y=>y !== null)) return [0,...list,maxY(d)];
    }
    if (!light && address.pathname === '/services') {
      return [sectionY(d,'#services') ?? 0,sectionY(d,'.home-about') ?? maxY(d)];
    }
    return [0,maxY(d)];
  }
  function align(source) {
    const target = other(source), from = documentOf(source), to = documentOf(target);
    if (!from || !to || !ready.has(source) || !ready.has(target)) return;
    const a=stops(from), b=stops(to), y=from.defaultView.scrollY;
    let i=1;
    while (i<a.length-1 && y>a[i]) i++;
    if(a.length!==b.length) return;
    const fraction=bound((y-a[i-1])/Math.max(1,a[i]-a[i-1]),0,1);
    const dest=Math.round(b[i-1]+fraction*(b[i]-b[i-1]));
    if(Math.abs(to.defaultView.scrollY-dest)>1){
      echoes.set(target,dest);
      to.defaultView.scrollTo({top:dest,behavior:'instant'});
    }
  }
  function scrollChanged(frame) {
    if (!visible(frame) || !ready.has(frame)) return;
    const y=frame.contentWindow.scrollY, expected=echoes.get(frame);
    if(expected!==undefined){echoes.delete(frame);if(Math.abs(y-expected)<=1)return;}
    cancelAnimationFrame(scrollJob);
    scrollJob=requestAnimationFrame(()=>align(frame));
  }

  function followAnchor(frame,hash) {
    const doc=documentOf(frame); if(!doc)return false;
    if(!hash){doc.defaultView.scrollTo({top:0,behavior:'instant'});return true;}
    let id;try{id=decodeURIComponent(hash.slice(1))}catch{return false;}
    const el=doc.getElementById(id)||doc.getElementsByName(id)[0];
    if(!el)return false;
    el.scrollIntoView({behavior:'instant',block:'start'});
    return true;
  }

  function attach(frame) {
    const d=documentOf(frame);
    if (!d || !d.body || attached.has(d)) return;
    attached.add(d);
    ready.set(frame,d);
    d.defaultView.addEventListener('scroll',()=>scrollChanged(frame),{passive:true});
    if(!frames.every(f=>ready.get(f)===documentOf(f)))return;
    // A dark-only route falls back to the homepage in the light pane.
    if (address.pathname !== '/' &&
        day.contentWindow.location.pathname === '/' && night.contentWindow.location.pathname === address.pathname) {
      setPosition(0);
    }
    const leader = position >= 50 ? day : night;
    const follower = other(leader);
    // Deep links apply to the matching design; align the other one to its corresponding section.
    const generation=routeGeneration;
    requestAnimationFrame(()=>{
      if(generation!==routeGeneration)return;
      const routedAnchor=new URL(leader.contentWindow.location.href).hash;
      const hash=address.hash||routedAnchor;
      if(hash && !followAnchor(leader,hash) && followAnchor(follower,hash))align(follower);
      else align(leader);
      setPosition(position);
    });
  }

  function visit(next,source) {
    if(next.origin!==location.origin)return;
    const old=address;
    address=next;
    updateExitLink(next);
    if(old.pathname===next.pathname && old.search===next.search) {
      const f=source || (position>=50 ? day : night);
      if (followAnchor(f,next.hash)) {
        align(f);
        if (source && next.hash === '#main-content') documentOf(f)?.getElementById('main-content')?.focus({preventScroll:true});
      } else if(followAnchor(other(f),next.hash)) align(other(f));
      return;
    }
    routeGeneration++;
    cancelAnimationFrame(scrollJob);
    ready.clear();
    for(const frame of frames) {
      const src=new URL(next.href);
      src.searchParams.set('__wd_pane',viewOf(frame));
      frame.contentWindow.location.replace(src.href);
    }
  }

  window.wdStage={
    get position(){return position;},
    setPosition,
    paneReady(win){const frame=frames.find(f=>f.contentWindow===win);if(frame)attach(frame);},
    navigate(win,href){
      const source=frames.find(f=>f.contentWindow===win);
      if(!source||!visible(source))return;
      const next=clean(href);
      if(next.origin!==location.origin)return;
      const outerNext=withMode(next);
      if(outerNext.href!==location.href){
        history.replaceState({...history.state,wdSplit:position},'',withMode(address).href);
        history.pushState({wdSplit:position},'',outerNext.href);
      }
      visit(next,source);
    }
  };
  for(const frame of frames){
    frame.addEventListener('load',()=>attach(frame));
    attach(frame);
  }
  history.replaceState({...history.state,wdSplit:position},'',withMode(address).href);
  setPosition(position);
  window.addEventListener('popstate',event=>{
    if(Number.isFinite(event.state?.wdSplit))setPosition(event.state.wdSplit);
    visit(clean(location.href));
  });

  // Every fresh visit opens in daylight. A later local 07:00/19:00 boundary
  // moves the divider; a visitor's intermediate position lasts until then.
  function nextBoundary(now){
    const next=new Date(now);
    if(now.getHours()<7)next.setHours(7,0,0,0);
    else if(now.getHours()<19)next.setHours(19,0,0,0);
    else{next.setDate(next.getDate()+1);next.setHours(7,0,0,0);}
    return +next;
  }
  let boundary=nextBoundary(new Date()),timer;
  function checkClock(){
    clearTimeout(timer);
    const now=new Date();
    if(+now>=boundary && !divider.dragging){
      setPosition(now.getHours()>=7 && now.getHours()<19 ? 100 : 0);
      boundary=nextBoundary(now);
    }else if(+now<boundary){boundary=nextBoundary(now);}
    timer=setTimeout(checkClock,Math.min(60000,Math.max(250,boundary-now+10)));
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkClock()});
  window.addEventListener('pageshow',checkClock);
  checkClock();
})();
