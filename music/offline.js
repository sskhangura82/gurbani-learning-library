// Existing root cache; no automatic activation of a waiting update.
(() => {
  'use strict';
  let registration=null,starting=null,requested=false,status='preparing',generation=0;
  const $=id=>document.getElementById(id);
  const copy={
    title:['Keep the lessons with you','ਪਾਠ ਆਪਣੇ ਨਾਲ ਰੱਖੋ'],
    note:['Lessons can be saved on this device. External recordings still need an internet connection.','ਪਾਠ ਇਸ ਡਿਵਾਈਸ ਉੱਤੇ ਸੰਭਾਲ ਸਕਦੇ ਹੋ। ਬਾਹਰੀ ਰਿਕਾਰਡਿੰਗਾਂ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ।'],
    preparing:['Preparing offline reading…','ਆਫਲਾਈਨ ਪੜ੍ਹਨ ਦੀ ਤਿਆਰੀ ਹੋ ਰਹੀ ਹੈ…'],
    saving:['Saving the library. Keep this page open until it is ready.','ਲਾਇਬ੍ਰੇਰੀ ਸੰਭਾਲੀ ਜਾ ਰਹੀ ਹੈ। ਤਿਆਰ ਹੋਣ ਤੱਕ ਪੰਨਾ ਖੁੱਲ੍ਹਾ ਰੱਖੋ।'],
    checking:['Checking that the music lessons are saved on this device…','ਇਸ ਡਿਵਾਈਸ ਉੱਤੇ ਸੰਗੀਤ ਦੇ ਪਾਠ ਸੰਭਾਲੇ ਹੋਣ ਦੀ ਜਾਂਚ ਹੋ ਰਹੀ ਹੈ…'],
    unsaved:['Music lessons are not saved for offline reading yet. Check for updates while connected.','ਸੰਗੀਤ ਦੇ ਪਾਠ ਅਜੇ ਆਫਲਾਈਨ ਪੜ੍ਹਨ ਲਈ ਸੰਭਾਲੇ ਨਹੀਂ। ਕਨੈਕਸ਼ਨ ਹੋਣ ਉੱਤੇ ਨਵੇਂ ਵਰਜਨ ਦੀ ਜਾਂਚ ਕਰੋ।'],
    ready:['The library is saved for offline reading on this device.','ਲਾਇਬ੍ਰੇਰੀ ਇਸ ਡਿਵਾਈਸ ਉੱਤੇ ਆਫਲਾਈਨ ਪੜ੍ਹਨ ਲਈ ਸੰਭਾਲੀ ਹੈ।'],
    waiting:['An update is ready. Load it when you are ready to reload this page.','ਨਵਾਂ ਵਰਜਨ ਤਿਆਰ ਹੈ। ਪੰਨਾ ਮੁੜ ਖੋਲ੍ਹਣ ਲਈ ਤਿਆਰ ਹੋਵੋ ਤਾਂ ਇਸ ਨੂੰ ਲੋਡ ਕਰੋ।'],
    unavailable:['Offline saving is unavailable in this browser. You can continue reading online.','ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਆਫਲਾਈਨ ਸੰਭਾਲ ਉਪਲਬਧ ਨਹੀਂ। ਆਨਲਾਈਨ ਪੜ੍ਹ ਸਕਦੇ ਹੋ।'],
    failed:['Offline saving did not finish. Continue online or try again when connected.','ਆਫਲਾਈਨ ਸੰਭਾਲ ਪੂਰੀ ਨਹੀਂ ਹੋਈ। ਆਨਲਾਈਨ ਪੜ੍ਹੋ ਜਾਂ ਕਨੈਕਸ਼ਨ ਨਾਲ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ।'],
    checkFailed:['Could not check for an update. Previously saved reading is unchanged.','ਨਵੇਂ ਵਰਜਨ ਦੀ ਜਾਂਚ ਨਹੀਂ ਹੋ ਸਕੀ। ਪਹਿਲਾਂ ਸੰਭਾਲੇ ਪਾਠ ਉਹੀ ਹਨ।'],
    save:['Save for offline','ਆਫਲਾਈਨ ਲਈ ਸੰਭਾਲੋ'],check:['Check for updates','ਨਵੇਂ ਵਰਜਨ ਦੀ ਜਾਂਚ'],apply:['Load update','ਨਵਾਂ ਵਰਜਨ ਲੋਡ ਕਰੋ']
  };
  function show(){if($('music-offline-status'))$('music-offline-status').dataset.state=status;const lang=document.documentElement.lang==='pa'?1:0;for(const [id,key]of [['offline-title','title'],['music-offline-note','note'],['music-offline-status',status],['music-offline-save','save'],['music-offline-check','check'],['music-offline-apply','apply']])if($(id))$(id).textContent=copy[key][lang];if($('music-offline-apply'))$('music-offline-apply').hidden=!registration?.waiting;}
  function probe(worker){return new Promise(resolve=>{
    if(typeof MessageChannel==='undefined'){resolve(false);return;}
    const channel=new MessageChannel();let timer;
    const finish=value=>{clearTimeout(timer);channel.port1.close();resolve(value);};
    timer=setTimeout(()=>finish(false),1800);
    channel.port1.onmessage=event=>finish(event.data?.type==='GLP_MUSIC_OFFLINE_STATUS'&&event.data.musicAvailable===true);
    try{worker.postMessage({type:'GLP_MUSIC_OFFLINE_STATUS'},[channel.port2]);}catch{finish(false);}
  });}
  function ready(){
    const current=++generation;
    if(registration?.waiting){status='waiting';show();return;}
    if(registration?.installing){status='saving';show();return;}
    if(!registration?.active){status='saving';show();return;}
    status='checking';show();const worker=registration.active;
    probe(worker).then(available=>{if(current!==generation)return;if(registration.waiting||registration.installing||registration.active!==worker){ready();return;}status=available?'ready':'unsaved';show();});
  }
  async function start(){
    if(starting)return starting;
    if(!('serviceWorker' in navigator)||!isSecureContext){status='unavailable';show();return;}
    starting=(async()=>{try{
      registration=await navigator.serviceWorker.register(new URL('../sw.js',location.href),{scope:new URL('../',location.href).pathname,updateViaCache:'none'});
      const watch=worker=>worker?.addEventListener('statechange',()=>{if(worker.state==='redundant'){status='failed';show();}else if(['installed','activated'].includes(worker.state))ready();});
      watch(registration.installing);registration.addEventListener('updatefound',()=>{watch(registration.installing);ready();});ready();
    }catch{status='failed';show();}finally{starting=null;}})();
    return starting;
  }
  async function check(){if(!registration)await start();if(registration)try{await registration.update();ready();}catch{status='checkFailed';show();}}
  $('music-offline-save')?.addEventListener('click',check);$('music-offline-check')?.addEventListener('click',check);
  $('music-offline-apply')?.addEventListener('click',()=>{if(!registration?.waiting)return;requested=true;registration.waiting.postMessage({type:'ACTIVATE_GLP_UPDATE'});});
  navigator.serviceWorker?.addEventListener('controllerchange',()=>{if(requested)location.reload();else ready();});
  new MutationObserver(show).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  show();start();
})();
