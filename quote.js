import {validatePayload, displayQuoteReference} from './email-core.mjs?v=quote8';
import {QUOTE_CONFIG} from './customer-config.mjs?v=public-candidate-1';
'use strict';
const style=document.createElement('link');style.rel='stylesheet';style.href='quote-fix.css?v=20260715-1';document.head.append(style);
document.title='Get a Quote | Haulin Assets Mafia';
const form=document.getElementById('quoteWizard'), steps=[...form.querySelectorAll('.wizard-step')], next=document.getElementById('nextBtn'), back=document.getElementById('backBtn'), status=document.getElementById('wizardStatus'), review=document.getElementById('reviewBox'), progress=document.getElementById('progressBar'), submit=form.querySelector('[type=submit]');
let current=0,busy=false,sent=false,requestId=null;
const photos=[], photoPreview=document.getElementById('photoPreview'), photoStatus=document.getElementById('photoStatus');
let photoBusy=false,photoGeneration=0,deliverySnapshot=null,deliveryFingerprint=null,deliveryAccepted=false;
const photoInputs=[...form.querySelectorAll('input[type=file]')];
function renderPhotos(){photoPreview.replaceChildren(...photos.map((photo,i)=>{const tile=document.createElement('div'), img=document.createElement('img'),remove=document.createElement('button');img.src='data:image/jpeg;base64,'+photo.content;img.alt='Job photo '+(i+1);img.style.cssText='width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px';remove.type='button';remove.textContent='Remove photo '+(i+1);remove.style.cssText='width:100%;padding:8px';remove.onclick=()=>{photos.splice(i,1);renderPhotos();};tile.append(img,remove);return tile;}));}
async function compress(file){if(file.size>25*1024*1024)throw Error('Photo is too large to open. Choose a smaller image.');const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();let max=1000;for(let n=0;n<5;n++){const ratio=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*ratio));c.height=Math.max(1,Math.round(img.naturalHeight*ratio));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);const s=c.toDataURL('image/jpeg',.72-n*.07).split(',')[1];if(s&&s.length<=280000)return {content:s};max=Math.round(max*.8);}throw Error('Could not compress photo. Choose a smaller image.');}finally{URL.revokeObjectURL(url);}}
photoInputs.forEach(input=>input.addEventListener('change',async()=>{if(photoBusy)return;const files=[...input.files];input.value='';if(!files.length)return;photoBusy=true;const generation=photoGeneration;photoInputs.forEach(x=>x.disabled=true);photoStatus.textContent='Preparing photos…';let errors=[];try{for(const file of files){if(generation!==photoGeneration)break;if(photos.length>=3){errors.push('Maximum 3 photos.');break;}try{const photo=await compress(file);if(generation===photoGeneration)photos.push(photo);}catch(e){errors.push('Could not open a photo. Try JPEG or PNG. '+e.message);}}}finally{photoBusy=false;photoInputs.forEach(x=>x.disabled=false);renderPhotos();photoStatus.textContent=errors.join(' ')||photos.length+' photo(s) ready.';}}));

