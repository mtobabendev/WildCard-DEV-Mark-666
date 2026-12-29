// Browser acceptance check for the protected homepage spinners. No browser package required.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const origin='http://127.0.0.1:4173';
async function until(fn,label,timeout=45000){
 const deadline=Date.now()+timeout;let last;
 while(Date.now()<deadline){last=await fn();if(last)return last;await pause(150);}
 throw Error('Timed out: '+label+'; last='+JSON.stringify(last));
}
async function browser(mode,width,height,watch=false){
 const dir=await mkdtemp(join(tmpdir(),'wc-spinner-'));
 const child=spawn(process.env.CHROME_BIN||'google-chrome',[
  '--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking',
  '--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'
 ],{stdio:['ignore','ignore','ignore']});
 let spawnError;child.on('error',e=>spawnError=e);
 let socket;
 try{
  const port=await until(async()=>{
   if(spawnError)throw spawnError;
   if(child.exitCode!==null)throw Error('Chromium exited '+child.exitCode);
   try{return (await readFile(join(dir,'DevToolsActivePort'),'utf8')).split('\n')[0]}catch{return false}
  },'DevTools port',15000);
  const target=await until(async()=>{
   try{return (await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(t=>t.type==='page')}catch{return false}
  },'DevTools page',15000);
  socket=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true})});
  let serial=0;const pending=new Map();
  socket.addEventListener('message',e=>{
   const m=JSON.parse(e.data);const p=pending.get(m.id);if(!p)return;
   pending.delete(m.id);clearTimeout(p.timer);
   if(m.error)p.reject(Error(m.error.message));else p.resolve(m.result);
  });
  function call(method,params={}){
   return new Promise((resolve,reject)=>{
    const id=++serial;
    const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method))},15000);
    pending.set(id,{resolve,reject,timer});
    socket.send(JSON.stringify({id,method,params}));
   });
  }
  async function evaluate(expression){
   const result=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
   if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
   return result.result.value;
  }
  await call('Page.enable');await call('Network.enable');
  // Exercise the built local assets without sending real API or analytics traffic.
  await call('Network.setBlockedURLs',{urls:['https://*','http://127.0.0.1:4173/api/*']});
  await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true,screenWidth:width,screenHeight:height});
  await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await call('Page.addScriptToEvaluateOnNewDocument',{source:"try{sessionStorage.setItem('wildcard-intro-seen-v1','1')}catch{}"});
  await call('Page.navigate',{url:origin+'/?performance='+mode});
  await until(()=>evaluate("document.querySelectorAll('.spinner-card').length===7 && document.querySelectorAll('.mini-spinner').length>= "+(watch?4:7)),mode+' homepage');
  assert.equal(await evaluate('document.documentElement.dataset.performance'),mode);
  // Measure real rendered title boxes after local fonts load. Never accept
  // mid-word breaks or horizontal clipping as a way to fit the text.
  const titles=await evaluate(`(async()=>{
    await document.fonts.ready;
    return [...document.querySelectorAll('.spinner-card > strong')].map(el=>{
      const style=getComputedStyle(el);
      return {title:el.textContent,width:el.clientWidth,scrollWidth:el.scrollWidth,wrap:style.overflowWrap,break:style.wordBreak,hyphens:style.hyphens};
    });
  })()`);
  assert.equal(titles.length,6,mode+' six text-bearing navigation cards');
  for(const title of titles){
   assert.ok(title.width>0 && title.scrollWidth<=title.width+1,mode+' unclipped title '+JSON.stringify(title));
   assert.equal(title.wrap,'normal',mode+' whole-word wrap '+title.title);
   assert.equal(title.break,'normal',mode+' no broken words '+title.title);
   assert.equal(title.hyphens,'none',mode+' no hyphenation '+title.title);
  }
  console.log(JSON.stringify({mode,width,height,titles}));
  const mediaCount=await evaluate("document.querySelectorAll('.spinner-card-video').length");
  assert.equal(mediaCount,watch?1:7,mode+' video card count');
  await evaluate("document.querySelector('.spinner-stage').scrollIntoView({block:'center',behavior:'instant'})");
  await until(()=>evaluate("Array.from(document.querySelectorAll('.spinner-card-video')).every(v=>v.readyState>=2&&!v.paused&&v.currentTime>0&&!v.error)"),mode+' playing spinner media',60000);
  const videos=await evaluate("Array.from(document.querySelectorAll('.spinner-card-video'),v=>({src:v.currentSrc,ready:v.readyState,time:v.currentTime}))");
  const images=await until(()=>evaluate(`(()=>{
    const imgs=[...document.querySelectorAll('.mini-spinner picture img')];
    if(imgs.length<${watch?18:30}||imgs.some(i=>!i.complete||!i.naturalWidth||i.currentSrc!==i.src))return false;
    return imgs.map(i=>({src:new URL(i.currentSrc).pathname,href:i.closest('a')?.getAttribute('href')}));
  })()`),mode+' all animated link artwork',60000);
  assert.ok(images.every(i=>i.href),mode+' link destinations');
  const rotation=()=>evaluate("parseFloat(document.querySelector('.spinner-deck').style.getPropertyValue('--rotation'))");
  if(!watch){
   const before=await rotation();await pause(600);
   assert.notEqual(await rotation(),before,mode+' automatic rotation');
   // Real touch drag on the main spinner; no synthetic React event.
   const point=await evaluate(`(()=>{
    const s=document.querySelector('.spinner-stage'),r=s.getBoundingClientRect();
    for(let y=Math.max(20,r.top+12);y<Math.min(innerHeight-20,r.bottom-12);y+=12){
      for(let x=Math.max(90,r.left+80);x<Math.min(innerWidth-20,r.right-12);x+=12){
        if(document.elementFromPoint(x,y)?.closest('.spinner-stage')===s)return {x,y};
      }
    }
    return null;
   })()`);
   assert.ok(point,mode+' reachable spinner surface');
   const prior=await rotation();
   await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
   await pause(80);
   for(const dx of [20,40,65]){await call('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:point.x-dx,y:point.y}]});await pause(45)}
   await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   assert.ok(Math.abs((await rotation())-prior)>10,mode+' drag rotates deck');
  }
  // Respect the existing 250ms post-drag click suppression window.
  await pause(400);
  const selected=await evaluate("Number(document.querySelector('.spinner-card[aria-pressed=true]').dataset.index)");
  await evaluate("document.querySelector('.spinner-card[aria-pressed=true]').focus()");
  await call('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
  await call('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
  await until(()=>evaluate("Number(document.querySelector('.spinner-card[aria-pressed=true]').dataset.index)=== "+((selected+1)%7)),mode+' keyboard navigation');
  if(watch){
   await evaluate("document.querySelector('.spinner-stage').scrollIntoView({block:'center',behavior:'instant'})");
   await until(()=>evaluate("document.querySelector('.spinner-card-video')?.currentTime>0"),mode+' next watch card plays',60000);
  }
  console.log(JSON.stringify({mode,width,height,watch,videoCount:videos.length,videos,animatedLinks:images.length,drag:!watch,keyboard:true}));
  if(!watch){
   await call('Page.navigate',{url:origin+'/grimoire?performance='+mode});
   await until(()=>evaluate("!!document.querySelector('#grimoire-work-trigger-0')"),mode+' Grimoire hub');
   const closed=await evaluate(`(()=>{
    const trigger=document.querySelector('#grimoire-work-trigger-0');
    const panel=document.getElementById(trigger.getAttribute('aria-controls'));
    trigger.scrollIntoView({block:'center',behavior:'instant'});
    window.__captionSamples=[];
    const record=()=>{
      const caption=panel.querySelector('.wildcard-panel-caption');
      const visible=caption?.querySelector('.wildcard-panel-caption__text');
      const measure=caption?.querySelector('.wildcard-panel-caption__measure');
      if(measure && visible)window.__captionSamples.push({text:visible.textContent,opacity:getComputedStyle(measure).opacity,visible:getComputedStyle(visible).visibility,height:caption.offsetHeight});
    };
    new MutationObserver(record).observe(panel,{childList:true,subtree:true,characterData:true});
    return {expanded:trigger.getAttribute('aria-expanded'),typing:!!panel.querySelector('.wildcard-panel-caption--typing'),text:panel.querySelector('.wildcard-panel-caption__text')?.textContent};
   })()`);
   assert.equal(closed.expanded,'false');assert.equal(closed.typing,false);assert.ok(closed.text);
   await pause(350);
   assert.equal(await evaluate('window.__captionSamples.length'),0,mode+' no typing while closed');
   await evaluate("document.querySelector('#grimoire-work-trigger-0').click()");
   await until(()=>evaluate("document.querySelector('#grimoire-work-trigger-0').getAttribute('aria-expanded')==='true'"),mode+' panel opened');
   await evaluate("document.querySelector('#grimoire-work-panel-0 .wildcard-panel-caption').scrollIntoView({block:'center',behavior:'instant'})");
   const visibleText=()=>evaluate("document.querySelector('#grimoire-work-panel-0 .wildcard-panel-caption__text').textContent");
   if(mode!=='lightweight'){
    await until(()=>evaluate('window.__captionSamples.some(s=>s.text.length>0 && s.text.length<'+closed.text.length+')'),mode+' visible partial caption',10000);
    await until(async()=>await visibleText()===closed.text,mode+' full visible caption',10000);
    const samples=await evaluate('window.__captionSamples');
    assert.equal(samples[0].text,'',mode+' starts blank');
    assert.ok(samples.every(s=>s.opacity==='0' && s.visible==='visible' && closed.text.startsWith(s.text)),mode+' hidden measure and correct visible prefixes');
    assert.ok(new Set(samples.map(s=>s.text.length)).size>=3,mode+' progressive character reveal');
    const heights=samples.map(s=>s.height).filter(h=>h>0);
    assert.ok(heights.length && Math.max(...heights)-Math.min(...heights)<=1,mode+' reserved caption height');
   }else{
    assert.equal(await visibleText(),closed.text,mode+' static complete caption');
    assert.equal(await evaluate('window.__captionSamples.length'),0,mode+' no typing in lightweight');
   }
   await evaluate("document.querySelector('#grimoire-work-trigger-0').click()");
   await until(()=>evaluate("document.querySelector('#grimoire-work-trigger-0').getAttribute('aria-expanded')==='false' && !document.querySelector('#grimoire-work-panel-0 .wildcard-panel-caption--typing')"),mode+' closed caption stops');
  }

  async function verifyEricaSocialLinks(label,testWidth) {
   const selector=JSON.stringify('nav[aria-label="'+label+'"]');
   await until(()=>evaluate("document.querySelector("+selector+")?.querySelectorAll('.creator-social-pill').length===3"),label+' social pills');
   const actual=await evaluate(`(()=>{
     const nav=document.querySelector(${selector});
     const pills=[...nav.querySelectorAll('.creator-social-pill')];
     const singleRow=getComputedStyle(nav).flexWrap==='nowrap' && Math.max(...pills.map(a=>a.offsetTop))-Math.min(...pills.map(a=>a.offsetTop))<=2;
     if(!singleRow)throw Error('Social links must stay on a single horizontal row');
     return pills.map(a=>{
       nav.scrollLeft+=a.getBoundingClientRect().left-nav.getBoundingClientRect().left;
       const box=nav.getBoundingClientRect(),r=a.getBoundingClientRect(),mark=a.querySelector('svg, .creator-social-pill__glyph'),icon=mark?.getBoundingClientRect();
       return {name:a.lastElementChild.textContent.trim(),href:a.getAttribute('href'),target:a.target,rel:a.rel,
         icon:!!mark&&icon.width>=20&&icon.height>=20&&mark.getAttribute('aria-hidden')==='true',
         xMark:a.classList.contains('creator-social-pill--x')?{glyph:mark?.textContent,bg:getComputedStyle(a.querySelector('.creator-social-pill__icon')).backgroundColor}:null,
         height:r.height,inside:r.left>=box.left-1&&r.right<=box.right+1&&a.scrollWidth<=a.clientWidth+1};
     });
   })()`);
   assert.deepEqual(actual.map(a=>[a.name,a.href]),[
     ['Strip-A-Gram','https://party.wildcarddev.com/stripagram/?profile=erica'],
     ['X','https://x.com/Dev_WildCard'],
     ['PennyVideos','https://pennytv.wildcarddev.com/?channel=erica']
   ],label+' exact Erica destinations');
   assert.deepEqual(actual.find(a=>a.name==='X').xMark,{glyph:'𝕏',bg:'rgb(17, 17, 17)'},label+' matches Penny X mark');
   for(const a of actual)assert.ok(a.icon&&a.height>=44&&a.inside&&a.target==='_blank'&&a.rel.includes('noopener'),label+' visible icon and usable link '+JSON.stringify(a));
   console.log(JSON.stringify({ericaSocialLinks:true,label,testWidth,actual}));
  }

  async function verifyEricaMagazine(testWidth,member=false){
   const section='section[aria-label="Erica After Hours magazine"]';
   const sel=JSON.stringify(section);
   if(member){
    await evaluate("Array.from(document.querySelectorAll('#creator-member-tabs button')).find(b=>b.textContent.trim()==='Profile').click()");
   }
   await until(()=>evaluate("!!document.querySelector("+sel+"+' .oct-mag__cover')"),'Erica magazine cover '+testWidth);
   await evaluate("document.querySelector("+sel+"+' .oct-mag__cover').scrollIntoView({block:'center',behavior:'instant'})");
   await until(()=>evaluate("(()=>{const i=document.querySelector("+sel+"+' .oct-mag__cover-art');return i?.complete&&i.naturalWidth>0&&i.getBoundingClientRect().width>0})()"),'Erica magazine actual cover image');
   assert.equal(await evaluate("document.querySelector("+sel+"+' .oct-mag__cover-art').getAttribute('src')"),'/static/Erica-After-Hours-Cover.webp');
   await evaluate("document.querySelector("+sel+"+' .oct-mag__cover').click()");
   await until(()=>evaluate("!!document.querySelector("+sel+"+' dialog[open]')"),'Erica magazine reader opens');
   if(member){
    await until(()=>evaluate("!!document.querySelector("+sel+"+' .oct-mag__reader')"),'Erica member magazine reader');
    if(!await evaluate("!!document.querySelector("+sel+"+' .oct-mag__spread nav')")){
     await evaluate("Array.from(document.querySelectorAll("+sel+"+' .oct-mag__navigation button')).at(-1).click()");
    }
    await until(()=>evaluate("!!document.querySelector("+sel+"+' .oct-mag__spread nav')"),'Erica issue contents');
    await evaluate("Array.from(document.querySelectorAll("+sel+"+' .oct-mag__spread nav button')).find(b=>b.textContent.startsWith('Centerfold')).click()");
    await until(()=>evaluate("!!document.querySelector("+sel+"+' .oct-mag__foldout')"),'Erica centerfold page');
    await evaluate("document.querySelector("+sel+"+' .oct-mag__foldout').click()");
    await until(()=>evaluate("!!document.querySelector("+sel+"+' .oct-mag__full-feature')"),'Erica member foldout');
   }else{
    await until(()=>evaluate("!!document.querySelector("+sel+"+' .oct-mag__guest-access')"),'Erica guest gate');
    assert.equal(await evaluate("!!document.querySelector("+sel+"+' .oct-mag__full-image')"),false,'guest never renders member-only foldout');
   }
   await evaluate("Array.from(document.querySelectorAll("+sel+"+' .oct-mag__fold-toolbar button')).find(b=>b.textContent==='Data sheet').click()");
   await until(()=>evaluate("!!document.querySelector("+sel+"+' .oct-mag__full-feature .oct-mag__sheet')"),'Erica data sheet reverse');
   await evaluate("document.querySelector("+sel+"+' dialog [aria-label^=Close]').click()");
   await until(()=>evaluate("!document.querySelector("+sel+"+' dialog[open]')"),'Erica magazine closes');
   console.log(JSON.stringify({ericaMagazine:true,testWidth,member,cover:true,reader:true,dataSheet:true}));
  }

  async function verifyKandyCraps(testWidth,testHeight,desktop=false){
   await call('Emulation.setDeviceMetricsOverride',{width:testWidth,height:testHeight,deviceScaleFactor:1,mobile:!desktop,screenWidth:testWidth,screenHeight:testHeight});
   await call('Emulation.setTouchEmulationEnabled',{enabled:!desktop,maxTouchPoints:1});
   await call('Page.navigate',{url:origin+'/dice/index.html?performance='+mode});
   await until(()=>evaluate("Array.from(document.querySelectorAll('.dice-casino__selector')).some(b=>b.textContent.includes('Craps'))"),'dice chamber');
   await evaluate("Array.from(document.querySelectorAll('.dice-casino__selector')).find(b=>b.textContent.includes('Craps')).click()");
   await until(()=>evaluate("!!document.querySelector('.pcr__points') && !!document.querySelector('.pcr__wallpaper')"),'Kandy craps real table');
   // Headless Chrome reports no fine pointer even after touch emulation is disabled.
   // Exercise the exact desktop media rule at its real width in that test-only case.
   const simulatedFinePointer=desktop&&!(await evaluate("matchMedia('(min-width:601px) and (pointer:fine)').matches"));
   if(simulatedFinePointer){
    const changed=await evaluate(`(()=>{
      const conditions=[];
      function visit(rules){
       for(const rule of rules){
        const condition=rule.conditionText||'';
        if(condition&&rule.cssText.includes('.pcr__wallpaper'))conditions.push(condition);
        if(rule.media&&condition.includes('601px')&&condition.includes('pointer')&&condition.includes('fine')&&rule.cssText.includes('.pcr__wallpaper')){
          rule.media.mediaText='(min-width:601px)';return true;
        }
        if(rule.cssRules&&visit(rule.cssRules))return true;
       }
       return false;
      }
      for(const sheet of document.styleSheets){
       let rules;try{rules=sheet.cssRules}catch{continue}
       if(visit(rules))return {ok:true,conditions};
      }
      return {ok:false,conditions};
    })()`);
    assert.ok(changed.ok,'Kandy exact fine-pointer desktop rule found for browser fixture '+JSON.stringify(changed));
   }
   const r=await evaluate(`(()=>{
     const rail=document.querySelector('.pcr__points'),wallpaper=document.querySelector('.pcr__wallpaper'),content=document.querySelector('.pcr__table-content');
     const row=getComputedStyle(wallpaper),points=rail.getBoundingClientRect(),art=wallpaper.getBoundingClientRect(),table=content.getBoundingClientRect();
     return {outside:rail.parentElement===content.parentElement,rowStart:row.gridRowStart,rowEnd:row.gridRowEnd,pointsBottom:points.bottom,artTop:art.top,tableTop:table.top,railWidth:points.width,artWidth:art.width,desktopQuery:matchMedia('(min-width:601px) and (pointer:fine)').matches};
   })()`);
   assert.ok(r.outside&&r.railWidth>0&&r.artWidth>0,'Kandy actual rail and wallpaper rendered');
   if(desktop){assert.ok((r.desktopQuery||simulatedFinePointer)&&r.rowStart==='2'&&r.artTop>=r.pointsBottom-1,'Kandy desktop portrait not behind point rail '+JSON.stringify(r));}
   else {assert.ok(!r.desktopQuery&&r.rowStart==='1'&&r.rowEnd==='3','Kandy mobile wallpaper retains overlay '+JSON.stringify(r));}
   console.log(JSON.stringify({kandyPointRail:true,testWidth,desktop,simulatedFinePointer,...r}));
   await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  }

  async function verifyConciergeClearance(label,testWidth,testHeight){
   await until(()=>evaluate(`(()=>{
     const nav=document.querySelector('.penny-fans__bottom-nav'),dock=document.querySelector('.after-ask__dock');
     return !!(nav&&dock&&document.documentElement.style.getPropertyValue('--wcd-creator-nav-height'));
   })()`),label+' measured navigation clearance');
   const geometry=await evaluate(`(()=>{
     const nav=document.querySelector('.penny-fans__bottom-nav'),dock=document.querySelector('.after-ask__dock');
     const n=nav.getBoundingClientRect(),d=dock.getBoundingClientRect();
     const buttons=[...nav.querySelectorAll(':scope > button, :scope > a')];
     return { gap:n.top-d.bottom,navHeight:n.height,dockBottom:d.bottom,
       hitTargets:buttons.map(button=>{const r=button.getBoundingClientRect();return button.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}),
       messengerBottom:getComputedStyle(document.body).getPropertyValue('--wcd-messenger-bottom').trim() };
   })()`);
   assert.ok(geometry.gap>=8,label+' launcher clears fixed navigation '+JSON.stringify(geometry));
   assert.equal(geometry.hitTargets.length,5,label+' five navigation targets');
   assert.ok(geometry.hitTargets.every(Boolean),label+' all navigation targets remain tappable '+JSON.stringify(geometry));
   if(testHeight>480){
    await evaluate("document.querySelector('.after-ask__dock').click()");
    await until(()=>evaluate("!!document.querySelector('.after-ask__panel')"),label+' Ask Penny opens');
    const panel=await evaluate(`(()=>{const p=document.querySelector('.after-ask__panel').getBoundingClientRect(),d=document.querySelector('.after-ask__dock').getBoundingClientRect();return {top:p.top,gap:d.top-p.bottom}})()`);
    assert.ok(panel.top>=0&&panel.gap>=6,label+' open panel fits above launcher '+JSON.stringify(panel));
    await evaluate("document.querySelector('.after-ask__dock').click()");
    await until(()=>evaluate("!document.querySelector('.after-ask__panel')"),label+' Ask Penny closes');
   }
   console.log(JSON.stringify({conciergeClearance:true,label,testWidth,testHeight,...geometry}));
  }

  async function verifyCreatorCarousel(testWidth, member){
   const label='Erica '+(member?'member':'guest')+' creator carousel '+testWidth;
   await until(()=>evaluate("document.querySelector('.creator-carousel__track')?.children.length===10"),label);
   const geometry=await evaluate(`(()=>{
     const row=document.querySelector('.creator-carousel'), track=row.querySelector('.creator-carousel__track');
     return {
       links:[...track.querySelectorAll('a')].map(a=>a.getAttribute('href')),
       current:track.querySelector('[aria-current=page]')?.getAttribute('aria-label'),
       currentTag:track.querySelector('[aria-current=page]')?.tagName,
       dots:row.querySelectorAll('.creator-carousel__positions button').length,
       width:track.clientWidth,scrollWidth:track.scrollWidth,
       cardWidth:track.children[0].getBoundingClientRect().width,
       videos:track.querySelectorAll('video').length
     };
   })()`);
   assert.deepEqual(geometry.links,['penny','kandy','lucy','ashley','beth','jenna','annie','ling','jenn'].map(id=>'/'+id+'/after-hours'),label+' canonical routes');
   assert.equal(geometry.current,'Erica — current profile',label+' current profile');
   assert.equal(geometry.currentTag,'DIV',label+' no self-navigation');
   assert.equal(geometry.dots,10,label+' position controls');
   assert.ok(geometry.width>0&&geometry.cardWidth<=geometry.width+2&&geometry.scrollWidth>geometry.width*9,label+' horizontal layout '+JSON.stringify(geometry));
   if(!member) assert.equal(geometry.videos,0,label+' no member video');
   const choose=async(name,action)=>{
     await evaluate(action);
     await until(()=>evaluate(`document.querySelector('.creator-carousel__positions button[aria-label="${name}"]')?.getAttribute('aria-pressed')==='true'`),label+' '+name);
   };
   const next="document.querySelector('.creator-carousel__controls button[aria-label=\"Next creator\"]')";
   const prev="document.querySelector('.creator-carousel__controls button[aria-label=\"Previous creator\"]')";
   // Native scrolling drives the active snap position as well as explicit buttons.
   await choose('Show Kandy',next+'.click()');
   assert.ok(await evaluate("document.querySelector('.creator-carousel__track').scrollLeft>0"),label+' moved horizontally');
   await choose('Show Penny',prev+'.click()');
   await choose('Show Jenn',"document.querySelector('.creator-carousel__positions button[aria-label=\"Show Jenn\"]').click()");
   assert.ok(await evaluate(next+'.disabled'),label+' last arrow disabled');
   await choose('Show Penny',"document.querySelector('.creator-carousel__track').dispatchEvent(new KeyboardEvent('keydown',{key:'Home',bubbles:true}))");
   assert.ok(await evaluate(prev+'.disabled'),label+' first arrow disabled');
   await choose('Show Lucy',"(()=>{const t=document.querySelector('.creator-carousel__track');t.scrollLeft=t.children[2].offsetLeft-t.children[0].offsetLeft})()");
   await choose('Show Penny',"document.querySelector('.creator-carousel__track').dispatchEvent(new KeyboardEvent('keydown',{key:'Home',bubbles:true}))");
   // A compositor update can lag a native scroll event. Require all fixed nav
   // hit targets to work again after the last snap, without moving the page.
   const targets=await evaluate(`(()=>{const nav=document.querySelector('.penny-fans__bottom-nav');return nav&&getComputedStyle(nav).display!=='none'&&nav.getBoundingClientRect().width>0})()`);
   if(targets){
    await until(()=>evaluate(`(()=>{const nav=document.querySelector('.penny-fans__bottom-nav');return [...nav.querySelectorAll(':scope > button, :scope > a')].every(button=>{const r=button.getBoundingClientRect();return button.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))})})()`),label+' fixed nav remains tappable after snapping');
   }
   console.log(JSON.stringify({creatorCarousel:true,member,testWidth,...geometry}));
  }

  async function verifyEricaOrbit(testWidth,testHeight,desktop=false){
   await call('Emulation.setDeviceMetricsOverride',{width:testWidth,height:testHeight,deviceScaleFactor:1,mobile:!desktop,screenWidth:testWidth,screenHeight:testHeight});
   await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
   await call('Page.navigate',{url:origin+'/erica/after-hours?performance='+mode});
   await verifyEricaSocialLinks('Erica public links',testWidth);
   await verifyConciergeClearance('Erica public',testWidth,testHeight);
   await verifyCreatorCarousel(testWidth,false);
   await evaluate("document.querySelector('.creator-activity__nav[aria-label=Activity]').click()");
   await until(()=>evaluate("document.querySelector('.creator-activity')?.open"),'Erica Activity opens');
   assert.ok(await evaluate("!!document.querySelector('.creator-activity__inbox')"),'Activity provides real inbox access');
   await evaluate("document.querySelector('.creator-activity [aria-label=\"Close Activity\"]').click()");
   await until(()=>evaluate("!document.querySelector('.creator-activity').open"),'Erica Activity closes');
   await until(()=>evaluate("!!document.querySelector('.creator-discover__trigger')"),'Discover trigger');
   await evaluate("document.querySelector('.creator-discover__trigger').click()");
   await until(()=>evaluate("document.querySelector('.creator-discover')?.open===true"),'Discover opens');
   assert.equal(await evaluate("document.querySelectorAll('.creator-discover__card').length"),10,'All WildCard creators appear in Discover');
   for (const id of ['beth','jenna','annie','ling']) assert.ok(await evaluate(`!!document.querySelector('.creator-discover__card[href="/${id}/after-hours"]')`),id+' discover route');
   assert.equal(await evaluate("document.querySelector('.creator-discover__card[aria-current=page]').getAttribute('href')"),'/erica/after-hours','Current creator identified');
   await evaluate("document.querySelector('.creator-discover button[aria-label=\"Close Discover\"]').click()");
   await until(()=>evaluate("!document.querySelector('.creator-discover').open"),'Discover closes');

   await verifyEricaMagazine(testWidth);
   // Simulate the trusted bridge in the local browser fixture; never subscribe a real account.
   await until(()=>evaluate(`(()=>{
     const frame=document.querySelector('iframe[title="Secure WildCard membership verification"]');
     if(!frame?.contentWindow)return false;
     const button=[...document.querySelectorAll('.afterhours-public__access button')].find(b=>b.textContent.includes('Subscribe free'));
     if(button)return true;
     window.dispatchEvent(new MessageEvent('message',{origin:'https://party.wildcarddev.com',source:frame.contentWindow,data:{type:'wildcard:afterhours:access:v1',area:'erica',allowed:false,status:403,reason:'subscription-required'}}));
     return false;
   })()`),'Erica locked free subscription screen '+testWidth);
   assert.equal(await evaluate("!!document.querySelector('#penny-after-gallery')"),false,'Unsubscribed creator content remains locked');
   assert.equal(await evaluate("document.querySelector('.afterhours-public__access input[type=checkbox]').checked"),false,'Optional updates off by default');
   await evaluate("([...document.querySelectorAll('.afterhours-public__access button')].find(b=>b.textContent.includes('Subscribe free'))).click()");
   await until(()=>evaluate("!![...document.querySelectorAll('.afterhours-public__access button')].find(b=>b.disabled&&b.textContent.includes('Subscribing'))"),'Subscribe request pending');
   // Local fixture only: simulate the verified member bridge response. The live gate and credentials remain untouched.
   await until(()=>evaluate(`(()=>{
     const frame=document.querySelector('iframe[title="Secure WildCard membership verification"]');
     if(!frame?.contentWindow)return false;
     const root=document.querySelector('#penny-after-gallery > .creator-display--video-cards');
     if(root?.querySelectorAll('.penny-after-orbit__panel').length===8)return true;
     window.dispatchEvent(new MessageEvent('message',{origin:'https://party.wildcarddev.com',source:frame.contentWindow,data:{type:'wildcard:afterhours:access:v1',area:'erica',allowed:true,status:200,action:'subscribe',subscribed:true,followups:false}}));
     return false;
   })()`),'Erica fixture member orbit '+testWidth);
   assert.equal(await evaluate("!![...document.querySelectorAll('.creator-subscription-controls button')].find(b=>b.textContent==='Unsubscribe')"),true,'Subscription controls appear after subscribing');
   const bioPreview="Hey, gorgeous! I'm Erica, WildCard DEV's Director of IT, resident brunette troublemaker, and living proof that intelligence and sex appeal make a dangerously good combination. 💋";
   const bioParagraphs=["By day, I'm building technology, experimenting in my lab, and keeping the WildCard DEV girls connected. After hours? Well, let's just say my wardrobe becomes considerably less professional. 😈","I love photography, cosplay, lingerie, experimenting with new ideas, and teasing the imagination. I'm confident, adventurous, naturally curious, and not particularly good at behaving myself.","This is where you get to discover a more personal side of me, with exclusive photoshoots, videos, behind-the-scenes moments, and a few surprises.","Have an idea for my next photoshoot? Don't be shy about sliding into my messages. I love hearing what sparks your imagination.","Now, an important question before we get better acquainted…","Do you prefer me in my lab coat, my lingerie, or something that leaves a little more to the imagination?","Come explore my world. 🖤","XOXO, Erica ♠"];
   assert.equal(await evaluate("document.querySelector('.penny-fans__bio').textContent"),bioPreview,'Erica exact approved intro');
   assert.equal(await evaluate("document.querySelector('#erica-member-bio-more').hidden"),true,'Erica expanded bio initially hidden');
   await evaluate("document.querySelector('[aria-controls=erica-member-bio-more]').click()");
   await until(()=>evaluate("!document.querySelector('#erica-member-bio-more').hidden && document.querySelector('[aria-controls=erica-member-bio-more]').getAttribute('aria-expanded')==='true'"),'Erica bio expands');
   assert.deepEqual(await evaluate("[...document.querySelectorAll('#erica-member-bio-more p')].map(p=>p.textContent)"),bioParagraphs,'Erica exact approved expanded bio');
   assert.ok(await evaluate("document.querySelector('#erica-member-bio-more').getBoundingClientRect().height>0"),'Erica expanded bio is rendered');
   await evaluate("document.querySelector('[aria-controls=erica-member-bio-more]').click()");
   await until(()=>evaluate("document.querySelector('#erica-member-bio-more').hidden && document.querySelector('[aria-controls=erica-member-bio-more]').getAttribute('aria-expanded')==='false'"),'Erica bio collapses');
   console.log(JSON.stringify({ericaBio:true,testWidth,testHeight,desktop}));
   await verifyEricaSocialLinks('Erica links',testWidth);
   if(!desktop) await verifyConciergeClearance('Erica member',testWidth,testHeight);
   await until(()=>evaluate("!!document.querySelector('.creator-feed__tools')"),'Erica streamlined member feed');
   await evaluate("Array.from(document.querySelectorAll('.creator-feed__filters button')).find(b=>b.textContent==='Saved').click()");
   await until(()=>evaluate("document.querySelector('.creator-feed__filters button[aria-pressed=true]').textContent==='Saved'"),'Saved filter selected');
   await evaluate("Array.from(document.querySelectorAll('.creator-feed__filters button')).find(b=>b.textContent==='All').click()");
   await until(()=>evaluate("!!document.querySelector('.creator-feed__post .creator-feed__save')"),'Save control rendered');
   const priorSave=await evaluate("document.querySelector('.creator-feed__post .creator-feed__save').getAttribute('aria-pressed')==='true'");
   if(!priorSave)await evaluate("document.querySelector('.creator-feed__post .creator-feed__save').click()");
   await until(()=>evaluate("document.querySelector('.creator-feed__post .creator-feed__save').getAttribute('aria-pressed')==='true'"),'Post saved');
   await evaluate("Array.from(document.querySelectorAll('.creator-feed__filters button')).find(b=>b.textContent==='Saved').click()");
   await until(()=>evaluate("!!document.querySelector('.creator-feed__post .creator-feed__save[aria-pressed=true]')"),'Saved post visible in Saved filter');
   if(!priorSave)await evaluate("document.querySelector('.creator-feed__post .creator-feed__save').click()");
   await evaluate("Array.from(document.querySelectorAll('.creator-feed__filters button')).find(b=>b.textContent==='All').click()");
   console.log(JSON.stringify({ericaStreamlinedFeed:true,testWidth,testHeight,desktop}));
   await until(()=>evaluate("document.querySelector('.creator-collections__track')?.querySelectorAll('button').length===4"),'Erica featured collections');
   assert.ok(await evaluate("(()=>{const track=document.querySelector('.creator-collections__track');const friends=document.querySelector('.creator-carousel');return !!(track&&friends)&&getComputedStyle(track).flexWrap==='nowrap'&&track.getBoundingClientRect().width>=Math.min(130, friends.getBoundingClientRect().width-2)&&!!(track.compareDocumentPosition(friends)&Node.DOCUMENT_POSITION_FOLLOWING)})()"),'featured collections precede creator carousel and do not wrap');
   await verifyCreatorCarousel(testWidth,true);
   await evaluate("document.querySelector('.creator-collection-card--photos').click()");
   await until(()=>evaluate("new URL(location.href).searchParams.get('tab')==='photos'"),'featured card opens photo collection');
   await evaluate("document.querySelector('.creator-collection-card--posts').click()");
   await until(()=>evaluate("!new URL(location.href).searchParams.has('tab')"),'featured card returns to posts');
   const result=await evaluate(`(()=>{
     const root=document.querySelector('#penny-after-gallery > .creator-display--video-cards');
     const stage=root.querySelector('.penny-after-orbit__viewport');
     const ring=root.querySelector('.penny-after-orbit__ring');
     const panels=[...root.querySelectorAll('.penny-after-orbit__panel')];
     const tiles=[...root.querySelectorAll('.penny-after-orbit__tile')];
     stage.scrollIntoView({block:'center',behavior:'instant'});
     const box=stage.getBoundingClientRect();
     const dims=panels.map(panel=>{
       const style=getComputedStyle(panel), matrix=new DOMMatrixReadOnly(style.transform);
       const width=parseFloat(style.width),radius=Math.hypot(matrix.m41,matrix.m43);
       return {width,radius,gap:2*radius*Math.tan(Math.PI/8)-width};
     });
     const oldAnimation=ring.style.animation,oldTransform=ring.style.transform;
     let horizontalClearance=Infinity,verticalClearance=Infinity;
     ring.style.animation='none';
     for(let angle=0;angle<360;angle+=5){
       ring.style.transform='rotateY('+angle+'deg)';
       for(const panel of panels){
         const rect=panel.getBoundingClientRect();
         horizontalClearance=Math.min(horizontalClearance,rect.left-box.left,box.right-rect.right);
         verticalClearance=Math.min(verticalClearance,rect.top-box.top,box.bottom-rect.bottom);
       }
     }
     ring.style.animation=oldAnimation;ring.style.transform=oldTransform;
     return {dims,horizontalClearance,verticalClearance,stageWidth:box.width,
       posters:panels.map(panel=>panel.querySelector('.penny-after-orbit__face--front img')?.getAttribute('src')),
       tilePosters:tiles.map(tile=>tile.querySelector('img')?.getAttribute('src'))};
   })()`);
   const expected=Array.from({length:8},(_,i)=>'/static/erica-orbit/Erica'+(i+1)+'.webp');
   assert.deepEqual(result.posters,expected,'Erica all eight orbit poster assignments');
   assert.deepEqual(result.tilePosters,expected,'Erica matching eight tile assignments');
   assert.equal(result.dims.length,8);
   for(const panel of result.dims)assert.ok(panel.width>0 && panel.gap>=panel.width*.04,'Erica nonintersecting adjacent planes '+JSON.stringify(panel));
   assert.ok(result.horizontalClearance>=-1,'Erica horizontal clipping '+JSON.stringify(result));
   assert.ok(result.verticalClearance>=-1,'Erica vertical clipping '+JSON.stringify(result));
   console.log(JSON.stringify({ericaGeometry:true,testWidth,testHeight,desktop,...result}));
   await verifyEricaMagazine(testWidth,true);
  }
  async function verifyLucyBio(testWidth,testHeight,desktop=false){
   await call('Emulation.setDeviceMetricsOverride',{width:testWidth,height:testHeight,deviceScaleFactor:1,mobile:!desktop,screenWidth:testWidth,screenHeight:testHeight});
   await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
   await call('Page.navigate',{url:origin+'/lucy/after-hours?performance='+mode});
   // Local test fixture only: production membership and credentials are unchanged.
   await until(()=>evaluate(`(()=>{
     const frame=document.querySelector('iframe[title="Secure WildCard membership verification"]');
     if(!frame?.contentWindow)return false;
     if(document.querySelector('#lucy-member-bio-more'))return true;
     window.dispatchEvent(new MessageEvent('message',{origin:'https://party.wildcarddev.com',source:frame.contentWindow,data:{type:'wildcard:afterhours:access:v1',area:'lucy',allowed:true,status:200}}));
     return false;
   })()`),'Lucy fixture member bio '+testWidth);
   const intro=["Hey, trouble! I'm Lucy, WildCard DEV's resident redhead and Athletic Director. ❤️‍🔥","I'm a little competitive, a lot flirtatious, and notoriously bad at behaving myself. I love a good workout, a wicked sense of humor, and anyone who can keep up with me."];
   const expanded=["When I'm not running things at the gym, you'll usually find me lounging poolside, causing trouble around the WildCard DEV offices, or finding another excuse to show off my favorite outfits.","I'm a firm believer in working hard, playing harder, and looking damn good doing both.","This is my little corner of WildCard DEV where the professional dress code becomes considerably more negotiable. Expect playful photoshoots, workout adventures, behind-the-scenes moments, and plenty of my signature redheaded mischief.","Don't be shy about dropping me a message. I like confidence, clever conversation, and a little friendly competition.","Think you have what it takes to keep up with me?","Let's find out. 💋","— Lucy ♠"];
   assert.equal(await evaluate("document.querySelector('.penny-fans__bio').innerText"),intro.join('\n\n'),'Lucy exact approved intro');
   assert.equal(await evaluate("document.querySelector('#lucy-member-bio-more').hidden"),true,'Lucy expanded bio initially hidden');
   await evaluate("document.querySelector('[aria-controls=lucy-member-bio-more]').click()");
   await until(()=>evaluate("!document.querySelector('#lucy-member-bio-more').hidden && document.querySelector('[aria-controls=lucy-member-bio-more]').getAttribute('aria-expanded')==='true'"),'Lucy bio expands');
   assert.deepEqual(await evaluate("[...document.querySelectorAll('#lucy-member-bio-more p')].map(p=>p.textContent)"),expanded,'Lucy exact approved expanded bio');
   assert.ok(await evaluate("document.querySelector('#lucy-member-bio-more').getBoundingClientRect().height>0"),'Lucy expanded bio is rendered');
   await evaluate("document.querySelector('[aria-controls=lucy-member-bio-more]').click()");
   await until(()=>evaluate("document.querySelector('#lucy-member-bio-more').hidden && document.querySelector('[aria-controls=lucy-member-bio-more]').getAttribute('aria-expanded')==='false'"),'Lucy bio collapses');
   if(!desktop) await verifyConciergeClearance('Lucy member',testWidth,testHeight);
   console.log(JSON.stringify({lucyBio:true,testWidth,testHeight,desktop}));
  }
  async function verifyCreatorFeed(area,testWidth,testHeight,desktop=false){
   await call('Emulation.setDeviceMetricsOverride',{width:testWidth,height:testHeight,deviceScaleFactor:1,mobile:!desktop,screenWidth:testWidth,screenHeight:testHeight});
   await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
   await call('Page.navigate',{url:origin+'/'+area+'/after-hours?performance='+mode});
   await until(()=>evaluate("!!document.querySelector('.afterhours-public')&&!!document.querySelector('.creator-activity__nav[aria-label=Activity]')"),area+' public navigation');
   if(!desktop){
    const labels=await evaluate("[...document.querySelectorAll('.creator-menu__nav > button,.creator-menu__nav > a')].map(b=>b.textContent.trim())");
    assert.deepEqual(labels,['Home','Discover','Activity','Messages','Menu'],area+' mobile navigation labels');
    if(area!=='penny')await verifyConciergeClearance(area+' public',testWidth,testHeight);
   }
   await evaluate("document.querySelector('.creator-activity__nav[aria-label=Activity]').click()");
   await until(()=>evaluate("document.querySelector('.creator-activity')?.open"),area+' Activity opens');
   await evaluate("document.querySelector('.creator-activity [aria-label=\"Close Activity\"]').click()");
   await until(()=>evaluate("!document.querySelector('.creator-activity').open"),area+' Activity closes');
   assert.equal(await evaluate("!!document.querySelector('.creator-feed__tools')"),false,area+' guests cannot access private feed');
   if(area==='jenn'){
    assert.equal(await evaluate("!!document.querySelector('.afterhours-public__access')"),true,'Jenn has the shared membership gate');
    await until(()=>evaluate("!!document.querySelector('.jenn-art')"),'Jenn public art remains visible');
   }
   // Trusted membership bridge simulation is restricted to this local test fixture.
   await until(()=>evaluate(`(()=>{
     const frame=document.querySelector('iframe[title="Secure WildCard membership verification"]');
     if(document.querySelector('.creator-feed__tools'))return true;
     if(!frame?.contentWindow)return false;
     window.dispatchEvent(new MessageEvent('message',{origin:'https://party.wildcarddev.com',source:frame.contentWindow,data:{type:'wildcard:afterhours:access:v1',area:${JSON.stringify(area)},allowed:true,status:200}}));
     return false;
   })()`),area+' member feed');
   if(!desktop)await verifyConciergeClearance(area+' member',testWidth,testHeight);
   if(area==='jenn'){
    await evaluate("Array.from(document.querySelectorAll('#creator-member-tabs button')).find(b=>b.textContent==='Art').click()");
    await until(()=>evaluate("!!document.querySelector('.jenn-art')"),'Jenn member art is preserved');
    await evaluate("Array.from(document.querySelectorAll('#creator-member-tabs button')).find(b=>b.textContent==='Posts').click()");
   }
   await until(()=>evaluate("!!document.querySelector('.creator-feed .creator-feed__save')"),area+' save control');
   const title=await evaluate("document.querySelector('.creator-feed .creator-feed__save').getAttribute('aria-label')");
   const prior=await evaluate("document.querySelector('.creator-feed .creator-feed__save').getAttribute('aria-pressed')==='true'");
   if(!prior)await evaluate("document.querySelector('.creator-feed .creator-feed__save').click()");
   await until(()=>evaluate("document.querySelector('.creator-feed .creator-feed__save').getAttribute('aria-pressed')==='true'"),area+' post saved');
   await evaluate("Array.from(document.querySelectorAll('.creator-feed__filters button')).find(b=>b.textContent==='Saved').click()");
   await until(()=>evaluate("!!document.querySelector('.creator-feed .creator-feed__save[aria-pressed=true]')"),area+' saved post rendered');
   if(!prior)await evaluate(`Array.from(document.querySelectorAll('.creator-feed .creator-feed__save')).find(b=>b.getAttribute('aria-label')===${JSON.stringify('Remove saved '+(title||'').replace(/^Save /,''))})?.click()`);
   await evaluate("Array.from(document.querySelectorAll('.creator-feed__filters button')).find(b=>b.textContent==='All').click()");
   await evaluate(`(()=>{const input=document.querySelector('.creator-feed__search input');const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;setter.call(input,'__no_results_abcdef__');input.dispatchEvent(new Event('input',{bubbles:true}))})()`);
   await until(()=>evaluate("!!document.querySelector('.creator-feed__empty')"),area+' search empty state');
   await evaluate(`(()=>{const input=document.querySelector('.creator-feed__search input');const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;setter.call(input,'');input.dispatchEvent(new Event('input',{bubbles:true}))})()`);
   await until(()=>evaluate("!!document.querySelector('.creator-feed .creator-feed__save')"),area+' search reset');
   console.log(JSON.stringify({creatorFeedRollout:true,area,testWidth,testHeight,desktop}));
  }
  if(mode==='cinematic'){
   await verifyEricaOrbit(390,844);
   await verifyLucyBio(390,844);
   await verifyEricaOrbit(1440,900,true);
   await verifyKandyCraps(390,844);
   await verifyKandyCraps(1440,900,true);
   await verifyLucyBio(1440,900,true);
   for(const area of ['penny','kandy','ashley','jenn','lucy'])await verifyCreatorFeed(area,390,844);
   for(const area of ['penny','kandy','ashley','jenn'])await verifyCreatorFeed(area,1440,900,true);
  }else if(watch){
   await verifyEricaOrbit(240,320);
   await verifyLucyBio(240,320);
   await verifyCreatorFeed('kandy',240,320);
  }
  return images;
 }finally{
  socket?.close();child.kill('SIGTERM');
  await Promise.race([new Promise(r=>child.once('exit',r)),pause(2000)]);
  await rm(dir,{recursive:true,force:true,maxRetries:3,retryDelay:200});
 }
}
await until(async()=>{try{return (await fetch(origin)).ok}catch{return false}},'Vite preview',30000);
const baseline=await browser('cinematic',390,844);
for(const mode of ['balanced','lightweight'])assert.deepEqual(await browser(mode,390,844),baseline,mode+' same artwork and link destinations');
await browser('lightweight',240,320,true);
console.log('Protected spinner browser smoke checks passed.');
