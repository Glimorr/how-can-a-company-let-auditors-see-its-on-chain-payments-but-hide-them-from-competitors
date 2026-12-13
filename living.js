'use strict';
(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const q=(s,r=document)=>Array.from(r.querySelectorAll(s));
 const clamp=v=>Math.max(0,Math.min(1,v));
 const elements=[],seams=q('.ledger-seam'),lens=document.querySelector('.lens-art');
 function heading(h){
   const walker=document.createTreeWalker(h,NodeFilter.SHOW_TEXT),nodes=[];
   while(walker.nextNode())nodes.push(walker.currentNode);
   let i=0;
   for(const n of nodes){
    const f=document.createDocumentFragment();
    for(const token of n.textContent.split(/(\s+)/)){
     if(!token)continue;
     if(/^\s+$/.test(token)){f.append(document.createTextNode(token));continue}
     const word=document.createElement('span');word.className='flow-word';word.textContent=token;
     word.style.setProperty('--stagger',Math.min(i++,10)*.052);f.append(word);
    }
    n.replaceWith(f)
   }
   h.classList.add('flow-heading');elements.push({el:h,kind:'heading',value:1});
 }
 // The question and direct answer remain immediately readable.
 q('.chapter h2').forEach(heading);
 const selectors=['.chapter .kicker','.chapter .intro','.disclosure-icon','.journey-beat>p','.journey-beat>a','.experiment','.evidence-pair>figure','.balance','.role-lab','.wide-stat','.proof-lab','.model-table','.archive-grid','.figure-gallery','.film','.footer-links','.hero-foot>div'];
 const seen=new Set();
 for(const selector of selectors)for(const el of q(selector)){
  if(seen.has(el))continue;seen.add(el);
  const graphic=el.matches('.disclosure-icon,.experiment,.evidence-pair>figure,.balance,.role-lab,.proof-lab,.model-table,.archive-grid,.film');
  const kind=el.matches('.wide-stat,.hero-foot>div')?'metric':graphic?'graphic':'text';
  // Avoid nested animated parents affecting their own progress calculations.
  el.classList.add('flow-item');if(graphic)el.classList.add('flow-graphic');
  el.dataset.flowKind=kind;elements.push({el,kind,value:1});
 }
 const watched=new Set([...elements.map(e=>e.el),...seams,lens].filter(Boolean));
 let active=new Set(watched),pending=0;
 const disabled=()=>reduce.matches||document.body.classList.contains('paused')||document.hidden;
 function request(){if(!pending)pending=requestAnimationFrame(update)}
 function update(){
  pending=0;const h=innerHeight,off=disabled(),small=innerWidth<601;
  // Read bounds first; writes occur only after collecting all targets.
  const writes=[];
  for(const entry of elements){
   if(off){writes.push([entry,1]);continue}
   if(!active.has(entry.el))continue;
   const box=entry.el.getBoundingClientRect();
   const previousOffset=entry.kind==='heading'?0:(1-entry.value)*(small?(entry.kind==='graphic'?18:14):(entry.kind==='graphic'?34:24));
   const top=box.top-previousOffset;
   let p=clamp((h*.98-top)/(h*.34));
   // Make fully visible content immediately legible after jumping or focusing.
   if(entry.el.contains(document.activeElement))p=1;
   writes.push([entry,p]);
  }
  const seamWrites=seams.filter(el=>active.has(el)).map(el=>[el,clamp((h-el.getBoundingClientRect().top)/(h+el.offsetHeight))]);
  for(const [entry,p] of writes){if(Math.abs(entry.value-p)>.0005){entry.value=p;entry.el.style.setProperty('--flow',p.toFixed(4))}}
  for(const [el,p] of seamWrites)el.style.setProperty('--seam-progress',(off?.5:p).toFixed(4));
  document.documentElement.dataset.flowActive=String(!off);
 }
 if('IntersectionObserver'in window){
   active=new Set();
   const io=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting)active.add(e.target);else active.delete(e.target);if(e.target.matches('.ledger-seam,.lens-art,.role-lab,.proof-lab,.disclosure-icon'))e.target.classList.toggle('is-near',e.isIntersecting)}request()},{rootMargin:'240px 0px'});
   watched.forEach(el=>io.observe(el));
 }
 window.addEventListener('ledger-scroll',request);
 window.addEventListener('ledger-motion',request);
 window.addEventListener('resize',request,{passive:true});
 reduce.addEventListener('change',request);
 document.addEventListener('visibilitychange',request);
 document.addEventListener('focusin',request);
 if('ResizeObserver'in window)new ResizeObserver(request).observe(document.querySelector('main'));
 request();
})();
