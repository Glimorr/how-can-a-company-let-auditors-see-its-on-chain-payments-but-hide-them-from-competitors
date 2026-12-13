// Real WebGL geometry: three optical layers of a conceptual note, not a transaction replay.
const stage=document.getElementById('lens-stage'), canvas=document.getElementById('ledger-canvas');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let booted=false;
async function boot(){
 if(booted||reduce.matches)return;booted=true;
 try{
 const T=await import('./assets/vendor/three.module.min.js');
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setClearColor(0x20182f,0);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,50);
 camera.position.set(5.4,3.6,9);camera.lookAt(0,0,0);camera.zoom=1.24;camera.updateProjectionMatrix();
 const sculpture=new T.Group();scene.add(sculpture);
 const glass=new T.MeshBasicMaterial({color:0xbaa0e7,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide});
 const edge=new T.LineBasicMaterial({color:0xe2cffb,transparent:true,opacity:.84});
 const solid=new T.MeshBasicMaterial({color:0x372750});
 const stroke=new T.MeshBasicMaterial({color:0xd7bdf6});
 const clearStroke=new T.MeshBasicMaterial({color:0xcfe687});
 const panels=[];
 const panelgeo=new T.BoxGeometry(3.25,2.05,.065);
 const edgegeo=new T.EdgesGeometry(panelgeo);
 const bargeo=new T.BoxGeometry(1,1,1);
 function bar(g,x,y,w,h,z,mat){const b=new T.Mesh(bargeo,mat);b.position.set(x,y,z);b.scale.set(w,h,.025);g.add(b)}
 for(let k=0;k<3;k++){
  const group=new T.Group();const panel=new T.Mesh(panelgeo,glass);group.add(panel,new T.LineSegments(edgegeo,edge));
  const backing=new T.Mesh(new T.PlaneGeometry(2.95,1.73),solid.clone());backing.material.transparent=true;backing.material.opacity=k===0?.70:.48;backing.material.depthWrite=false;backing.position.z=-.045;group.add(backing);group.userData.backing=backing;
  for(let j=0;j<4;j++){const y=.57-j*.35;bar(group,-1.16,y,.42,.045,.055,stroke);if(k===0){for(let n=0;n<7;n++)bar(group,-.63+n*.24,y,.13,.055,.065,stroke)}else{bar(group,.18,y,1.28,.05,.065,k===1?clearStroke:stroke);bar(group,.91,y-.11,.62,.023,.07,stroke)}}
  const corner=new T.LineLoop(new T.BufferGeometry().setFromPoints([new T.Vector3(-1.43,.87,.06),new T.Vector3(1.43,.87,.06),new T.Vector3(1.43,-.87,.06),new T.Vector3(-1.43,-.87,.06)]),new T.LineBasicMaterial({color:0xa88aca,transparent:true,opacity:.55}));group.add(corner);
  if(k===2){bar(group,.98,-.76,.60,.07,.08,clearStroke)}
  sculpture.add(group);panels.push(group);
 }
 // Thin optical rings establish depth and give the layers a physical reference.
 const ringmat=new T.LineBasicMaterial({color:0x8f72ba,transparent:true,opacity:.25});
 for(const r of [2.25,2.7]){const pts=Array.from({length:96},(_,i)=>new T.Vector3(Math.cos(i/96*Math.PI*2)*r,Math.sin(i/96*Math.PI*2)*r,-1.42));scene.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),ringmat))}
 let visible=true,raf=0,current=0,target=0,prev=performance.now(),lost=false,role=Math.max(0,["public","auditor","owner"].indexOf(stage.dataset.view)),rolePose=0;
 function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio,1.15));renderer.setSize(w,h,false);const aspect=w/h;camera.left=-3.1*aspect;camera.right=3.1*aspect;camera.top=3.1;camera.bottom=-3.1;camera.updateProjectionMatrix();request()}
 function paused(){return reduce.matches||document.body.classList.contains('paused')||document.hidden||lost}
 function setTarget(){const r=stage.getBoundingClientRect();target=Math.max(0,Math.min(1,(innerHeight*.62-r.top)/Math.max(1,r.height*.95)));request()}
 function pose(t){sculpture.rotation.y=-.10+t*.23+rolePose*.18;sculpture.rotation.x=.03-t*.13;for(let i=0;i<3;i++){const f=i-1;const lift=Math.max(0,1-Math.abs(i-rolePose));panels[i].position.set(f*(.29+t*.60),f*(.09+t*.20)+lift*.24,f*(.22+t*.16)+lift*1.12);panels[i].rotation.y=f*.018*t;panels[i].scale.setScalar(1+lift*.12);panels[i].userData.backing.material.opacity=.30+lift*.62}renderer.render(scene,camera)}
 function frame(now){raf=0;if(!visible||paused())return;const dt=Math.min(50,now-prev);prev=now;current+=(target-current)*(1-Math.exp(-dt/110));if(Math.abs(target-current)<.001)current=target;rolePose+=(role-rolePose)*(1-Math.exp(-dt/115));if(Math.abs(role-rolePose)<.001)rolePose=role;pose(current);if(current!==target||rolePose!==role)request()}
 function request(){if(!raf&&visible&&!paused()){prev=performance.now();raf=requestAnimationFrame(frame)}}
 new ResizeObserver(resize).observe(stage);
 new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible)setTarget();else if(raf){cancelAnimationFrame(raf);raf=0}}).observe(stage);
 window.addEventListener('ledger-scroll',setTarget);window.addEventListener('ledger-role',e=>{role=['public','auditor','owner'].indexOf(e.detail);if(role<0)role=0;if(paused()){rolePose=role;if(visible&&!lost&&!reduce.matches)pose(current)}else request()});
 window.addEventListener('ledger-motion',()=>{if(paused()&&raf){cancelAnimationFrame(raf);raf=0}else request()});
 document.addEventListener('visibilitychange',request);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;stage.classList.remove('rendered')});
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;stage.classList.add('rendered');resize()});
 reduce.addEventListener('change',()=>{if(reduce.matches)stage.classList.remove('rendered');else{stage.classList.add('rendered');request()}});
 resize();pose(0);stage.classList.add('rendered');setTarget();
 }catch(e){stage.dataset.fallback='webgl-unavailable';console.warn('Conceptual SVG fallback active.',e.message)}
}
reduce.addEventListener('change',()=>{if(!reduce.matches)boot()});
if(!reduce.matches){if('IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){o.disconnect();boot()}},{rootMargin:'100px'});o.observe(stage)}else boot()}
