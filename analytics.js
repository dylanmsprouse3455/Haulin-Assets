/* Haulin Assets measurement. Google Analytics loads only after consent. Clarity stays disabled. */
(() => {
  'use strict';
  const config = Object.freeze({ga4:'G-GVR9765S5K', clarity:''});
  const live = ['haulinassetsmafia.com','www.haulinassetsmafia.com'].includes(location.hostname);
  const page = /\/quote\.html$/.test(location.pathname) ? 'quote' : 'home';
  const ga = /^G-[A-Z0-9]+$/.test(config.ga4);
  const cl = page==='home' && !location.search && /^[a-z0-9]+$/i.test(config.clarity);
  const key='haulin_analytics_consent_v1';
  const allowedEvents=new Set(['call_click','quote_cta_click','material_view','section_view','navigation_click','video_start','video_complete','scroll_depth','quote_start','quote_step_view','quote_complete','quote_submit_error']);
  const materials=new Set(['rock','fill-dirt','top-soil','compost','mulch','shale','crushed-blue-shale','sand','concrete-block','demo-material']);
  const sections=new Set(['services','blue-shale','availability','service-area','rates','quote','about','contact']);
  let active=false, loaded=false, started=false, seen=new Set();
  function getConsent(){try{return localStorage.getItem(key)}catch{return null}}
  function setConsent(v){try{localStorage.setItem(key,v)}catch{}}
  function event(name, params={}){
    if(!active||!ga||!allowedEvents.has(name)||!live)return;
    const data={page_type:page};
    if(materials.has(params.material))data.material=params.material;
    if(sections.has(params.section))data.section=params.section;
    if(Number.isInteger(params.step)&&params.step>=1&&params.step<=20)data.step=params.step;
    if([25,50,75,100].includes(params.depth))data.depth=params.depth;
    if(['hero','nav','material','footer','other'].includes(params.placement))data.placement=params.placement;
    window.gtag('event',name,data);
  }
  function once(name,params={},id=name){if(!active||seen.has(id))return;seen.add(id);event(name,params)}
  // Public API accepts only fixed event names and allowlisted parameters. No form values.
  window.haulinAnalytics=Object.freeze({event,step(n){if(!active)return;if(n>1&&!started){started=true;event('quote_start')}once('quote_step_view',{step:n},'step_'+n)},complete(){once('quote_complete')},error(){event('quote_submit_error')}});
  if(!live||(!ga&&!cl))return;
  if(new URLSearchParams(location.search).has('test')||new URLSearchParams(location.search).has('demo'))return;
  function load(src){const s=document.createElement('script');s.async=true;s.src=src;document.head.append(s)}
  function enable(){
    active=true;
    if(loaded)return;loaded=true;
    if(ga){
      window.dataLayer=window.dataLayer||[];
      window.gtag=function(){window.dataLayer.push(arguments)};
      let ref='';try{const u=new URL(document.referrer);ref=u.origin+(u.origin===location.origin?u.pathname:'')}catch{}
      const safeLocation=location.origin+location.pathname;
      window.gtag('js',new Date());
      window.gtag('config',config.ga4,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:safeLocation,page_referrer:ref});
      window.gtag('event','page_view',{page_location:safeLocation,page_referrer:ref,page_type:page});
      load('https://www.googletagmanager.com/gtag/js?id='+config.ga4);
    }
    if(cl){
      window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments)};
      load('https://www.clarity.ms/tag/'+config.clarity);
    }
    if(page==='quote'){const s=document.querySelector('.wizard-step.active');if(s)window.haulinAnalytics.step(Number(s.dataset.step))}
  }
  function disable(){
    active=false;
    if(loaded){
      if(ga)window['ga-disable-'+config.ga4]=true;
      location.reload();
    }
  }
  window.addEventListener('storage',e=>{
    if((e.key===key||e.key===null)&&getConsent()!=='yes'&&loaded)disable();
  });
  function consentUI(){
    if(getConsent()==='yes')enable();
    const footer=document.querySelector('footer.footer');
    const homeNotice=page==='home'&&Boolean(footer);
    const intro=page==='home' ? document.getElementById('introScreen') : null;
    const introFinished=()=>!intro||getComputedStyle(intro).display==='none';
    const button=document.createElement('button');button.type='button';button.textContent='Analytics preferences';button.style.cssText='display:block;margin:12px auto;padding:8px 14px;background:#fff;color:#222;border:1px solid #777;border-radius:8px;cursor:pointer';
    (footer||document.querySelector('.page')||document.body).append(button);
    function show(manual=false){
      if(!introFinished())return;
      let box=document.getElementById('ha-consent');
      if(box){
        if(manual&&homeNotice){box.dataset.fromPreferences='true';box.focus({preventScroll:true});}
        return;
      }
      box=document.createElement('aside');box.id='ha-consent';box.setAttribute('aria-label','Optional website analytics');
      const p=document.createElement('p');
      if(homeNotice){
        const optedIn=getConsent()==='yes';
        let railObserver;
        const closeCard=()=>{
          railObserver?.disconnect();
          box.remove();
          if(manual||box.dataset.fromPreferences==='true')button.focus({preventScroll:true});
        };
        box.tabIndex=-1;
        box.className='ha-analytics-card';
        const wordmark=document.createElement('div');
        wordmark.className='ha-card-brand';
        const mark=document.createElement('span');mark.className='ha-card-truck';
        const truck=document.createElement('img');
        truck.src='logo.png';truck.alt='';truck.width=1179;truck.height=1281;truck.decoding='async';
        mark.append(truck);
        const assets=document.createElement('span');assets.textContent='Assets';
        const name=document.createElement('span');name.append('Haulin ',assets);
        wordmark.append(mark,name);
        const close=document.createElement('button');
        close.type='button';close.textContent='×';close.className='ha-card-close';
        close.setAttribute('aria-label',optedIn?'Close analytics preferences':'Close without accepting analytics');
        close.onclick=()=>{
          if(!getConsent())setConsent('no');
          closeCard();
        };
        const heading=document.createElement('h2');
        heading.className='ha-card-title';
        heading.textContent=optedIn?'Analytics is on.':'Hey, Haulin Assets here!';
        if(!optedIn){
          const wave=document.createElement('span');
          wave.textContent='👋';wave.setAttribute('aria-hidden','true');wave.className='ha-card-wave-emoji';
          heading.append(' ',wave);
        }
        p.className='ha-card-body';
        p.textContent=optedIn?'You can turn it off any time. The site works the same either way.':'Mind giving us a little help? We use Google Analytics to understand how our website is used and make your experience better.';
        const disclosure=document.createElement('p');
        disclosure.className='ha-card-disclosure';
        const optional=document.createElement('em');
        optional.textContent='Totally optional.';
        const cookies=document.createElement('span');
        cookies.textContent='Google Analytics may use cookies.';
        disclosure.append(optional,' ',cookies);
        const action=document.createElement('button');
        action.type='button';action.className='ha-card-action';
        action.textContent=optedIn?'Turn off analytics':'Allow analytics';
        action.onclick=()=>{
          setConsent(optedIn?'no':'yes');
          closeCard();
          if(optedIn)disable();else enable();
        };
        const accent=document.createElementNS('http://www.w3.org/2000/svg','svg');
        accent.setAttribute('class','ha-card-accent');
        accent.setAttribute('viewBox','0 0 340 100');accent.setAttribute('preserveAspectRatio','none');
        accent.setAttribute('aria-hidden','true');accent.setAttribute('focusable','false');
        for(const [curve,color] of [['M0 0C93 62 211 88 340 100H0Z','#e7edf7'],['M0 34C86 78 195 99 326 100H0Z','var(--red, #b51622)']]){
          const path=document.createElementNS('http://www.w3.org/2000/svg','path');
          path.setAttribute('d',curve);path.setAttribute('fill',color);accent.append(path);
        }
        const actions=document.createElement('div');actions.className='ha-card-actions';actions.append(action);
        box.append(wordmark,close,heading,p,disclosure,actions,accent);
        document.body.append(box);
        // Keep the card above the current mobile Call / Quote / Service Area rail.
        const rail=document.querySelector('.bottom-bar');
        if(rail){
          const measure=()=>box.style.setProperty('--ha-rail-height',rail.getBoundingClientRect().height+'px');
          measure();
          if('ResizeObserver' in window){railObserver=new ResizeObserver(measure);railObserver.observe(rail);}
        }
        if(manual)box.focus({preventScroll:true});
        return;
      }
      box.style.cssText='position:fixed;bottom:70px;left:12px;right:12px;max-width:420px;margin:auto;z-index:99999;background:#fff;color:#222;padding:16px;border:1px solid #777;border-radius:12px;box-shadow:0 4px 20px #0003';
      p.textContent='If you allow it, we use Google Analytics to count visits, clicks and completed quote requests. Google Analytics may use cookies. We do not send quote answers, contact details or jobsite photos to Google Analytics. Declining won’t limit the site. You can change your choice in Analytics preferences.';
      box.append(p);
      for(const [label,v] of [['Allow analytics','yes'],['Decline analytics','no']]){
        const b=document.createElement('button');b.type='button';b.textContent=label;
        b.style.cssText='padding:10px;margin:5px;border:1px solid #666;border-radius:7px;background:#fff;color:#222;cursor:pointer';
        b.onclick=()=>{setConsent(v);box.remove();if(v==='yes')enable();else disable()};box.append(b);
      }
      document.body.append(box);
    }
    button.onclick=()=>show(true);
    if(getConsent())return;
    if(introFinished())show();
    else{
      // Reveal the floating card only when the existing logo intro clears.
      const observer=new MutationObserver(()=>{
        if(!introFinished())return;
        observer.disconnect();
        if(!getConsent())show();
      });
      observer.observe(intro,{attributes:true,attributeFilter:['style','class','hidden']});
    }
  }
  function init(){
    consentUI();
    document.addEventListener('click',e=>{
      const el=e.target.closest?.('a,button');if(!el)return;
      const href=el.getAttribute('href')||'';
      const placement=el.closest('nav')?'nav':el.closest('#services')?'material':el.closest('footer')?'footer':el.closest('.hero')?'hero':'other';
      if(href.startsWith('tel:'))event('call_click',{placement});
      else if(/^(?:\.\/)?quote\.html(?:\?|$)/.test(href)&&page==='home')event('quote_cta_click',{placement});
      if(materials.has(el.dataset.material))event('material_view',{material:el.dataset.material});
      const hash=href.split('#')[1];if(sections.has(hash))event('navigation_click',{section:hash});
    },true);
    if(page==='home'){
      const video=document.getElementById('promoVideo');if(video){video.addEventListener('play',()=>once('video_start'));video.addEventListener('ended',()=>once('video_complete'))}
      if('IntersectionObserver' in window){
        const obs=new IntersectionObserver(entries=>{for(const x of entries)if(x.isIntersecting)once('section_view',{section:x.target.id},'section_'+x.target.id)},{threshold:0.3});
        for(const s of document.querySelectorAll('section[id]'))if(sections.has(s.id))obs.observe(s);
      }
      window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-innerHeight;if(max>0)for(const depth of [25,50,75,100])if(scrollY/max*100>=depth-1)once('scroll_depth',{depth},'depth_'+depth)},{passive:true});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();