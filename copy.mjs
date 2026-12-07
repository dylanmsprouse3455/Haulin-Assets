const field=document.querySelector('#ref'), button=document.querySelector('button'), out=document.querySelector('output');
const ref=location.hash.slice(1).toUpperCase();
if(/^HA-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/.test(ref)){
 field.value=ref;button.disabled=false;
 button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(ref);out.textContent='Copied to clipboard.';}catch{field.focus();field.select();field.setSelectionRange(0,ref.length);out.textContent='The code is selected. Press and hold it to copy.';}});
}else{out.textContent='No valid reference was supplied. Go back to the email and try its link again.';}