const dateField=document.getElementById('requestedDateField'),dateInput=document.getElementById('requestedDate');
const todayParts=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
const datePart=k=>todayParts.find(x=>x.type===k).value;
dateInput.min=[datePart('year'),datePart('month'),datePart('day')].join('-');
function syncDate(){const on=steps[7].querySelector('[data-value="Specific Date"].selected')!==null;dateField.hidden=!on;dateField.style.display=on?'':'none';dateInput.disabled=!on;dateInput.required=on;if(!on)dateInput.value='';}
function message(t){status.textContent=t;}
function show(i){current=i;steps.forEach((s,j)=>s.classList.toggle('active',j===i));progress.style.width=((i+1)/steps.length*100)+'%';back.style.display=i===0?'none':'inline-flex';next.style.display=i===steps.length-1?'none':'inline-flex';message('');if(i===steps.length-1)renderReview();if(!testMode)window.haulinAnalytics?.step(i+1);}
function collect(){const data={};for(const step of steps){const selected=[...step.querySelectorAll('.choice-btn.selected')];for(const b of selected){const k=b.dataset.name;data[k]=data[k]?data[k]+', '+b.dataset.value:b.dataset.value;}for(const el of step.querySelectorAll('input:not([type=file]):not([type=hidden]),textarea,select')){if(!el.disabled&&el.name&&el.value.trim())data[el.name]=el.value.trim();}}if(data.Timing!=='Specific Date')delete data['Specific Date'];return data;}
function validate(i){const s=steps[i], choices=s.querySelectorAll('.choice-btn');if(choices.length&&!s.querySelector('.choice-btn.selected'))return 'Please choose an answer before continuing.';
for(const el of s.querySelectorAll('input:not([type=file]):not([type=hidden]),textarea,select')){if(!el.disabled&&(!el.checkValidity()||(el.required&&!el.value.trim())))return 'Please enter a valid '+(el.name||'answer')+'.';}
const d=collect();if(i===8&&photoBusy)return 'Please wait for photo preparation.';if(i===8&&d.Photos==='Yes, I can send photos'&&!photos.length)return 'Add a photo or select No Photos.';if(i===7&&d.Timing==='Specific Date'&&!d['Specific Date'])return 'Please enter your requested date.';
if(i===9){if((d['Phone Number']||'').replace(/\D/g,'').length<10)return 'Please enter a valid phone number.';if((d['Best Contact Method']==='Email'||d['Text Permission']==='Email only')&&!d.Email)return 'Please enter an email address for email contact.';if(d['Text Permission']==='Call only'&&d['Best Contact Method']==='Text')return 'Please choose consistent contact preferences.';}return '';}
function advance(){const err=validate(current);if(err){message(err);return;}if(current<steps.length-1)show(current+1);}
function renderReview(){review.replaceChildren(...Object.entries(collect()).map(([k,v])=>{const p=document.createElement('p'),b=document.createElement('strong');b.textContent=k+': ';p.append(b,document.createTextNode(v));return p;}));if(photos.length){const note=document.createElement('p');note.textContent=photos.length+' photo(s) attached to preview';review.append(note);}}
form.querySelectorAll('.choice-btn').forEach(b=>{b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{if(busy||sent)return;const s=b.closest('.wizard-step'),multi=s.dataset.multiple==='true',was=b.classList.contains('selected');if(!multi||/not sure/i.test(b.dataset.value)){s.querySelectorAll('.choice-btn').forEach(x=>{x.classList.remove('selected');x.setAttribute('aria-pressed','false');});}else{s.querySelectorAll('.choice-btn').forEach(x=>{if(/not sure/i.test(x.dataset.value)){x.classList.remove('selected');x.setAttribute('aria-pressed','false');}});}const on=multi?!was:true;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));message('');if(current===7)syncDate();if(b.classList.contains('photo-choice')){const on=b.dataset.showPhotos==='true';document.getElementById('photoUploadBox').classList.toggle('show',on);if(!on){photoGeneration++;photos.splice(0);renderPhotos();photoStatus.textContent='';}}else if(!multi&&current!==7)advance();});});
next.addEventListener('click',()=>{if(!busy&&!sent)advance();});back.addEventListener('click',()=>{if(!busy&&!sent&&current>0)show(current-1);});
const verifyArea=document.createElement('div');
const testMode=QUOTE_CONFIG.preview===true;
if(!testMode)document.querySelector('#privateDemoBanner')?.remove();
verifyArea.id='quoteVerification';
verifyArea.setAttribute('aria-label','Spam verification');
submit.before(verifyArea);
let verificationToken='',widgetId=null,widgetLoading=false;
function verification(){
 if(testMode||widgetId!==null||widgetLoading)return;
 if(!/^https:\/\//.test(QUOTE_CONFIG.endpoint||'')||!QUOTE_CONFIG.sitekey){message('Online requests are unavailable. Please call Haulin Assets.');return;}
 widgetLoading=true;
 const ready=()=>{try{
  widgetId=window.turnstile.render(verifyArea,{sitekey:QUOTE_CONFIG.sitekey,action:'haulin_quote','response-field':false,callback:(t)=>{verificationToken=t;},'expired-callback':()=>{verificationToken='';},'error-callback':()=>{verificationToken='';message('Verification could not load. Reload the page or call Haulin Assets.');}});
 }catch{message('Verification is unavailable. Please call Haulin Assets.');}};
 if(window.turnstile){ready();return;}
 const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=ready;script.onerror=()=>{widgetLoading=false;message('Verification could not load. Reload or call Haulin Assets.');};document.head.append(script);
}
const showReview=renderReview;
renderReview=function(){showReview();if(testMode){verifyArea.textContent='Private demo: verification and delivery are simulated.';}else verification();};
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(busy||sent||current!==steps.length-1)return;
 for(let i=0;i<steps.length-1;i++){const err=validate(i);if(err){show(i);message(err);return;}}
 if(photoBusy){message('Wait for the photos to finish preparing.');return;}
 try{
  const details=collect(),fingerprint=JSON.stringify({details,photos});
  if(deliveryFingerprint!==fingerprint){requestId='HA-'+crypto.randomUUID();deliverySnapshot={id:requestId,details,photos:[...photos]};deliveryFingerprint=fingerprint;}
  validatePayload({...deliverySnapshot,id:deliverySnapshot.id.replace(/^HA-/,'HA-TEST-')});
  if(testMode){sent=true;submit.disabled=true;message('Demo complete. Reference '+displayQuoteReference(requestId)+'. Nothing was emailed.');return;}
  if(!verificationToken){verification();message('Wait for verification to finish, then submit.');return;}
  busy=true;submit.disabled=true;
  message('Sending your request…');
  const r=await fetch(QUOTE_CONFIG.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...deliverySnapshot,token:verificationToken})});
  const v=await r.json().catch(()=>({}));
  verificationToken='';if(window.turnstile&&widgetId!==null)window.turnstile.reset(widgetId);
  if(!r.ok){window.haulinAnalytics?.error();message(v.message||'We could not confirm your request. Retry this same form or call Haulin Assets.');return;}
  sent=true;if(v.duplicate!==true&&typeof v.reference==='string'&&/^HA-(?:[A-F0-9]{4}-){2}[A-F0-9]{4}$/i.test(v.reference))window.haulinAnalytics?.complete();message('We received your quote request. Reference '+v.reference+'.'+(v.receipt==='accepted'?' We sent a confirmation email.':v.receipt==='not_confirmed'?' Your request is in, but we couldn’t confirm the receipt email.':''));
 }catch{window.haulinAnalytics?.error();verificationToken='';if(window.turnstile&&widgetId!==null)window.turnstile.reset(widgetId);message('We could not confirm your request. Retry this same form or call Haulin Assets.');}
 finally{busy=false;submit.disabled=sent;}
});
syncDate();show(0);submit.disabled=false;
