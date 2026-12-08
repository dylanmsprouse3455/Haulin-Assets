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
    const homeHero=page==='home' ? document.querySelector('main > .hero') : null;
    const intro=page==='home' ? document.getElementById('introScreen') : null;
    const introFinished=()=>!intro||getComputedStyle(intro).display==='none';
    const button=document.createElement('button');button.type='button';button.textContent='Analytics preferences';button.style.cssText='display:block;margin:12px auto;padding:8px 14px;background:#fff;color:#222;border:1px solid #777;border-radius:8px;cursor:pointer';
    (document.querySelector('footer.footer')||document.querySelector('.page')||document.body).append(button);
    function show(manual=false){
      if(!introFinished())return;
      let box=document.getElementById('ha-consent');
      if(box){
        if(manual&&homeHero){button.after(box);box.focus();}
        return;
      }
      box=document.createElement('aside');box.id='ha-consent';box.setAttribute('aria-label','Optional website analytics');
      const p=document.createElement('p');
      if(homeHero){
        box.tabIndex=-1;
        box.style.cssText='box-sizing:border-box;width:min(calc(100% - 24px),640px);margin:16px auto;padding:14px 16px;background:#faf9f7;color:#262322;border:1px solid #ded9d4;border-radius:14px;text-align:left;font:400 15px/1.45 system-ui,sans-serif';
        const heading=document.createElement('strong');heading.textContent='Help us improve this site?';heading.style.fontSize='16px';box.append(heading);
        p.textContent='Optional analytics show us what’s useful. The site works the same either way.';
        p.style.margin='4px 0 8px';
      }else{
        box.style.cssText='position:fixed;bottom:70px;left:12px;right:12px;max-width:420px;margin:auto;z-index:99999;background:#fff;color:#222;padding:16px;border:1px solid #777;border-radius:12px;box-shadow:0 4px 20px #0003';
        p.textContent='If you allow it, we use Google Analytics to count visits, clicks and completed quote requests. Google Analytics may use cookies. We do not send quote answers, contact details or jobsite photos to Google Analytics. Declining won’t limit the site. You can change your choice in Analytics preferences.';
      }
      box.append(p);
      const actions=homeHero ? document.createElement('div') : box;
      if(homeHero){actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin-top:8px';box.append(actions);}
      for(const [label,v] of [['Allow analytics','yes'],[homeHero?'No thanks':'Decline analytics','no']]){
        const b=document.createElement('button');b.type='button';b.textContent=label;
        b.style.cssText=homeHero?'min-height:44px;padding:8px 14px;border:1px solid #8a8079;border-radius:8px;background:#fff;color:#262322;font:600 14px/1.2 system-ui,sans-serif;cursor:pointer':'padding:10px;margin:5px;border:1px solid #666;border-radius:7px;background:#fff;color:#222;cursor:pointer';
        b.onclick=()=>{setConsent(v);box.remove();if(v==='yes')enable();else disable();if(manual&&homeHero)button.focus({preventScroll:true});};actions.append(b);
      }
      if(homeHero){
        const details=document.createElement('details');details.style.marginTop='6px';
        const more=document.createElement('summary');more.textContent='What gets counted?';more.style.cursor='pointer';
        const explanation=document.createElement('p');explanation.style.margin='4px 0 0';explanation.textContent='If you allow it, Google Analytics may use cookies to count visits, button taps and completed quote requests. We never send quote answers, contact details or jobsite photos to analytics. Change your choice any time in Analytics preferences.';
        details.append(more,explanation);box.append(details);
        if(manual){button.after(box);box.focus();}else homeHero.after(box);
      }else document.body.append(box);
    }
    button.onclick=()=>show(true);
    if(getConsent())return;
    if(introFinished())show();
    else{
      // Reveal the homepage card only when the existing intro actually clears.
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