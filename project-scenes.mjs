const root=document.querySelector('[data-scene]'), film=root?.querySelector('.case-film'), holder=root?.querySelector('.studio-canvas'), button=root?.querySelector('.studio-enable'), status=root?.querySelector('.studio-status'), note=root?.querySelector('.studio-beat');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width: 700px), (pointer: coarse)'), net=navigator.connection, lite=Boolean(net?.saveData||/^(2g|slow-2g)$/.test(net?.effectiveType||'')||(navigator.deviceMemory&&navigator.deviceMemory<3));
const library='https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.min.js';
let started=false, loading=false;
function gate(){if(!root||started||loading)return;button.hidden=reduced.matches||(!mobile.matches&&!lite);if(!button.hidden||reduced.matches)return;requestAnimationFrame(()=>setTimeout(()=>{if(!reduced.matches&&!mobile.matches&&!lite&&window.scrollY<root.offsetTop+Math.min(innerHeight*.30,230))launch(false);},100));}
function launch(manual){if(loading||started||reduced.matches)return;loading=true;if(manual){button.disabled=true;button.textContent='Loading 3D…';}import(library).then(T=>{if(reduced.matches){loading=false;button.disabled=false;button.textContent='Turn on 3D';gate();return;}start(T);started=true;button.hidden=true;}).catch(()=>{button.hidden=true;status.textContent='The 3D scene is unavailable. You can still read the case study below.';});}
button?.addEventListener('click',()=>launch(true));reduced.addEventListener('change',gate);mobile.addEventListener('change',gate);gate();
function start(T){
const id=root.dataset.scene,prefs={
clinic:{colors:['#2d523e','#d1c5a5','#9d835e','#305d4c','#b69153'],notes:['01 / Clinic entrance','02 / Reception desk','03 / The walk-in workflow'],title:'WALK-IN CHECK-IN',name:'SULAWOG CLINIC',label:'Illustrative workflow / No patient data',items:['01  Find or register a visitor','02  Add to the walk-in queue','03  Hand over to the clinic team'],camera:[[-.2,1.8,7.2],[0,1.72,2.4],[.16,1.7,-.45],[-1.28,1.76,-2.62],[.15,1.82,-5.35]],focus:[[0,1.93,-3.0],[-.65,1.8,-4.53],[-1.2,1.65,-4.84],[-1.1,1.73,-5.42],[1.0,1.88,-8.86]]},
store:{colors:['#32583f','#e3c9a0','#977449','#405f43','#c9a063'],notes:['01 / From the shelf','02 / Pack the order','03 / Checkout handoff'],title:'A CLEARER CHECKOUT',name:'SULAWOG SHOP',label:'Design decision / Flow diagram',items:['01  Browse and add to basket','02  Check the reward and total','03  Continue to Paystack'],camera:[[-.68,1.74,7.1],[.12,1.7,2.2],[1.25,1.66,-.28],[.48,1.74,-3.2],[.76,1.81,-5.39]],focus:[[.46,1.72,-3.1],[1.69,1.67,-4.91],[2.28,1.55,-4.23],[1.5,1.60,-5.6],[1.0,1.88,-8.86]]},
warehouse:{colors:['#274746','#a79a7f','#655741','#344f48','#d3a273'],notes:['01 / Along the receiving bay','02 / Three contributing batches','03 / One traceable dispatch'],title:'300 KG TEST DISPATCH',name:'KENCHES / WAREHOUSE',label:'Acceptance test / Not a real shipment',items:['SOURCE A  /  100 kg','SOURCE B  /  80 kg','SOURCE C  /  120 kg'],camera:[[-.29,1.95,7.5],[.4,1.9,2.39],[.92,1.70,-.83],[-.20,1.85,-3.7],[.78,1.86,-5.55]],focus:[[1.24,2.3,-4.3],[2.22,1.2,-4.4],[2.13,1.02,-4.48],[.2,1.5,-7.5],[1.0,1.88,-8.86]]},
'saffron-care':{colors:['#403b59','#d7c8c0','#746c80','#5e626f','#c4a497'],notes:['01 / Enter the welcome space','02 / The support offer','03 / The public website'],title:'SAFFRON SOCIAL CARE',name:'SAFFRON / SOCIAL CARE',label:'Public website capture',items:['Family support','Social care services','Find out how to get in touch'],camera:[[-.85,1.77,7.21],[.35,1.73,2.38],[.98,1.65,-.42],[-.83,1.73,-3.35],[.75,1.83,-5.45]],focus:[[.12,1.8,-3.8],[-1.42,1.8,-4.45],[-2.65,1.55,-4.9],[-.72,1.7,-7.3],[1.0,1.88,-8.86]]},
saffron:{colors:['#6d4a2d','#e2c6a9','#9b6d49','#944d30','#eda04e'],notes:['01 / Enter the exhibit','02 / Mission and programmes','03 / The public website'],title:'SAFFRON SDGF',name:'SAFFRON / PUBLIC WEBSITE',label:'Public website capture',items:['Safety · Dignity · Education','See the programmes','Find a way to get involved'],camera:[[-.60,1.73,7.3],[.03,1.68,2.68],[.82,1.65,-.45],[-1.12,1.75,-3.25],[.73,1.80,-5.47]],focus:[[.2,1.75,-4.1],[-1.2,1.8,-4.5],[-2.63,1.38,-4.62],[-.8,1.95,-7.62],[1.0,1.88,-8.86]]}
};const p=prefs[id];if(!p)throw new Error('No matching scene');
const [deep,cream,floorTone,accent,brass]=p.colors;
const r=new T.WebGLRenderer({antialias:!mobile.matches,powerPreference:'low-power'}),scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.05,47);
scene.background=new T.Color(deep);scene.fog=new T.FogExp2(deep,.030);
r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.38;
holder.appendChild(r.domElement);r.domElement.setAttribute('aria-hidden','true');
const v=(x,y,z)=>new T.Vector3(x,y,z),std=(color,roughness=.73,metalness=0,more={})=>new T.MeshStandardMaterial({color,roughness,metalness,...more});
let rng=2317;function rnd(){rng=(rng*1664525+1013904223)>>>0;return rng/4294967296;}
function grit(col,stretch=0){const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');g.fillStyle=col;g.fillRect(0,0,160,160);for(let i=0;i<3200;i++){g.fillStyle=rnd()>.58?'#fff5d918':'#281b1714';g.fillRect(rnd()*160,rnd()*160,1+rnd()*3,1+rnd()*(4+stretch));}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3);return t;}
const walls=std('#fff1da',.79,0,{map:grit(cream)}),contrast=std('#e8d5c1',.84,0,{map:grit(deep)}),ground=std('#e9d8bd',.70,0,{map:grit(floorTone,id==='warehouse'?0:13)}), metal=std(brass,.32,.40),color=std(accent,.55),brown=std('#78533b',.86),shadow=std('#28251d',.87),linen=std('#f1dfbd',.54),glow=new T.MeshBasicMaterial({color:'#fff1d2'}),glass=std('#96b0a1',.28,.13);
const hemi=new T.HemisphereLight('#fff0d6','#443624',2.45);scene.add(hemi);
for(const [x,y,z,power,col] of [[-2.7,4.2,-2.5,38,'#ffe3bd'],[3.5,3.8,-5.7,47,'#e4f1d0'],[-.1,4.15,1,28,'#ffd3a2']]){const l=new T.PointLight(col,power,16,1.33);l.position.set(x,y,z);scene.add(l);}
const mesh=(g,m,x=0,y=0,z=0)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);scene.add(a);return a;};
const box=(x,y,z,w,h,d,m)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z);
const cy=(x,y,z,a,b,h,m,n=10)=>mesh(new T.CylinderGeometry(a,b,h,n),m,x,y,z);
const orb=(x,y,z,s,m,n=9)=>mesh(new T.SphereGeometry(s,n,7),m,x,y,z);
function line(a,b,rr,m){let x=v(...a),y=v(...b),o=cy(0,0,0,rr,rr,x.distanceTo(y),m,7);o.position.copy(x).lerp(y,.5);o.quaternion.setFromUnitVectors(v(0,1,0),y.sub(x).normalize());return o;}
function plane(w,h,m,x,y,z){return mesh(new T.PlaneGeometry(w,h),m,x,y,z);}
function textArt(words,kicker,rows=[],bg='#eee4c9',fg='#213f36'){
const c=document.createElement('canvas');c.width=768;c.height=480;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,768,480);g.strokeStyle=fg;g.globalAlpha=.35;g.strokeRect(21,21,726,438);g.globalAlpha=1;
g.fillStyle=fg;g.font='600 17px system-ui';g.fillText(kicker.toUpperCase(),42,68,682);g.font='500 65px Georgia';g.fillText(words,40,154,688);
rows.forEach((s,i)=>{g.beginPath();g.moveTo(42,205+i*65);g.lineTo(726,205+i*65);g.stroke();g.font='500 25px system-ui';g.fillText(s,42,247+i*65,678);});
const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(5,r.capabilities.getMaxAnisotropy());return new T.MeshBasicMaterial({map:t,toneMapped:false});}
function framed(x,y,z,w,h,title,kicker,rows=[],bg,fg){box(x,y,z,w+.14,h+.14,.12,metal);return plane(w,h,textArt(title,kicker,rows,bg,fg),x,y,z+.065);}
function plant(x,z,s){cy(x,.24*s,z,.26*s,.21*s,.48*s,brown);for(let i=0;i<8;i++){const a=i*2.39,y=(.71+rnd()*.59)*s,xx=x+Math.sin(a)*.35*s,zz=z+Math.cos(a)*.36*s;line([x,.43*s,z],[xx,y,zz],.008,brown);const o=orb(xx,y,zz,.13*s,color);o.scale.set(.55,1.55,.25);o.rotation.z=a*.55;}}
function lintel(z,gap,h){box(-(5.55+gap)/2,h/2,z,5.55-gap,h,.30,contrast);box((5.55+gap)/2,h/2,z,5.55-gap,h,.30,contrast);box(0,4.16,z,11.1,1.07,.3,contrast);for(const x of [-gap,gap])box(x,h/2,z+.19,.07,h,.055,metal);box(0,h,z+.19,gap*2,.055,.055,metal);}
box(0,-.17,-2.5,11.05,.33,19,ground);
box(-5.43,2.52,-2.3,.24,5.28,19,walls);box(5.43,2.52,-2.3,.24,5.28,19,walls);box(0,2.52,-9.6,11.05,5.28,.24,contrast);
box(0,5.12,-2.3,11.06,.23,19,contrast);
for(let z=4;z>-9;z-=2.2){box(0,5,z,10.45,.14,.12,metal);if(id!=='warehouse')box(0,4.93,z,4.3,.04,.16,glow);}
for(const x of [-5.27,5.27])box(x,.11,-2.5,.1,.19,18.3,metal);
lintel(1.63,id==='warehouse'?2.63:2.08,3.72);
framed(0,4.18,1.82,3.65,.37,p.name,'',[],deep,'#f3d9aa');
if(id==='clinic'){
 for(const x of [-4.24,-3.28,-2.31]){box(x,.46,-2.98,.83,.15,.69,color);box(x,.83,-3.32,.82,.59,.14,color);for(const i of [-.29,.29])for(const j of [-3.23,-2.73])cy(x+i,.23,j,.034,.033,.46,metal);}
 box(-1.18,.52,-4.63,3.48,1.03,1.02,color);box(-1.18,1.06,-4.63,3.67,.16,1.18,linen);
 for(let i=0;i<26;i++)box(-2.87+i*.126,.55,-4.111,.026,.87,.04,metal);
 box(-1.45,1.27,-4.64,.08,.28,.09,shadow);box(-1.45,1.57,-4.64,.68,.44,.073,shadow);
 plane(.61,.36,textArt('QUEUE','Check in',[],deep,'#fff2d5'),-1.45,1.57,-4.598);
 plant(3.12,-3.55,1.35);plant(-4.37,-6.11,1.22);
 framed(-2.42,2.54,-8.96,2.66,1.15,'RECEPTION','Sulawog / Clinic',[],deep,'#f1dfbd');
}
if(id==='store'){
 for(const z of [-3.55,-5.23]){box(3.00,1.49,z,2.63,2.97,.16,brown);for(let row=0;row<3;row++){
 const y=.63+row*.76;box(3,y,z+.36,2.60,.085,.68,linen);for(let col=0;col<8;col++){const x=1.99+col*.287,h=.22+(col%3)*.07;cy(x,y+.045+h*.5,z+.43,.082,.083,h,col%2?color:glass);cy(x,y+.073+h,z+.43,.074,.074,.056,linen);box(x,y+.06+h*.40,z+.516,.105,.094,.008,linen);}
 }}
 box(-1.97,.49,-3.73,2.72,.99,.96,brown);box(-1.97,1.031,-3.73,2.9,.12,1.06,linen);for(let i=0;i<6;i++)box(-2.78+(i%3)*.65,1.16+Math.floor(i/3)*.225,-3.72,.48,.225,.36,i%2?linen:metal);
 framed(-2.57,2.68,-7.55,2.7,1.12,'PACK & CHECK','Storefront operations',[],deep,'#f2dfb6');
}
if(id==='warehouse'){
 for(const z of [1,-1.7,-4.4,-7.1]){for(const x of [-4.80,4.80])box(x,2.41,z,.17,4.81,.16,color);line([-4.8,4.76,z],[0,5.0,z],.05,metal);line([0,5.0,z],[4.8,4.76,z],.05,metal);}
 const chunks=[brown,shadow,metal], pallets=[[2.45,-1.62,'A · 100 kg'],[2.70,-3.63,'B · 80 kg'],[2.89,-5.64,'C · 120 kg']];
 for(const [x,z,title] of pallets){
 for(let i=0;i<6;i++)box(x-.62+i*.247,.06,z,.17,.12,1.14,brown);
 const piles=[];for(let i=0;i<46;i++){const a=rnd()*Math.PI*2,rr=Math.sqrt(rnd())*.71,px=x+Math.cos(a)*rr,pz=z+Math.sin(a)*rr*.74,y=.18+(.72-rr)*(.43+rnd()*.58);piles.push([px,y,pz,.042+rnd()*.088,Math.floor(rnd()*3)]);}
 for(let k=0;k<3;k++){const a=piles.filter(q=>q[4]===k),j=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),chunks[k],a.length);const o=new T.Object3D();a.forEach(([px,py,pz,rr],ix)=>{o.position.set(px,py,pz);o.scale.set(rr*1.35,rr*.74,rr);o.rotation.set(rnd()*6,rnd()*6,0);o.updateMatrix();j.setMatrixAt(ix,o.matrix)});j.computeBoundingSphere();scene.add(j);}
 framed(x,.79,z+.61,.79,.34,title,'Test batch',[],deep,'#fff3d4');
 }
 box(-2.48,.21,-3.43,2.15,.42,1.66,metal);box(-2.48,.449,-3.43,2.05,.09,1.54,shadow);
 framed(-2.63,1.38,-4.36,1.38,.69,'SCALE','Receiving bay',[],deep,'#fff4d6');
}
if(id==='saffron'||id==='saffron-care'){
 for(const [x,y,z,w,h,title,strap] of [[-2.95,1.84,-3.26,1.73,2.34,id==='saffron-care'?'FAMILIES':'SAFETY','01 / People'],[-2.69,1.91,-5.02,1.74,2.40,id==='saffron-care'?'SUPPORT':'DIGNITY','02 / Services'],[-2.38,1.93,-6.82,1.74,2.31,id==='saffron-care'?'CONTACT':'EDUCATION','03 / Next steps']]){
 for(const i of [-.67,.67])box(x+i,.73,z,.06,1.47,.10,metal);
 framed(x,y,z,w,h,title,strap,[],cream,'#63371d');box(x,y-h*.28,z+.092,w*.72,.20,.03,color);
 }
 for(let i=0;i<3;i++){box(3.72,.3,-2.5-i*1.55,1.3,.6,1.01,color);box(3.72,.62,-2.5-i*1.55,1.37,.05,1.08,linen);}
 plant(3.52,-7.46,1.62);
}
const f=framed(1,1.88,-8.86,3.77,2.34,p.title,p.label,p.items,cream,deep);
box(1,.34,-8.87,.15,.53,.12,metal);box(1,.081,-8.74,.94,.13,.57,shadow);
if(id==='saffron'||id==='saffron-care')new T.TextureLoader().load(new URL(id==='saffron-care'?'assets/saffron-care-home.webp':'assets/saffron-home.webp',import.meta.url).href,t=>{t.colorSpace=T.SRGBColorSpace;f.material.map=t;f.material.needsUpdate=true;schedule();},undefined,()=>{});
const path=new T.CatmullRomCurve3(p.camera.map(a=>v(...a))), target=new T.CatmullRomCurve3(p.focus.map(a=>v(...a)));
let busy=false,lost=false,prevW=0,prevH=0,prevD=0,last=-1,pressure=0,quality=1,lastAt=0,priorT=-1;
const clamp=t=>Math.max(0,Math.min(1,t));
function draw(){busy=false;if(lost||reduced.matches){document.body.classList.remove('studio-ready');return;}document.body.classList.add('studio-ready');
const f=film.getBoundingClientRect();if(f.bottom<0||f.top>innerHeight)return;
const w=holder.clientWidth,h=holder.clientHeight;if(!w||!h)return;
const t=clamp(-root.getBoundingClientRect().top/Math.max(1,root.offsetHeight-film.offsetHeight)),k=t*t*(3-2*t);
const now=performance.now(),delta=now-lastAt;if(mobile.matches&&t!==priorT&&delta<200){pressure=delta>40?pressure+1:Math.max(0,pressure-1);if(pressure>4){quality=Math.max(.68,quality-.15);pressure=0;}}lastAt=now;priorT=t;
const dpr=Math.min(devicePixelRatio||1,mobile.matches?1:1.35)*quality;if(w!==prevW||h!==prevH||dpr!==prevD){prevW=w;prevH=h;prevD=dpr;r.setPixelRatio(dpr);r.setSize(w,h,false);}
camera.aspect=w/h;camera.fov=w/h<.82?62:46;camera.updateProjectionMatrix();camera.position.copy(path.getPoint(k));if(w/h<.82&&t>.68)camera.position.z+=(t-.68)*3;camera.lookAt(target.getPoint(k));r.render(scene,camera);
film.style.setProperty('--film-progress',t.toFixed(3));film.style.setProperty('--studio-copy',String(1-clamp((t-.10)/.32)));film.style.setProperty('--studio-dim',String(.76-.61*clamp((t-.08)/.43)));film.dataset.studioProgress=t.toFixed(3);
const n=t<.30?0:t<.74?1:2;if(n!==last){last=n;note.textContent=p.notes[n]}}
function schedule(){if(!busy){busy=true;requestAnimationFrame(draw);}}
r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;document.body.classList.remove('studio-ready');});r.domElement.addEventListener('webglcontextrestored',()=>{lost=false;schedule();});
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});reduced.addEventListener('change',schedule);schedule();
}
