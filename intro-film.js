(() => {
 const dlg=document.getElementById('filmDialog'),vid=document.getElementById('promoVideo'),btn=document.getElementById('watchFilm');
 if(!dlg||!vid||!btn)return;
 btn.addEventListener('click',()=>{if(!dlg.open){dlg.showModal();vid.currentTime=0;vid.play().catch(()=>{});}});
 document.getElementById('filmClose').addEventListener('click',()=>dlg.close());
 dlg.addEventListener('close',()=>{vid.pause();btn.focus({preventScroll:true});});
})();
