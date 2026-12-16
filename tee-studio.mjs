const root=document.querySelector('.studio-track'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const enable=root?.querySelector('.studio-enable'), status=root?.querySelector('.studio-status');
const mobile=matchMedia('(max-width: 700px), (pointer: coarse)'), connection=navigator.connection;
const lite=Boolean(connection?.saveData || /^(slow-2g|2g)$/.test(connection?.effectiveType||'') || (navigator.deviceMemory && navigator.deviceMemory<3));
let startPromise, requested=false;
function begin(manual=false){
 if(!root||reduced.matches||startPromise||requested||(!manual&&(mobile.matches||lite)))return;
 requested=true;if(manual&&enable){enable.disabled=true;enable.textContent='Loading 3D…';}
 const load=()=>{requested=false;if(reduced.matches||startPromise||(!manual&&(root.getBoundingClientRect().bottom<0||window.scrollY>root.offsetTop+Math.min(innerHeight*.30,230))))return;
 startPromise=import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.min.js').then(T=>{if(!build(T))throw new Error('No WebGL');if(enable)enable.hidden=true;}).catch(()=>{if(enable){enable.hidden=true;status.textContent='3D is unavailable on this device. The full case study is still below.';}});
 };
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if('requestIdleCallback' in window)requestIdleCallback(load,{timeout:390});else setTimeout(load,45);
 }));
}
function setup(){if(enable&&!startPromise)enable.hidden=reduced.matches||(!mobile.matches&&!lite);if(!mobile.matches&&!lite)begin();}
enable?.addEventListener('click',()=>begin(true));setup();reduced.addEventListener('change',setup);
function build(T){
const film=root.querySelector('.case-film'), holder=root.querySelector('.studio-canvas'), badge=film.querySelector('.studio-beat');
let r;try{r=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});}catch{return;}
const world=new T.Scene();world.background=new T.Color('#21171a');world.fog=new T.FogExp2('#251615',.026);
const cam=new T.PerspectiveCamera(45,1,.045,48);
const small=matchMedia('(max-width: 700px), (pointer: coarse)').matches;
r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.46;r.shadowMap.enabled=!small;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=!small;r.shadowMap.type=T.PCFSoftShadowMap;
r.domElement.setAttribute('aria-hidden','true');holder.append(r.domElement);
const v=(x,y,z)=>new T.Vector3(x,y,z), std=(color,roughness=.7,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
let seed=4187;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function painted(base,kind){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);for(let i=0;i<6400;i++){const a=rand(),b=rand(),q=rand();x.fillStyle=q>.5?'rgba(234,197,173,.075)':'rgba(48,21,17,.065)';x.fillRect(a*256,b*256,kind==='wood'?1+1*rand():1+6*rand(),kind==='wood'?9+110*rand():1+5*rand());}if(kind==='wood'){for(let i=0;i<256;i+=42){x.fillStyle='rgba(25,11,9,.2)';x.fillRect(i,0,1.5,256)}}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy());return t;}
const plasterMap=painted('#ac8276','paint'),woodMap=painted('#5a3129','wood'),darkMap=painted('#613936','paint');woodMap.repeat.set(3,5);
const cream=std('#fff1df',.83,0,{map:plasterMap}), rose=std('#d9a797',.75,0,{map:plasterMap}), dark=std('#9c6563',.78,0,{map:darkMap}), floor=std('#c59d84',.54,.07,{map:woodMap}), board=std('#61474b',.5), bronze=std('#b78257',.27,.6), velvet=std('#742f43',.92), shadow=std('#27181a',.91), white=std('#fff1da',.44), mirror=std('#c8a9a3',.17,.77), screenBody=std('#302126',.31,.25);
function env(){const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.fillStyle='#594144';g.fillRect(0,0,128,64);for(const [x,y,a,col] of [[30,24,16,'#ffe9d1'],[90,22,18,'#f1bb9d'],[61,47,14,'#975b6d']]){const d=g.createRadialGradient(x,y,0,x,y,a);d.addColorStop(0,col);d.addColorStop(1,'#ffffff00');g.fillStyle=d;g.fillRect(x-a,y-a,a*2,a*2);}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;return t;}
const envMap=env();const gen=new T.PMREMGenerator(r);const envTarget=gen.fromEquirectangular(envMap);world.environment=envTarget.texture;envMap.dispose();gen.dispose();
const hemi=new T.HemisphereLight('#fff0de','#4f232d',2.03);world.add(hemi);
const mesh=(geom,mat,x=0,y=0,z=0,cast=true)=>{const a=new T.Mesh(geom,mat);a.position.set(x,y,z);a.castShadow=cast;a.receiveShadow=true;world.add(a);return a;};
const box=(x,y,z,w,h,d,m,cast=true)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,cast);
const cyl=(x,y,z,rt,rb,h,m,n=24)=>mesh(new T.CylinderGeometry(rt,rb,h,n),m,x,y,z);
const orb=(x,y,z,rr,m,sh=true)=>mesh(new T.SphereGeometry(rr,16,10),m,x,y,z,sh);
function line(x1,y1,z1,x2,y2,z2,width,m){const a=v(x1,y1,z1),b=v(x2,y2,z2),o=cyl(0,0,0,width,width,a.distanceTo(b),m,12);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(v(0,1,0),b.sub(a).normalize());return o;}
function light(x,y,z,to,power,col,angle,shadowed=false){const a=new T.SpotLight(col,power,21,angle,.56,1.25);a.position.set(x,y,z);a.target.position.set(...to);a.castShadow=shadowed&&!small;if(a.castShadow){a.shadow.mapSize.set(1024,1024);a.shadow.bias=-.0002;a.shadow.normalBias=.023;}world.add(a,a.target);return a;}
light(-2,4.6,-2.8,[-2.65,.85,-4.65],49,'#ffd7af',.70,true);
light(3.2,4.4,-5.7,[1.34,1.65,-8.7],50,'#ffe2ca',.68,true);
light(.3,4.2,3.8,[0,1.6,1.7],43,'#ffb485',.61);
for(const [x,y,z,power,col] of [[-2.65,2.4,-5.2,8,'#ffc794'],[3.15,2.7,-4.8,6,'#efafbd'],[0,2.8,-6.6,7,'#ffcba0']]){let l=new T.PointLight(col,power,9,1.45);l.position.set(x,y,z);world.add(l);}
box(0,-.17,-2.7,11,.33,19,floor,false);box(0,4.9,-2.7,11,.18,19,dark,false);
box(-5.4,2.36,-2.7,.20,4.91,19,rose,false);box(5.4,2.36,-2.7,.20,4.91,19,cream,false);box(0,2.36,-9.6,11,4.91,.2,cream,false);
for(const [x,z,X,Z] of [[-5.22,5,-5.22,-9.46],[5.22,5,5.22,-9.46],[-5.21,-9.41,5.21,-9.41]]){line(x,.075,z,X,.075,Z,.055,bronze);line(x,4.65,z,X,4.65,Z,.026,bronze);}
function arch(x,z,span,top,trim){const width=span/2, bottom=top-width,shape=new T.Shape();shape.moveTo(-width,0);shape.lineTo(-width,bottom);shape.absarc(0,bottom,width,Math.PI,0,true);shape.lineTo(width,0);shape.closePath();
const wall=new T.Shape();wall.moveTo(-5.3,-.03);wall.lineTo(5.3,-.03);wall.lineTo(5.3,4.82);wall.lineTo(-5.3,4.82);wall.closePath();wall.holes.push(shape);
mesh(new T.ExtrudeGeometry(wall,{depth:.38,bevelEnabled:false,curveSegments:26}),dark,x,0,z);
for(const dz of [z-.025,z+.405]){line(x-width,.01,dz,x-width,bottom,dz,.026,trim);line(x+width,.01,dz,x+width,bottom,dz,.026,trim);let cv=new T.CatmullRomCurve3(Array.from({length:33},(_,i)=>v(x+width*Math.cos(i/32*Math.PI),bottom+width*Math.sin(i/32*Math.PI),dz)));mesh(new T.TubeGeometry(cv,36,.028,8,false),trim);}
}
arch(0,1.80,3.85,3.93,bronze);
for(let i=0;i<21;i++){const x=-5.15+i*.51;box(x,2.4,-9.43,.026,4.6,.044,i%3===0?bronze:rose,false);}
for(let i=0;i<27;i++){const z=-7.65+i*.29;const q=i%4;box(5.26-Math.sin(i*.62)*.075,2.35,z,.12+(q*.013),4.63,.19,i%2?velvet:dark,false);}
const glow=new T.MeshBasicMaterial({color:'#fff1d2'}), lightTrim=std('#b6936b',.27,.44);
function sconce(x,z){box(x,2.55,z,.13,.8,.10,bronze);cyl(x,2.55,z+.12,.026,.026,.68,glow,12);orb(x,2.91,z+.12,.058,lightTrim);orb(x,2.19,z+.12,.058,lightTrim);}
sconce(-4.45,1.71);sconce(4.44,1.71);sconce(-4.43,-9.28);sconce(4.57,-9.29);
const surface=std('#dcbcaa',.28,.08),table=std('#774b43',.45,0,{map:painted('#9e6d5f','wood')});
box(-2.45,.84,-4.95,3.66,.14,1.19,surface);
box(-2.45,.70,-5.05,3.56,.18,.92,table);
for(const a of [-4.02,-.88])for(const z of [-5.37,-4.53])cyl(a,.353,z,.047,.034,.71,bronze);
box(-2.44,2.12,-5.51,2.74,2.14,.11,bronze);
box(-2.44,2.12,-5.445,2.57,1.97,.049,mirror);
const bulbs=[];for(let i=0;i<7;i++){const x=-3.64+i*.4;bulbs.push([x,3.08], [x,1.16]);}for(let j=1;j<5;j++){bulbs.push([-3.65,1.16+j*.40],[-1.24,1.16+j*.40]);}
for(const [x,y] of bulbs){orb(x,y,-5.303,.072,bronze);orb(x,y,-5.246,.061,glow,false);}
box(-2.46,.53,-3.85,.89,.16,.75,velvet);box(-2.46,.92,-3.53,.85,.66,.15,velvet);
for(const x of [-2.83,-2.07])for(const z of [-4.14,-3.57])cyl(x,.25,z,.037,.027,.5,bronze);
const serum=std('#843c56',.3,.16), pink=std('#c7828b',.54), glass=std('#f0b987',.19,.06);
for(let i=0;i<13;i++){const x=-3.94+rand()*2.91,z=-5.21+rand()*.57,h=.12+rand()*.23,rad=.032+rand()*.038;cyl(x,.92+h/2,z,rad*.96,rad,h,i%3===0?glass:i%2?serum:pink);cyl(x,.92+h+.033,z,rad*.76,rad*.88,.066,i%2?bronze:screenBody);}
for(const x of [-3.45,-1.42]){cyl(x,1.015,-4.74,.083,.061,.17,white);for(let i=0;i<7;i++){const a=rand()-.5,b=rand()-.5;line(x+a*.04,1.06,-4.74+b*.04,x+a*.22,1.39+i%3*.027,-4.74+b*.19,.007,bronze);const head=orb(x+a*.22,1.405+i%3*.027,-4.74+b*.19,.026,i%2?board:surface);head.scale.y=1.45;}}
box(-2.02,.939,-4.61,.39,.04,.22,screenBody);for(let i=0;i<8;i++){const clr=['#e2af8a','#9d6260','#613644','#df9e7d'][i%4];cyl(-2.16+(i%4)*.089,.968,-4.67+Math.floor(i/4)*.10,.026,.026,.01,std(clr,.91),14);}
function plant(x,z,size){cyl(x,.22*size,z,.3*size,.21*size,.44*size,rose);const leaf=std('#45634b',.83);for(let i=0;i<10;i++){let a=i*2.399,xx=x+Math.sin(a)*(.18+rand()*.37)*size,zz=z+Math.cos(a)*(.18+rand()*.34)*size,yy=(.81+rand()*.73)*size;line(x,.39*size,z,xx,yy,zz,.008,board);let o=orb(xx,yy,zz,.15*size,leaf);o.scale.set(.46,2.1,.19);o.rotation.set(a*.4,0,a*.6);}}
plant(3.48,-7.48,1.5);plant(-4.66,-3.12,1.05);
const sx=1.23, sy=1.84, sz=-8.88, sw=3.62, sh=2.53;
box(sx,sy,sz,sw+.19,sh+.18,.115,screenBody);box(sx,sy,sz+.071,sw+.08,sh+.08,.028,bronze);
const screen=new T.MeshBasicMaterial({color:'#f9e1d4',toneMapped:false});
// Consolidate identical static props into one draw call per geometry/material.
const groups=new Map();
for(const o of world.children){
 if(!o.isMesh||o.material===screen||!o.geometry.parameters||!['BoxGeometry','CylinderGeometry','SphereGeometry'].includes(o.geometry.type))continue;
 const key=o.geometry.type+JSON.stringify(o.geometry.parameters)+'/'+o.material.id+'/'+o.castShadow;
 if(!groups.has(key))groups.set(key,[]);
 groups.get(key).push(o);
}
for(const list of groups.values()){
 if(list.length<3)continue;
 const first=list[0], batch=new T.InstancedMesh(first.geometry,first.material,list.length);batch.castShadow=first.castShadow;batch.receiveShadow=true;
 list.forEach((o,i)=>{o.updateMatrix();batch.setMatrixAt(i,o.matrix);world.remove(o);if(i)o.geometry.dispose();});batch.computeBoundingSphere();world.add(batch);
}
const loader=new T.TextureLoader();loader.load(new URL('assets/tee-gallery.webp',import.meta.url).href,tex=>{tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());screen.color.set('#ffffff');screen.map=tex;screen.needsUpdate=true;schedule();},undefined,()=>{});
mesh(new T.PlaneGeometry(sw,sh),screen,sx,sy,sz+.094,false);
box(sx,.48,sz+.045,.175,.42,.12,bronze);box(sx,.220,sz+.045,1.17,.12,.42,screenBody);
const cp=new T.CatmullRomCurve3([v(-.20,1.64,6.1),v(.05,1.69,3.15),v(.21,1.67,1.41),v(-.34,1.77,-1.26),v(-.54,1.76,-3.18),v(.45,1.69,-5.34),v(1.16,1.82,-6.66)]);
const target=new T.CatmullRomCurve3([v(.16,1.91,-3.6),v(.25,1.94,-4.25),v(-.62,1.96,-4.95),v(-2.34,1.83,-5.10),v(-2.01,1.71,-5.28),v(.79,1.81,-8.63),v(1.23,1.84,-8.79)]);
let pending=false, lost=false, lastBeat=-1, prevW=0, prevH=0, prevDpr=0, pressure=0, adapt=1, prevTick=0, prevProgress=-1;const limit=t=>Math.max(0,Math.min(1,t));
function reset(){document.body.classList.remove('studio-ready');}
function update(){pending=false;if(lost||reduced.matches){reset();return;}
document.body.classList.add('studio-ready');
const b=film.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;
const size=holder.getBoundingClientRect();if(!size.width||!size.height)return;
const t=limit(-root.getBoundingClientRect().top/Math.max(1,root.offsetHeight-film.offsetHeight));const k=t*t*(3-2*t);
const now=performance.now(),frameGap=now-prevTick,moving=t!==prevProgress;prevTick=now;prevProgress=t;
if(small&&moving&&frameGap<200){pressure=frameGap>40?pressure+1:Math.max(0,pressure-1);if(pressure>4){adapt=Math.max(.68,adapt-.15);pressure=0;}}

cam.aspect=size.width/size.height;const isPhone=cam.aspect<.82;cam.fov=isPhone?61:45;cam.updateProjectionMatrix();cam.position.copy(cp.getPoint(k));if(isPhone&&t>.68)cam.position.z+=(t-.68)*3.2;cam.lookAt(target.getPoint(k));
const pixelRatio=Math.min(devicePixelRatio||1,small?1:1.45)*adapt;
if(pixelsChanged(size.width,size.height,pixelRatio)){r.setPixelRatio(pixelRatio);r.setSize(size.width,size.height,false);prevW=size.width;prevH=size.height;prevDpr=pixelRatio;}
r.render(world,cam);
film.style.setProperty('--film-progress',t.toFixed(3));film.style.setProperty('--studio-copy',String(1-limit((t-.10)/.35)));film.style.setProperty('--studio-dim',String(.76-.56*limit((t-.08)/.38)));
film.dataset.studioProgress=t.toFixed(3);const n=t<.30?0:t<.74?1:2;if(n!==lastBeat){lastBeat=n;badge.textContent=['01 / Enter the studio','02 / The makeup station','03 / The public gallery'][n];}
}
function pixelsChanged(w,h,d){return w!==prevW||h!==prevH||d!==prevDpr;}
function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;reset()});r.domElement.addEventListener('webglcontextrestored',()=>{lost=false;r.shadowMap.needsUpdate=!small;schedule()});
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});reduced.addEventListener('change',schedule);schedule();return true;
}
