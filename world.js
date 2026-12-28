/* Fajr Al-Harbi — 3D world: night workroom, project environments, skills keyboard */
(function(){
const ldb = document.getElementById('ldb'), loader = document.getElementById('loader');
const done = () => loader.classList.add('done');
setTimeout(done, 7000);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = document.getElementById('gl');
let ok = !!window.THREE; try { ok = ok && !!(cv.getContext('webgl2') || cv.getContext('webgl')); } catch(e){ ok = false; }
const simple = !ok; // devices without 3D support get the flat layout automatically
document.body.classList.toggle('simple', simple);
if (!ok) { done(); return; }

const T = THREE, V3 = T.Vector3;
const C = h => new T.Color(h).convertSRGBToLinear();
const R = new T.WebGLRenderer({canvas:cv, antialias:true, powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio, 1.6));
R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.22;
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const cam = new T.PerspectiveCamera(38, 1, .05, 200);
const tex = (w,h,draw) => { const c = document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); draw(x,w,h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; t.userData = {c,x}; return t; };
const std = (hex,o={}) => new T.MeshStandardMaterial(Object.assign({color:C(hex), roughness:.7, metalness:0}, o));
const box = (w,h,d,m,p,par,sh=true) => { const o = new T.Mesh(new T.BoxGeometry(w,h,d), m); o.position.set(...p); o.castShadow = sh; o.receiveShadow = true; par.add(o); return o; };
const cyl = (r1,r2,h,m,p,par,seg=24) => { const o = new T.Mesh(new T.CylinderGeometry(r1,r2,h,seg), m); o.position.set(...p); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
const rnd = (() => { let s = 11; return () => (s = (s*16807) % 2147483647) / 2147483647; })();
const steps = n => { ldb.style.width = Math.min(100, n) + '%'; };

/* ================= ROOM ================= */
const room = new T.Scene(); room.background = C(0x05070b); room.fog = new T.Fog(C(0x05070b), 9, 22);
steps(10);
// floor: dark wood planks
const floorT = tex(1024,1024,(x,w,h)=>{ for(let i=0;i<8;i++){ const g = x.createLinearGradient(0,i*h/8,w,i*h/8+h/8); const b = 28+rnd()*10; g.addColorStop(0,`rgb(${b+14},${b+6},${b})`); g.addColorStop(1,`rgb(${b+8},${b+2},${b-3})`); x.fillStyle=g; x.fillRect(0,i*h/8,w,h/8); x.fillStyle='rgba(0,0,0,.55)'; x.fillRect(0,i*h/8,w,2); const off = rnd()*w; x.fillRect(off,i*h/8,2,h/8);
  for(let k=0;k<60;k++){ x.strokeStyle=`rgba(${rnd()>.5?255:0},${rnd()>.5?220:0},200,.035)`; x.beginPath(); const y = i*h/8 + rnd()*h/8; x.moveTo(0,y); x.bezierCurveTo(w*.3,y+rnd()*6-3,w*.6,y+rnd()*6-3,w,y); x.stroke(); } } });
floorT.wrapS = floorT.wrapT = T.RepeatWrapping; floorT.repeat.set(3,3);
const floor = new T.Mesh(new T.PlaneGeometry(14,14), std(0xffffff,{map:floorT, roughness:.42, metalness:.05})); floor.rotation.x = -Math.PI/2; floor.receiveShadow = true; room.add(floor);
// walls: charcoal plaster
const wallT = tex(512,512,(x,w,h)=>{ x.fillStyle='#363c47'; x.fillRect(0,0,w,h); for(let i=0;i<6000;i++){ const v = rnd()*26-13; x.fillStyle=`rgba(${128+v},${132+v},${140+v},.05)`; x.fillRect(rnd()*w,rnd()*h,2,2); } });
wallT.wrapS = wallT.wrapT = T.RepeatWrapping; wallT.repeat.set(4,2);
const wallM = std(0xffffff,{map:wallT, roughness:.92});
const H = 3.2;
// back wall with a window opening (x 0.7..3.9, y 0.55..2.85)
const WX0 = .7, WX1 = 3.9, WY0 = .55, WY1 = 2.85, BZ = -3;
const wallPiece = (x0,x1,y0,y1) => { const m = new T.Mesh(new T.PlaneGeometry(x1-x0,y1-y0), wallM); m.position.set((x0+x1)/2,(y0+y1)/2,BZ); m.receiveShadow = true; room.add(m); };
wallPiece(-5,WX0,0,H); wallPiece(WX1,6,0,H); wallPiece(WX0,WX1,0,WY0); wallPiece(WX0,WX1,WY1,H);
const left = new T.Mesh(new T.PlaneGeometry(8,H), wallM); left.rotation.y = Math.PI/2; left.position.set(-4.2,H/2,1); left.receiveShadow = true; room.add(left);
const ceil = new T.Mesh(new T.PlaneGeometry(14,10), std(0x101318,{roughness:1})); ceil.rotation.x = Math.PI/2; ceil.position.set(0,H,0); room.add(ceil);
// skirting
box(10,.08,.02,std(0x15181e),[0,.04,BZ+.01],room,false);
// window frame + mullions
const frameM = std(0x0c0e12,{roughness:.4, metalness:.6});
[[WX0,(WY0+WY1)/2,.06,WY1-WY0],[WX1,(WY0+WY1)/2,.06,WY1-WY0],[(WX0+WX1)/2,WY0,WX1-WX0+.06,.06],[(WX0+WX1)/2,WY1,WX1-WX0+.06,.06],[(WX0+WX1)/2,(WY0+WY1)/2,.035,WY1-WY0],[(WX0+WX1)/2,1.95,WX1-WX0,.03]].forEach(([x,y,w,h])=>box(w,h,.1,frameM,[x,y,BZ],room,false));
box(WX1-WX0+.2,.04,.28,std(0x1b1f27,{roughness:.5}),[(WX0+WX1)/2,WY0-.02,BZ+.1],room);
// night city outside
const cityT = tex(2048,1024,(x,w,h)=>{ const g = x.createLinearGradient(0,0,0,h); g.addColorStop(0,'#03060d'); g.addColorStop(.55,'#0b1628'); g.addColorStop(.78,'#1a2740'); g.addColorStop(1,'#0a0f1a'); x.fillStyle=g; x.fillRect(0,0,w,h);
  for(let i=0;i<500;i++){ x.fillStyle=`rgba(220,230,255,${rnd()*.7})`; x.fillRect(rnd()*w,rnd()*h*.5,1.4,1.4); }
  const mg = x.createRadialGradient(w*.78,h*.18,0,w*.78,h*.18,90); mg.addColorStop(0,'rgba(235,240,255,.95)'); mg.addColorStop(.12,'rgba(220,230,255,.7)'); mg.addColorStop(.3,'rgba(150,175,230,.18)'); mg.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=mg; x.fillRect(w*.6,0,w*.4,h*.5);
  [[.62,'#0b111c',.55,.9],[.7,'#070b13',.75,1]].forEach(([base,col,dens,lit])=>{ let px = 0; while(px<w){ const bw = 30+rnd()*90, bh = h*(base*.35 + rnd()*base*.55); x.fillStyle=col; x.fillRect(px,h-bh,bw,bh); if (rnd()<.25){ x.fillRect(px+bw*.45,h-bh-26,3,26); x.fillStyle='rgba(255,70,70,.9)'; x.fillRect(px+bw*.45-1,h-bh-28,5,4); }
      for(let yy=h-bh+8; yy<h-6; yy+=9) for(let xx=px+5; xx<px+bw-5; xx+=7) if (rnd()<dens*.28*lit){ const warm = rnd()<.65; x.fillStyle = warm?`rgba(255,${190+rnd()*40|0},${120+rnd()*40|0},${.45+rnd()*.5})`:`rgba(170,200,255,${.35+rnd()*.4})`; x.fillRect(xx,yy,3.4,4.4); }
      px += bw + rnd()*8; } });
  const hz = x.createLinearGradient(0,h*.75,0,h); hz.addColorStop(0,'rgba(255,170,100,0)'); hz.addColorStop(1,'rgba(255,150,90,.12)'); x.fillStyle=hz; x.fillRect(0,h*.75,w,h*.25); });
const city = new T.Mesh(new T.PlaneGeometry(16,8), new T.MeshBasicMaterial({map:cityT, fog:false})); city.position.set(2.3,1.4,-9); room.add(city);
const glass = new T.Mesh(new T.PlaneGeometry(WX1-WX0,WY1-WY0), new T.MeshStandardMaterial({color:C(0x9fb4d8), transparent:true, opacity:.06, roughness:.05, metalness:.9})); glass.position.set((WX0+WX1)/2,(WY0+WY1)/2,BZ-.02); room.add(glass);
// curtain at window side
const curT = tex(256,512,(x,w,h)=>{ for(let i=0;i<w;i++){ const v = 40+Math.sin(i*.18)*14+Math.sin(i*.05)*8; x.fillStyle=`rgb(${v},${v+4},${v+12})`; x.fillRect(i,0,1,h); } });
const curtain = new T.Mesh(new T.PlaneGeometry(.7,2.9,24,1), std(0xffffff,{map:curT, roughness:1, side:T.DoubleSide})); { const p = curtain.geometry.attributes.position; for(let i=0;i<p.count;i++) p.setZ(i, Math.sin(p.getX(i)*24)*.04); curtain.geometry.computeVertexNormals(); }
curtain.position.set(WX1+.32,1.5,BZ+.12); curtain.castShadow = true; room.add(curtain);
steps(25);

// desk
const wood = std(0x5a3c27,{roughness:.45});
const woodT = tex(512,128,(x,w,h)=>{ x.fillStyle='#6b4a31'; x.fillRect(0,0,w,h); for(let i=0;i<70;i++){ x.strokeStyle=`rgba(${rnd()>.5?40:120},${rnd()>.5?25:80},10,.18)`; x.lineWidth=rnd()*2; x.beginPath(); const y=rnd()*h; x.moveTo(0,y); x.bezierCurveTo(w*.3,y+rnd()*8-4,w*.7,y+rnd()*8-4,w,y+rnd()*4-2); x.stroke(); } });
wood.map = woodT;
const metal = std(0x1a1d23,{roughness:.35, metalness:.7});
const desk = new T.Group(); desk.position.set(-1.1,0,-2.45); room.add(desk);
box(2.2,.05,.85,wood,[0,.76,0],desk);
[[-1.02,-.36],[1.02,-.36],[-1.02,.36],[1.02,.36]].forEach(([x,z])=>box(.05,.74,.05,metal,[x,.37,z],desk));
// monitor with live code
const code = ['from vision import Model','','model = Model("dococr")','for page in uploads:','    lang = detect(page)','    text = model.read(page, lang)','    save(text, "results.json")','','def land_safely(frame):','    ground = segment(frame)','    return safest(ground)','','print("ready")'];
const scr = tex(1024,576,()=>{}); let typed = 0;
function drawCode(){ const {x} = scr.userData, w = 1024, h = 576; const g = x.createLinearGradient(0,0,w,h); g.addColorStop(0,'#0d1422'); g.addColorStop(1,'#0a0f19'); x.fillStyle=g; x.fillRect(0,0,w,h);
  x.fillStyle='#141c2c'; x.fillRect(0,0,w,34); ['#ff6b6b','#f2b56b','#7fd18b'].forEach((c,i)=>{ x.fillStyle=c; x.beginPath(); x.arc(22+i*22,17,6,0,7); x.fill(); });
  x.fillStyle='#1b2436'; x.fillRect(0,34,170,h-34); x.font='16px monospace'; ['portfolio/','  skylineeye.py','  dococr.py','  model.py','  app.py'].forEach((l,i)=>{ x.fillStyle=i===2?'#f2b56b':'#7d8aa6'; x.fillText(l,16,66+i*26); });
  x.font='22px monospace'; const n = Math.floor(typed);
  code.slice(0,n).forEach((l,i)=>{ x.fillStyle='#3c4760'; x.fillText(String(i+1).padStart(2,' '),190,72+i*34); const kw = /^(from|import|def|for|return|print)/.test(l.trim()); x.fillStyle = kw?'#86a8ff':(l.includes('"')?'#f2b56b':'#d7deea'); x.fillText(l,232,72+i*34); });
  if (n < code.length) { x.fillStyle='#f2b56b'; x.fillRect(232 + (code[n]||'').length*0, 52+n*34, 11, 24); }
  scr.needsUpdate = true; }
drawCode();
const mon = new T.Group(); mon.position.set(.15,0,-.12); desk.add(mon);
box(1.08,.64,.04,std(0x0b0c10,{roughness:.3,metalness:.5}),[0,1.2,0],mon);
const screen = new T.Mesh(new T.PlaneGeometry(1.02,.574), new T.MeshBasicMaterial({map:scr, toneMapped:false})); screen.position.set(0,1.2,.022); mon.add(screen);
box(.05,.3,.05,metal,[0,.93,-.03],mon); box(.3,.015,.2,metal,[0,.79,-.02],mon);
const scrLight = new T.PointLight(C(0x7f9cff), .9, 2.6, 2); scrLight.position.set(0,1.2,.5); mon.add(scrLight);
// keyboard, mouse, mug, notebook
box(.46,.02,.15,std(0x1c2028,{roughness:.5}),[.1,.79,.2],desk);
const keysT = tex(256,96,(x,w,h)=>{ x.fillStyle='#22262f'; x.fillRect(0,0,w,h); x.fillStyle='#343a46'; for(let r=0;r<4;r++) for(let c=0;c<14;c++) x.fillRect(4+c*18,6+r*22,14,17); });
const keysTop = new T.Mesh(new T.PlaneGeometry(.44,.13), new T.MeshStandardMaterial({map:keysT, roughness:.6})); keysTop.rotation.x = -Math.PI/2; keysTop.position.set(.1,.801,.2); desk.add(keysTop);
box(.06,.02,.1,std(0x1c2028,{roughness:.4}),[.52,.785,.22],desk);
const mug = cyl(.045,.04,.1,std(0xd9d4cc,{roughness:.35}),[-.55,.83,.15],desk); const handle = new T.Mesh(new T.TorusGeometry(.03,.008,8,16,Math.PI), mug.material); handle.position.set(-.5,.83,.15); handle.rotation.z = -Math.PI/2; desk.add(handle);
box(.3,.02,.22,std(0x23324f,{roughness:.8}),[-.75,.79,-.05],desk).rotation.y = .2;
box(.28,.012,.2,std(0xe8e2d6,{roughness:.9}),[-.75,.805,-.05],desk).rotation.y = .2;
// plant
const pot = cyl(.1,.08,.2,std(0x2a2d33,{roughness:.6}),[-.95,.88,-.25],desk);
const leafM = std(0x2f5a3b,{roughness:.6, side:T.DoubleSide});
for(let i=0;i<14;i++){ const s = new T.Shape(); s.moveTo(0,0); s.quadraticCurveTo(.05,.12,0,.3); s.quadraticCurveTo(-.05,.12,0,0); const l = new T.Mesh(new T.ShapeGeometry(s,6), leafM); const a = i/14*Math.PI*2; l.position.set(-.95,.97,-.25); l.rotation.set(-.4-rnd()*.5, a, 0, 'YXZ'); l.scale.setScalar(.8+rnd()*.6); l.castShadow = true; desk.add(l); }
// desk lamp (warm key light)
const lampM = std(0x111317,{roughness:.3,metalness:.6});
cyl(.08,.09,.025,lampM,[.85,.785,-.2],desk);
const lampA = new T.Group(); lampA.position.set(.85,.8,-.2); desk.add(lampA);
const arm1 = cyl(.012,.012,.5,lampM,[0,.24,0],lampA); arm1.rotation.z = .25; arm1.position.x = -.06;
const arm2 = cyl(.012,.012,.42,lampM,[-.2,.55,.02],lampA); arm2.rotation.z = 1.25;
const head = new T.Mesh(new T.ConeGeometry(.09,.16,24,1,true), std(0x111317,{roughness:.3,metalness:.6,side:T.DoubleSide})); head.position.set(-.38,.6,.04); head.rotation.z = .6; lampA.add(head);
const bulb = new T.Mesh(new T.SphereGeometry(.03,12,8), new T.MeshBasicMaterial({color:C(0xffd9a0)})); bulb.position.set(-.41,.56,.04); lampA.add(bulb);
const lampL = new T.SpotLight(C(0xffb469), 9, 5, .95, .55, 2); lampL.position.set(-.3,1.36,-.16); lampL.target.position.set(-.35,.7,.25); desk.add(lampL, lampL.target);
lampL.castShadow = true; lampL.shadow.mapSize.set(1024,1024); lampL.shadow.bias = -.0004; lampL.shadow.radius = 4;
const lampGlow = new T.PointLight(C(0xffa04d), 1.2, 3.2, 2); lampGlow.position.set(-.25,1.25,-.05); desk.add(lampGlow);
// wall shelf with warm LED strip and books
const shelf = new T.Group(); shelf.position.set(-1.1,1.95,-2.86); room.add(shelf);
box(1.9,.04,.26,wood,[0,0,0],shelf);
const led = new T.Mesh(new T.BoxGeometry(1.8,.008,.01), new T.MeshBasicMaterial({color:C(0xffc27a)})); led.position.set(0,-.025,.1); shelf.add(led);
[-0.6,0,.6].forEach(x=>{ const p = new T.PointLight(C(0xffa95e), .55, 1.8, 2); p.position.set(x,-.12,.2); shelf.add(p); });
const bookCols = [0x2b3445,0x3c2f2a,0x1f2a36,0x4a4136,0x2a2f3a,0x5b4a3a,0x26303f,0x3a3f4c,0x6a5a48];
let bx = -.85; for(let i=0;i<15;i++){ const w = .03+rnd()*.035, h = .2+rnd()*.12; box(w,h,.17,std(bookCols[i%bookCols.length],{roughness:.8}),[bx+w/2,.02+h/2,0],shelf); bx += w+.004; if (i===8) bx += .25; }
const stackB = [[.5,.05],[.47,.04],[.52,.045]]; let sy = .02; stackB.forEach(([w,h],i)=>{ box(.22,h,.16,std(bookCols[(i*3)%9],{roughness:.8}),[.6,sy+h/2,0],shelf).rotation.y = (i-1)*.08; sy += h; });
// framed poster: a hand-drawn neural network
const posterT = tex(600,800,(x,w,h)=>{ x.fillStyle='#e9e5dc'; x.fillRect(0,0,w,h); const L = [3,5,5,2], P = []; L.forEach((n,l)=>{ for(let i=0;i<n;i++) P.push([l, 110+l*127, 200+(i-(n-1)/2)*92]); });
  x.strokeStyle='rgba(30,36,50,.35)'; x.lineWidth=1.4; P.forEach(a=>P.forEach(b=>{ if(b[0]===a[0]+1){ x.beginPath(); x.moveTo(a[1],a[2]+100); x.lineTo(b[1],b[2]+100); x.stroke(); } }));
  P.forEach(([l,px,py])=>{ x.fillStyle = l===3?'#d98a3d':'#1f2635'; x.beginPath(); x.arc(px,py+100,15,0,7); x.fill(); });
  x.fillStyle='#1f2635'; x.font='600 34px Inter, sans-serif'; x.fillText('LEARN · SEE · BUILD',60,690); x.font='400 20px Inter, sans-serif'; x.fillStyle='#6b6f78'; x.fillText('neural network, sketched',60,730); });
const poster = new T.Group(); poster.position.set(-3.0,1.55,-2.97); room.add(poster);
box(.66,.86,.03,std(0x111317,{roughness:.4}),[0,0,0],poster);
const pp = new T.Mesh(new T.PlaneGeometry(.58,.78), new T.MeshStandardMaterial({map:posterT, roughness:.9})); pp.position.z = .017; poster.add(pp);
// chair
const chair = new T.Group(); chair.position.set(-.95,0,-1.75); chair.rotation.y = .5; room.add(chair);
const chairM = std(0x1b1e25,{roughness:.6});
box(.5,.08,.48,chairM,[0,.48,0],chair); box(.48,.6,.06,chairM,[0,.85,.24],chair).rotation.x = -.1;
cyl(.025,.025,.38,metal,[0,.27,0],chair,10); for(let i=0;i<5;i++){ const a = i*1.2566; const l = box(.03,.025,.32,metal,[Math.sin(a)*.15,.06,Math.cos(a)*.15],chair); l.rotation.y = a; }
// rug
const rug = new T.Mesh(new T.PlaneGeometry(2.6,1.8), std(0x1a1d24,{roughness:1})); rug.rotation.x = -Math.PI/2; rug.position.set(-1,.003,-1.6); rug.receiveShadow = true; room.add(rug);
// floor lamp near window (soft warm fill)
const fl = new T.Group(); fl.position.set(-3.5,0,-2.4); room.add(fl);
cyl(.14,.16,.03,lampM,[0,.015,0],fl); cyl(.012,.012,1.5,lampM,[0,.77,0],fl,8);
const shade = new T.Mesh(new T.CylinderGeometry(.14,.2,.26,24,1,true), std(0xd8cbb5,{roughness:.9, side:T.DoubleSide, emissive:C(0x6b4a28), emissiveIntensity:.6})); shade.position.set(0,1.6,0); fl.add(shade);
const flL = new T.PointLight(C(0xffb877), 1.6, 4.5, 2); flL.position.set(0,1.55,0); fl.add(flL);
// moonlight through the window
room.add(new T.HemisphereLight(C(0x3a4a6a), C(0x0f0c0a), .85));
const moon = new T.DirectionalLight(C(0x8fa8de), .75); moon.position.set(4,4.5,-8); moon.target.position.set(1,0,0); room.add(moon, moon.target);
moon.castShadow = true; moon.shadow.mapSize.set(1024,1024); Object.assign(moon.shadow.camera,{left:-4,right:4,top:4,bottom:-2,near:1,far:20}); moon.shadow.bias = -.0006;
// closing set: counter by the window
const closing = new T.Group(); closing.position.set(2.35,0,-2.35); closing.rotation.y = -.32; room.add(closing);
const cs = .72, cBody = std(0x15181e,{roughness:.55}), cTop = std(0xffffff,{map:woodT, roughness:.4});
box(1.5,.6,.46,cBody,[0,.31,.39],closing); box(1.56,.04,.5,cTop,[0,.632,.39],closing);
box(1.5,.008,.01,new T.MeshBasicMaterial({color:C(0xffc27a)}),[0,.6,.64],closing,false);
const cLight = new T.SpotLight(C(0xffc89a), 4, 5, .6, .7, 2); cLight.position.set(-.6,2.6,1.6); cLight.target.position.set(0,1.1,0); closing.add(cLight, cLight.target); cLight.castShadow = true; cLight.shadow.mapSize.set(1024,1024); cLight.shadow.bias = -.0004;
const rim = new T.PointLight(C(0x7f9cff), 1.2, 3, 2); rim.position.set(.4,1.6,-.5); closing.add(rim);
const faceL = new T.PointLight(C(0xffd6b5), 1.1, 2.6, 2); faceL.position.set(-.25,1.45,1.05); closing.add(faceL);
const books2 = [[.18,.03,0x2b3445],[.17,.025,0x4a4136]]; let by2 = .652; books2.forEach(([w,h,c])=>{ box(.26,h,.18,std(c,{roughness:.8}),[.48,by2+h/2,.45],closing); by2 += h; });
cyl(.05,.04,.12,std(0x2a2d33),[-.55,.71,.42],closing); for(let i=0;i<7;i++){ const s = new T.Shape(); s.moveTo(0,0); s.quadraticCurveTo(.03,.07,0,.16); s.quadraticCurveTo(-.03,.07,0,0); const l = new T.Mesh(new T.ShapeGeometry(s,5), leafM); l.position.set(-.55,.76,.42); l.rotation.set(-.3-rnd()*.4,i/7*6.28,0,'YXZ'); closing.add(l); }
const her = new T.Group(); her.position.set(0, 1.374*cs, .04); her.scale.setScalar(cs); closing.add(her);
let herReady = false;
// Her upper body stays as modelled; a long skirt in the same knit replaces the thin legs so the lower half matches
function dressHer(root){ let legs = null; root.traverse(o=>{ if (o.isMesh && o.name==='legs') legs = o; }); if (!legs) return;
  // soften the chest a little, fading to nothing at the collar and waist
  const fade = y => { const t = y>.05 ? (.38-y)/.33 : (y+.24)/.29; return t<=0 ? 0 : t>=1 ? 1 : t*t*(3-2*t); };
  root.traverse(o=>{ if (!o.isMesh || !/^(legs|body)$/.test(o.name)) return; const q = o.geometry.attributes.position, n = o.geometry.attributes.normal, torso = o===legs;
    for(let i=0;i<q.count;i++){ const y = q.getY(i), f = fade(y); if (!f) continue; const x = q.getX(i)+.035, z = q.getZ(i)+.22, k = torso ? 1 : 1-Math.min(1,Math.max(0,(Math.abs(x)-.2)/.09)); const a = 1-.075*f*(torso?1:.55), b = z>0 ? 1-(torso?.25:.29)*f*k : 1;
      if (n){ const X = n.getX(i)/a, Y = n.getY(i), Z = n.getZ(i)/b, L = Math.hypot(X,Y,Z)||1; n.setXYZ(i,X/L,Y/L,Z/L); } q.setX(i,x*a-.035); q.setZ(i,z*b-.22); }
    q.needsUpdate = true; if (n) n.needsUpdate = true; });
  const p = legs.geometry.attributes.position; for(let i=0;i<p.count;i++) if (p.getY(i) < -.37){ p.setX(i,-.03+(p.getX(i)+.03)*.6); p.setZ(i,-.25+(p.getZ(i)+.25)*.6); } p.needsUpdate = true;
  const prof = [[-.27,.158,.140],[-.32,.192,.160],[-.37,.222,.176],[-.43,.243,.188],[-.52,.258,.198],[-.7,.27,.206],[-1.0,.285,.215],[-1.34,.3,.225]], S = 72, pos = [], idx = [];
  const at = v => { const f = v*(prof.length-1), i = Math.min(prof.length-2,Math.floor(f)), t = f-i; return prof[i].map((q,k)=>q+(prof[i+1][k]-q)*t); }, R0 = 42;
  for(let r=0;r<=R0;r++){ const [y,rx,rz] = at(r/R0); for(let s=0;s<=S;s++){ const a = s/S*Math.PI*2, k = 1 + Math.sin(a*11)*.012*Math.min(1,Math.max(0,(-.42-y)*3)); pos.push(-.022+Math.cos(a)*rx*k, y, -.252+Math.sin(a)*rz*k); if (r<R0 && s<S){ const q = r*(S+1)+s; idx.push(q,q+1,q+S+1, q+1,q+S+2,q+S+1); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals();
  let ref = 0, best = 9; for(let i=0;i<p.count;i++){ const d = Math.abs(p.getX(i)+.03) + Math.abs(p.getY(i)+.15) + Math.max(0,-.2-p.getZ(i))*5; if (d<best){ best = d; ref = i; } } const uv = legs.geometry.attributes.uv, U = []; for(let i=0;i<pos.length/3;i++) U.push(uv.getX(ref),uv.getY(ref)); g.setAttribute('uv', new T.Float32BufferAttribute(U,2)); // one knit colour, sampled from the sweater
  const m = legs.material.clone(); m.normalMap = null; m.side = T.DoubleSide; const sk = new T.Mesh(g,m); sk.name = 'skirt'; legs.parent.add(sk); }
function loadHer(){ if (!window.FAJER_GLB_B64 || !T.GLTFLoader) return false;
  try { const bin = atob(window.FAJER_GLB_B64), u = new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i] = bin.charCodeAt(i);
    new T.GLTFLoader().parse(u.buffer, '', g => { g.scene.traverse(o=>{ if(o.isMesh){ const gl = /glass/i.test(o.name + (o.parent?o.parent.name:'')); o.castShadow = !gl; o.receiveShadow = !gl; o.frustumCulled = false; } }); dressHer(g.scene); her.add(g.scene); herReady = true; }, e => console.warn('Character could not load', e));
  } catch(e){ console.warn('Character could not load', e); }
  return true; }
steps(45);

/* ================= PROJECT ENVIRONMENTS ================= */
function baseScene(bg, fogN, fogF){ const s = new T.Scene(); s.background = C(bg); s.fog = new T.Fog(C(bg), fogN, fogF); return s; }
const glowDot = tex(64,64,(x)=>{ const g = x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.25,'rgba(255,255,255,.6)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,64,64); });
const label = (txt,col='#e6e9ef',size=1) => { const t = tex(512,128,(x,w,h)=>{ x.font='600 54px Inter, sans-serif'; x.fillStyle=col; x.textAlign='center'; x.textBaseline='middle'; x.fillText(txt,w/2,h/2); }); const s = new T.Sprite(new T.SpriteMaterial({map:t, transparent:true, depthWrite:false})); s.scale.set(2*size,.5*size,1); return s; };

// P1 — SkylineEye: a drone scanning a night city for a safe place to land
const s1 = baseScene(0x04070d, 12, 46);
s1.add(new T.HemisphereLight(C(0x3a4d72), C(0x050507), .7));
const m1 = new T.DirectionalLight(C(0x9db4e6), .8); m1.position.set(-10,20,8); s1.add(m1);
const ground1 = new T.Mesh(new T.PlaneGeometry(90,90), std(0x0a0d13,{roughness:.9})); ground1.rotation.x = -Math.PI/2; s1.add(ground1);
const winT = tex(64,128,(x,w,h)=>{ x.fillStyle='#0d121b'; x.fillRect(0,0,w,h); for(let y=6;y<h-4;y+=10) for(let xx=5;xx<w-4;xx+=9) if (rnd()<.33){ x.fillStyle = rnd()<.7?'rgba(255,200,130,.9)':'rgba(160,190,255,.8)'; x.fillRect(xx,y,5,6); } });
winT.wrapS = winT.wrapT = T.RepeatWrapping;
const bMat = new T.MeshStandardMaterial({color:C(0x1a2130), roughness:.8, emissive:C(0xffffff), emissiveMap:winT, emissiveIntensity:.9, map:winT});
const NB = 520, bldg = new T.InstancedMesh(new T.BoxGeometry(1,1,1), bMat, NB); const dm = new T.Object3D(); let nb = 0;
for(let gx=-14; gx<=14; gx++) for(let gz=-14; gz<=14; gz++){ if (nb>=NB) break; if (gx%4===0 || gz%4===0) continue; const px = gx*1.5, pz = gz*1.5; if (Math.hypot(px-4.5,pz-3) < 4.2) continue; if (rnd()<.15) continue; const hgt = .6 + Math.pow(rnd(),2.2)*(Math.hypot(px,pz)<9?9:5); dm.position.set(px,hgt/2,pz); dm.scale.set(1.1+rnd()*.25,hgt,1.1+rnd()*.25); dm.updateMatrix(); bldg.setMatrixAt(nb++, dm.matrix); }
bldg.count = nb; s1.add(bldg);
// roads with light streaks
const roadM = new T.MeshBasicMaterial({color:C(0xffb06a), transparent:true, opacity:.35});
for(let k=-3;k<=3;k++){ const r = new T.Mesh(new T.PlaneGeometry(.05,44), roadM); r.rotation.x = -Math.PI/2; r.position.set(k*6,.02,0); s1.add(r); const r2 = r.clone(); r2.rotation.z = Math.PI/2; r2.position.set(0,.02,k*6); s1.add(r2); }
// safe landing zone (open park) and risky rooftops (segmentation idea)
const safe = new T.Mesh(new T.CircleGeometry(3.6,48), new T.MeshBasicMaterial({color:C(0x4f86ff), transparent:true, opacity:.18})); safe.rotation.x = -Math.PI/2; safe.position.set(4.5,.03,3); s1.add(safe);
const ringM = new T.MeshBasicMaterial({color:C(0x9fc0ff), transparent:true, opacity:.9, side:T.DoubleSide});
const rings = [1,1.6,2.2].map(r=>{ const m = new T.Mesh(new T.RingGeometry(r,r+.05,64), ringM.clone()); m.rotation.x = -Math.PI/2; m.position.set(4.5,.05,3); s1.add(m); return m; });
const hpad = label('H','#cfe0ff',1.4); hpad.position.set(4.5,.2,3); s1.add(hpad);
// drone
const drone = new T.Group(); s1.add(drone);
const dM = std(0xd8dde6,{roughness:.35, metalness:.3}), dD = std(0x1a1d24,{roughness:.4});
box(.5,.12,.5,dM,[0,0,0],drone); box(.2,.08,.12,dD,[0,-.08,.2],drone);
const rotors = []; [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{ const arm = box(.62,.04,.06,dD,[a*.28,0,b*.28],drone); arm.rotation.y = Math.atan2(b,a)*-1; cyl(.04,.04,.08,dD,[a*.52,.05,b*.52],drone,10); const r = new T.Mesh(new T.CylinderGeometry(.3,.3,.008,24), new T.MeshBasicMaterial({color:C(0xcfd6e3), transparent:true, opacity:.25})); r.position.set(a*.52,.1,b*.52); drone.add(r); rotors.push(r); });
const navL = [[0xff4040,-.52,.52],[0x40ff7a,.52,.52]].map(([c,x,z])=>{ const m = new T.Mesh(new T.SphereGeometry(.03,8,6), new T.MeshBasicMaterial({color:C(c)})); m.position.set(x,-.02,z); drone.add(m); return m; });
const beam = new T.Mesh(new T.ConeGeometry(2.2,6,40,1,true), new T.MeshBasicMaterial({color:C(0x7fa3ff), transparent:true, opacity:.08, side:T.DoubleSide, depthWrite:false, blending:T.AdditiveBlending})); beam.position.y = -3; drone.add(beam);
const dLight = new T.SpotLight(C(0xbcd0ff), 6, 14, .45, .6, 2); dLight.position.set(0,0,0); dLight.target.position.set(0,-6,0); drone.add(dLight, dLight.target);
function upd1(p,t){ const k = Math.min(1,p*1.15); drone.position.set(4.5 + (1-k)*-3, 8.2 - k*4.2 + Math.sin(t*1.3)*.08, 3 + (1-k)*-2.5); drone.rotation.z = Math.sin(t*.9)*.03; drone.rotation.y = t*.15;
  rotors.forEach(r=>r.rotation.y += .9); navL[0].visible = navL[1].visible = (t*2%1)<.5;
  rings.forEach((r,i)=>{ const s = 1 + ((t*.35 + i/3)%1)*.6; r.scale.setScalar(s); r.material.opacity = .9*(1-((t*.35+i/3)%1)); }); }
const shots1 = {from:{p:[-13,19,14], t:[-1.5,1,1]}, to:{p:[-8.5,13,10], t:[-.5,2,2]}};

// P2 — DocOCR Vision: handwritten pages floating through a scanner of light
const s2 = baseScene(0x07080c, 6, 20);
s2.add(new T.HemisphereLight(C(0x2b3448), C(0x080706), .8));
const k2 = new T.SpotLight(C(0xffd2a1), 14, 16, .6, .7, 2); k2.position.set(-2,6,4); k2.target.position.set(1.4,1,0); s2.add(k2, k2.target);
const tbl = new T.Mesh(new T.CircleGeometry(6,48), std(0x101218,{roughness:.35, metalness:.2})); tbl.rotation.x = -Math.PI/2; s2.add(tbl);
const pageT = (src, crop) => { const t = new T.Texture(); t.encoding = T.sRGBEncoding; const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = 900; c.height = 640; const x = c.getContext('2d'); x.fillStyle='#f3efe6'; x.fillRect(0,0,c.width,c.height); x.strokeStyle='rgba(120,140,190,.25)'; for(let y=60;y<c.height;y+=46){ x.beginPath(); x.moveTo(40,y); x.lineTo(c.width-40,y); x.stroke(); }
  const [sx,sy,sw,sh] = crop(img); const r = Math.min((c.width-80)/sw, 260/sh); x.drawImage(img,sx,sy,sw,sh,(c.width-sw*r)/2,(c.height-sh*r)/2,sw*r,sh*r); t.image = c; t.needsUpdate = true; }; img.src = src; return t; };
const P2pages = [['img/doc-en-new.png',i=>[0,20,i.width,i.height-75]],['img/doc-ar-new.png',i=>[0,30,i.width,i.height-80]],['img/doc-xai.png',i=>[0,20,i.width,120]],['img/doc-en-new.png',i=>[0,20,i.width,i.height-75]],['img/doc-ar-new.png',i=>[0,30,i.width,i.height-80]]];
const pages = P2pages.map(([src,crop],i)=>{ const m = new T.Mesh(new T.PlaneGeometry(1.5,1.07), new T.MeshStandardMaterial({map:pageT(src,crop), roughness:.85, side:T.DoubleSide})); m.castShadow = true; m.userData = {a:i/P2pages.length*Math.PI*2, r:1.9+rnd()*.5, y:1+rnd()*1.4}; s2.add(m); return m; });
const scanPlane = new T.Mesh(new T.PlaneGeometry(4.5,.025), new T.MeshBasicMaterial({color:C(0x9fc0ff), transparent:true, opacity:.95, blending:T.AdditiveBlending, depthWrite:false})); s2.add(scanPlane);
const scanGlow = new T.Mesh(new T.PlaneGeometry(4.5,.6), new T.MeshBasicMaterial({map:tex(8,128,(x,w,h)=>{ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'rgba(120,160,255,0)'); g.addColorStop(.5,'rgba(120,160,255,.6)'); g.addColorStop(1,'rgba(120,160,255,0)'); x.fillStyle=g; x.fillRect(0,0,w,h); }), transparent:true, blending:T.AdditiveBlending, depthWrite:false})); s2.add(scanGlow);
// letters rising into data blocks
const glyphs = 'abcdefghklmnorstuwyابتثجحدرسصطعفقكلمنهوي'.split('');
const glyphTex = glyphs.map(g=>tex(64,64,(x,w,h)=>{ x.font='600 46px "Noto Naskh Arabic", Georgia, serif'; x.fillStyle='#dfe8ff'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(g,w/2,h/2+2); }));
const letters = []; for(let i=0;i<60;i++){ const s = new T.Sprite(new T.SpriteMaterial({map:glyphTex[i%glyphTex.length], transparent:true, opacity:.8, depthWrite:false})); s.scale.setScalar(.18); s.userData = {o:rnd(), x:(rnd()-.5)*1.6, z:(rnd()-.5)*1.2}; s2.add(s); letters.push(s); }
const dataM = std(0x1c2436,{roughness:.3, metalness:.4, emissive:C(0x2a4bb0), emissiveIntensity:.35});
const blocks = []; for(let i=0;i<6;i++){ const b = box(.5,.1,.36,dataM,[1.5,.06+i*.12,-.3],s2); blocks.push(b); }
const jl = label('JSON · CSV','#f2b56b',.8); jl.position.set(1.5,1,-.3); s2.add(jl);
function upd2(p,t){ pages.forEach((m,i)=>{ const u = m.userData, a = u.a + t*.12; m.position.set(Math.cos(a)*u.r + .4, u.y + Math.sin(t*.6+i)*.12, Math.sin(a)*u.r*.6 - .4); m.lookAt(cam.position); m.rotateZ(Math.sin(t*.4+i)*.08); });
  const sy = 1.9 + Math.sin(t*.9)*1.1; scanPlane.position.set(.4,sy,.6); scanGlow.position.set(.4,sy,.59); scanPlane.lookAt(cam.position); scanGlow.lookAt(cam.position);
  letters.forEach(l=>{ const u = l.userData, k = (u.o + t*.12)%1; l.position.set(-.6 + u.x*(1-k) + k*2.1, .3 + k*2.6, u.z*(1-k) - .3*k); l.material.opacity = Math.sin(k*Math.PI)*.85; });
  blocks.forEach((b,i)=>b.position.y = .06 + i*.12 + Math.sin(t*1.2+i*.5)*.01); }
const shots2 = {from:{p:[-3.8,2.6,6.8], t:[-1.5,1.6,0]}, to:{p:[-3,2.1,5.2], t:[-1.3,1.7,0]}};

// P3 — Unemployment Prediction: a lit path from graduation to a first job
const s3 = baseScene(0x060810, 8, 40);
s3.add(new T.HemisphereLight(C(0x2f3d5c), C(0x070708), .7));
const horizonT = tex(1024,512,(x,w,h)=>{ const g = x.createLinearGradient(0,0,0,h); g.addColorStop(0,'#04060c'); g.addColorStop(.6,'#0e1830'); g.addColorStop(.8,'#3a2a2a'); g.addColorStop(1,'#060810'); x.fillStyle=g; x.fillRect(0,0,w,h); for(let i=0;i<260;i++){ x.fillStyle=`rgba(230,235,255,${rnd()*.6})`; x.fillRect(rnd()*w,rnd()*h*.55,1.3,1.3); } const sg = x.createRadialGradient(w*.62,h*.78,0,w*.62,h*.78,260); sg.addColorStop(0,'rgba(255,190,120,.55)'); sg.addColorStop(1,'rgba(255,190,120,0)'); x.fillStyle=sg; x.fillRect(0,0,w,h); });
const sky3 = new T.Mesh(new T.PlaneGeometry(120,60), new T.MeshBasicMaterial({map:horizonT, fog:false})); sky3.position.set(10,10,-40); s3.add(sky3);
const g3 = new T.Mesh(new T.PlaneGeometry(120,120), std(0x07090e,{roughness:.6, metalness:.3})); g3.rotation.x = -Math.PI/2; s3.add(g3);
const path = new T.CatmullRomCurve3([new V3(-3,0,6),new V3(-1,0,2),new V3(1.5,0,-2),new V3(3,0,-7),new V3(6,0,-14),new V3(8,0,-22)]);
const stoneM = std(0x1f2633,{roughness:.4, metalness:.2, emissive:C(0xf2b56b), emissiveIntensity:.0});
const stones = []; for(let i=0;i<34;i++){ const pt = path.getPointAt(i/33); const s = new T.Mesh(new T.CylinderGeometry(.42,.46,.12,28), stoneM.clone()); s.position.copy(pt).setY(.06); s.receiveShadow = true; s3.add(s); stones.push(s); }
const milestones = [['Education',.18],['Internship',.38],['Language',.58],['First job',.86]].map(([n,k],i)=>{ const pt = path.getPointAt(k); const g = new T.Group(); g.position.copy(pt).add(new V3(i%2?1.3:-1.3,0,0)); s3.add(g);
  const post = new T.Mesh(new T.BoxGeometry(.06,1.8,.06), new T.MeshBasicMaterial({color:C(i===3?0xf2b56b:0x86a8ff)})); post.position.y = .9; g.add(post);
  const lb = label(n, i===3?'#f2b56b':'#dfe6ff', .75); lb.position.y = 2.2; g.add(lb); const pl = new T.PointLight(C(i===3?0xf2b56b:0x86a8ff), 1.4, 4, 2); pl.position.y = 1.2; g.add(pl); return g; });
// graduation cap floating at the end of the path
const cap = new T.Group(); cap.position.copy(path.getPointAt(1)).add(new V3(0,2.6,0)); s3.add(cap);
const capM = std(0x15171c,{roughness:.5});
box(2.2,.08,2.2,capM,[0,0,0],cap).rotation.y = Math.PI/4; cyl(.75,.8,.6,capM,[0,-.33,0],cap,32);
const tassel = new T.Mesh(new T.CylinderGeometry(.02,.02,.9,8), new T.MeshBasicMaterial({color:C(0xf2b56b)})); tassel.position.set(.9,-.4,0); cap.add(tassel);
const capL = new T.PointLight(C(0xffc98c), 3, 9, 2); capL.position.set(0,1.2,1.5); cap.add(capL);
function upd3(p,t){ const lit = p*1.2; stones.forEach((s,i)=>{ const on = i/33 < lit; s.material.emissiveIntensity += ((on?.7:.0) - s.material.emissiveIntensity)*.08; }); cap.rotation.y = t*.25; cap.position.y = path.getPointAt(1).y + 2.6 + Math.sin(t*.8)*.15; }
const shots3 = {from:{p:[-8,3.6,11], t:[-1.5,1,-4]}, to:{p:[-4.5,2.9,4.5], t:[-.5,1.5,-12]}};

// P4 — Facial expressions: a gallery of seven faces, one partly covered
const s4 = baseScene(0x07070a, 6, 22);
s4.add(new T.HemisphereLight(C(0x2b3142), C(0x060606), .6));
const g4 = new T.Mesh(new T.PlaneGeometry(40,40), std(0x0c0d11,{roughness:.25, metalness:.4})); g4.rotation.x = -Math.PI/2; s4.add(g4);
const E = ['Surprise','Fear','Disgust','Happy','Sad','Angry','Neutral'];
function faceT(e, cover){ return tex(512,640,(x,w,h)=>{ x.fillStyle='#e9e5dc'; x.fillRect(0,0,w,h); x.strokeStyle='#1f2635'; x.lineWidth=7; x.lineCap='round'; const cx = w/2, cy = 280;
  x.beginPath(); x.ellipse(cx,cy,150,190,0,0,7); x.stroke();
  const eye = (ex,s) => { x.beginPath(); if (e==='Happy') x.arc(ex,cy-40,22,Math.PI*1.1,Math.PI*1.9); else if (e==='Surprise'||e==='Fear') x.arc(ex,cy-40,20,0,7); else if (e==='Angry') { x.moveTo(ex-24,cy-40-s*10); x.lineTo(ex+24,cy-40+s*10); } else x.ellipse(ex,cy-40,20,12,0,0,7); x.stroke(); };
  eye(cx-55,1); eye(cx+55,-1);
  x.beginPath(); if (e==='Angry'){ x.moveTo(cx-85,cy-95); x.lineTo(cx-30,cy-75); x.moveTo(cx+85,cy-95); x.lineTo(cx+30,cy-75); } else if (e==='Sad'||e==='Fear'){ x.moveTo(cx-85,cy-80); x.lineTo(cx-30,cy-95); x.moveTo(cx+85,cy-80); x.lineTo(cx+30,cy-95); } else { x.moveTo(cx-85,cy-90); x.quadraticCurveTo(cx-55,cy-105,cx-25,cy-90); x.moveTo(cx+85,cy-90); x.quadraticCurveTo(cx+55,cy-105,cx+25,cy-90); } x.stroke();
  x.beginPath(); if (e==='Happy') x.arc(cx,cy+40,60,.15*Math.PI,.85*Math.PI); else if (e==='Sad') x.arc(cx,cy+110,55,1.2*Math.PI,1.8*Math.PI); else if (e==='Surprise') x.ellipse(cx,cy+75,26,36,0,0,7); else if (e==='Disgust'){ x.moveTo(cx-50,cy+85); x.quadraticCurveTo(cx,cy+55,cx+50,cy+95); } else if (e==='Fear'){ x.moveTo(cx-55,cy+85); for(let i=0;i<6;i++) x.lineTo(cx-55+(i+1)*18,cy+85+(i%2?-8:8)); } else if (e==='Angry'){ x.moveTo(cx-50,cy+90); x.lineTo(cx+50,cy+90); } else { x.moveTo(cx-45,cy+80); x.lineTo(cx+45,cy+80); } x.stroke();
  if (cover){ x.fillStyle='#08090c'; x.fillRect(cx-120,cy-90,240,95); }
  x.fillStyle='#1f2635'; x.font='600 44px Inter, sans-serif'; x.textAlign='center'; x.fillText(e.toUpperCase(),cx,h-50); }); }
const frames4 = E.map((e,i)=>{ const g = new T.Group(); const a = -.95 + i/6*1.9; g.position.set(Math.sin(a)*5, 1.7, -Math.cos(a)*5 + 1); g.lookAt(0,1.7,2.5); s4.add(g);
  box(1.3,1.6,.06,std(0x111317,{roughness:.4}),[0,0,0],g); const pic = new T.Mesh(new T.PlaneGeometry(1.16,1.45), new T.MeshStandardMaterial({map:faceT(e, i===4), roughness:.85})); pic.position.z = .035; g.add(pic);
  const sp = new T.SpotLight(C(0xffd9b0), 5, 5, .45, .6, 2); sp.position.set(0,1.6,1.2); sp.target = pic; g.add(sp); g.userData.b = g.position.y; return g; });
const occl = label('Covered, still read','#f2b56b',.9); occl.position.copy(frames4[4].position).add(new V3(0,1.25,0)); s4.add(occl);
function upd4(p,t){ frames4.forEach((g,i)=>{ g.position.y = g.userData.b + Math.sin(t*.7+i)*.05; }); }
const shots4 = {from:{p:[-4.8,2.1,7.4], t:[-1.6,1.6,-2.5]}, to:{p:[-3.6,1.95,5.6], t:[-1.3,1.7,-3.2]}};

// P5 — More work: four pedestals
const s5 = baseScene(0x07080b, 6, 22);
s5.add(new T.HemisphereLight(C(0x2b3346), C(0x060606), .7));
const g5 = new T.Mesh(new T.PlaneGeometry(40,40), std(0x0c0e12,{roughness:.3, metalness:.35})); g5.rotation.x = -Math.PI/2; s5.add(g5);
const pedM = std(0x171a21,{roughness:.45});
const items5 = [['Sentiment',0x86a8ff],['Movies',0xf2b56b],['Database',0x86a8ff],['Travel',0xf2b56b]].map(([n,c],i)=>{ const g = new T.Group(); g.position.set(-.6 + i*1.55, 0, -i*.9); s5.add(g);
  box(.8,1,.8,pedM,[0,.5,0],g); const sp = new T.SpotLight(C(0xffe0bd), 6, 5, .4, .6, 2); sp.position.set(0,3.2,.8); sp.target.position.set(0,1.2,0); g.add(sp, sp.target);
  const obj = new T.Group(); obj.position.y = 1.35; g.add(obj); const om = std(c,{roughness:.35, metalness:.3});
  if (i===0){ const b = new T.Mesh(new T.SphereGeometry(.28,24,16), om); b.scale.set(1.2,.85,.4); obj.add(b); const tl = new T.Mesh(new T.ConeGeometry(.08,.18,12), om); tl.position.set(-.18,-.24,0); tl.rotation.z = .6; obj.add(tl); const ar = label('ض','#0b0c10',.6); ar.position.z = .13; obj.add(ar); }
  if (i===1){ const r = new T.Mesh(new T.CylinderGeometry(.3,.3,.08,32), om); r.rotation.x = Math.PI/2; obj.add(r); for(let k=0;k<6;k++){ const hl = new T.Mesh(new T.CylinderGeometry(.06,.06,.1,12), std(0x111317)); const a = k/6*6.28; hl.position.set(Math.cos(a)*.17,Math.sin(a)*.17,0); hl.rotation.x = Math.PI/2; obj.add(hl); } }
  if (i===2){ for(let k=0;k<3;k++){ const d = new T.Mesh(new T.CylinderGeometry(.24,.24,.14,32), om); d.position.y = -.18 + k*.17; obj.add(d); } }
  if (i===3){ box(.5,.36,.2,om,[0,0,0],obj); const hdl = new T.Mesh(new T.TorusGeometry(.08,.02,8,16,Math.PI), std(0x111317)); hdl.position.y = .19; obj.add(hdl); }
  g.userData.o = obj; return g; });
function upd5(p,t){ items5.forEach((g,i)=>{ const o = g.userData.o; o.rotation.y = t*.5 + i; o.position.y = 1.35 + Math.sin(t*.9+i)*.05; }); }
const shots5 = {from:{p:[-6,3.4,6.4], t:[-2.3,.6,-1.5]}, to:{p:[-5,3.0,4.8], t:[-1.9,.6,-1.8]}};
// Museum — Saudi Heritage Explorer: a night hall with three landmarks on plinths
const s6 = baseScene(0x0a0807, 9, 30);
s6.add(new T.HemisphereLight(C(0x4a3d33), C(0x080605), .75));
const g6 = new T.Mesh(new T.PlaneGeometry(50,50), std(0x14100d,{roughness:.28, metalness:.35})); g6.rotation.x = -Math.PI/2; g6.receiveShadow = true; s6.add(g6);
const wall6 = new T.Mesh(new T.PlaneGeometry(50,14), std(0x1a1411,{roughness:.95})); wall6.position.set(0,7,-7); s6.add(wall6);
for (let i=0;i<9;i++){ const c6 = box(.35,7,.35,std(0x231a15,{roughness:.8}),[-10+i*2.9,3.5,-6.6],s6,false); const ln = new T.Mesh(new T.BoxGeometry(.05,6.4,.02), new T.MeshBasicMaterial({color:C(0x8a5c30)})); ln.position.set(c6.position.x+1.45,3.4,-6.95); s6.add(ln); }
const sand6 = std(0xc98f5c,{roughness:.9}), sandD = std(0x9c6a42,{roughness:.95}), dark6 = std(0x120c08,{roughness:1}), stone6 = std(0x8a7a68,{roughness:.95}), white6 = std(0xe9e2d4,{roughness:.8});
const exhibits6 = [['Hegra',-.7,-1.2],['Marid Castle',2.2,-2.5],['Rijal Almaa',4.9,-3.6]].map(([n,x,z],i)=>{ const g = new T.Group(); g.position.set(x,0,z); s6.add(g);
  cyl(1.2,1.28,.5,std(0x241b16,{roughness:.5}),[0,.25,0],g,48); const ring = new T.Mesh(new T.TorusGeometry(1.21,.018,8,64), new T.MeshBasicMaterial({color:C(0xf2b56b)})); ring.rotation.x = Math.PI/2; ring.position.y = .5; g.add(ring);
  const m = new T.Group(); m.position.y = .5; g.add(m);
  if (i===0){ // rock-cut tomb: facade, pilasters, cornices, crow steps, doorway
    const rockM = std(0x7a4f30,{roughness:1, flatShading:true}); [[-.62,.75,.62,1.5],[.6,.62,.6,1.25],[0,.95,.9,1.9],[-.3,1.0,.5,2.05],[.36,.9,.5,1.8]].forEach(([rx,ry,rw,rh],k)=>{ const gm = new T.BoxGeometry(rw,rh,.55,3,5,2), ps = gm.attributes.position; for(let q=0;q<ps.count;q++){ const f = (Math.sin(ps.getX(q)*17.3+ps.getY(q)*9.1+ps.getZ(q)*23.7+k)*.5); ps.setX(q,ps.getX(q)+f*.09); ps.setY(q,ps.getY(q)+(ps.getY(q)>-rh*.4?f*.09:0)); ps.setZ(q,ps.getZ(q)+f*.08); } gm.computeVertexNormals(); const rk = new T.Mesh(gm, rockM); rk.position.set(rx,ry,-.34); rk.castShadow = true; m.add(rk); });
    box(1.15,1.62,.42,sand6,[0,.81,.12],m); [-.5,-.2,.2,.5].forEach(px=>box(.09,1.0,.05,sandD,[px,.56,.35],m));
    box(1.25,.07,.52,sandD,[0,1.1,.13],m); box(1.25,.07,.52,sandD,[0,1.32,.13],m); box(.24,.52,.06,dark6,[0,.27,.345],m); box(.34,.05,.08,sandD,[0,.56,.35],m);
    [-1,1].forEach(s=>{ for(let k=0;k<4;k++) box(.13,.1+k*.09,.36,sand6,[s*(.08+k*.135),1.62+(.1+k*.09)/2,.12],m); }); }
  if (i===1){ // stone castle with conical towers
    box(1.3,.35,1.0,stone6,[0,.17,0],m); box(1.05,.55,.8,stone6,[0,.6,0],m);
    [[-.55,.42,1.15],[.55,.42,1.0],[-.45,-.4,1.35],[.5,-.38,1.2]].forEach(([tx,tz,h])=>{ cyl(.13,.25,h,stone6,[tx,h/2+.1,tz],m,20); for(let k=0;k<5;k++){ const a = k/5*6.28; box(.06,.09,.06,stone6,[tx+Math.cos(a)*.1,h+.14,tz+Math.sin(a)*.1],m); } });
    for(let k=0;k<6;k++) box(.1,.1,.08,stone6,[-.42+k*.17,.92,.36],m); box(.2,.32,.05,dark6,[0,.3,.5],m); }
  if (i===2){ // tall stone houses with white quartz bands and coloured shutters
    [[-.48,.1,.55,1.35],[.12,-.15,.6,1.85],[.62,.2,.42,1.05]].forEach(([hx,hz,hw,hh],q)=>{ box(hw,hh,hw,stone6,[hx,hh/2,hz],m); box(hw+.05,.05,hw+.05,white6,[hx,hh,hz],m);
      for(let y=.38;y<hh-.1;y+=.36){ box(hw+.015,.03,hw+.015,white6,[hx,y+.17,hz],m); [-1,1].forEach((s,j)=>{ box(.1,.14,.03,white6,[hx+s*hw*.24,y,hz+hw/2+.005],m); box(.065,.1,.035,std([0x2f7a5b,0xb8452e,0x2d5f9a][(q+j)%3]),[hx+s*hw*.24,y,hz+hw/2+.01],m); }); } }); }
  const sp = new T.SpotLight(C(0xffd2a0), 16, 9, .42, .6, 2); sp.position.set(-.8,5,2.6); sp.target = m; sp.castShadow = true; sp.shadow.mapSize.set(1024,1024); sp.shadow.bias = -.0006; g.add(sp);
  const lb = label(n,'#f2b56b',.85); lb.position.set(0,2.95,0); g.add(lb); g.userData.m = m; return g; });
const dust6 = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(Array.from({length:420},(_,i)=>i%3===0?rnd()*14-5:i%3===1?rnd()*4.5:rnd()*8-6)),3)), new T.PointsMaterial({color:C(0xf2c890), size:.022, transparent:true, opacity:.5, depthWrite:false})); s6.add(dust6);
function upd6(p,t){ exhibits6.forEach((g,i)=>{ g.userData.m.rotation.y = -.35 + Math.sin(t*.25+i)*.35; }); dust6.position.y = Math.sin(t*.2)*.2; }
const shots6 = {from:{p:[-5.2,2.9,7.6], t:[-1.1,1.4,-2]}, to:{p:[-3.4,2.3,5.6], t:[-.3,1.45,-2.6]}};
steps(70);

/* ================= DIRECTOR ================= */
const SHOTS = {
  hero:   {sc:room, from:{p:[.35,1.45,2.9], t:[-2.0,1.15,-2.6]}, to:{p:[-.05,1.36,1.5], t:[-2.1,1.1,-2.7]}},
  p1:{sc:s1, ...shots1, upd:upd1}, p2:{sc:s2, ...shots2, upd:upd2}, p3:{sc:s3, ...shots3, upd:upd3}, p4:{sc:s4, ...shots4, upd:upd4}, p5:{sc:s5, ...shots5, upd:upd5},
  museum:{sc:s6, n:{from:{p:[.4,2.6,8.6], t:[.35,-.35,-2]}, to:{p:[.1,2.3,6.6], t:[.2,-.55,-2]}}, ...shots6, upd:upd6},
  skills: {sc:null},
  about:  {sc:room, from:{p:[-1.2,1.55,1.5], t:[-3.1,1.45,-2.9]}, to:{p:[-1.6,1.5,.9], t:[-2.9,1.5,-2.95]}},
  journey:{sc:room, from:{p:[-.3,1.55,.9], t:[2.6,1.7,-4]}, to:{p:[.3,1.6,.3], t:[2.9,1.8,-5]}},
  contact:{sc:room, n:{from:{p:[1.15,1.62,1.5], t:[2.3,2.02,-2.4]}, to:{p:[1.35,1.58,1.0], t:[2.32,1.9,-2.45]}}, from:{p:[-.7,1.32,2.3], t:[.95,1.16,-2.4]}, to:{p:[-.2,1.28,1.6], t:[1.1,1.15,-2.45]}}
};
const sections = [...document.querySelectorAll('[data-shot]')];
let W = 1, Hh = 1, narrow = false;
function size(){ W = innerWidth; Hh = innerHeight; R.setSize(W,Hh,false); cam.aspect = W/Hh; narrow = W/Hh < .85; cam.fov = narrow ? 52 : 38; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size();
let mx = 0, my = 0, smx = 0, smy = 0;
addEventListener('pointermove', e=>{ mx = e.clientX/innerWidth-.5; my = e.clientY/innerHeight-.5; }, {passive:true});
const veil = document.getElementById('veil');
const ease = t => t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;
const tp = new V3(), tt = new V3(), cp = new V3(), ct = new V3(); let first = true, curSc = null;
function state(){ const mid = scrollY + Hh*.5; let idx = 0; sections.forEach((s,i)=>{ if (s.offsetTop <= mid) idx = i; });
  const s = sections[idx], key = s.dataset.shot, sh = SHOTS[key];
  const prog = Math.min(1, Math.max(0, (scrollY - s.offsetTop + Hh*.5) / Math.max(1, s.offsetHeight)));
  // veil near boundaries where the scene changes
  let v = sh.sc ? 0 : 1; const d = Hh*.32;
  sections.forEach((b,i)=>{ if (!i) return; const a = SHOTS[sections[i-1].dataset.shot].sc, c = SHOTS[b.dataset.shot].sc; if (a === c) return; const dist = Math.abs(mid - b.offsetTop); if (dist < d) v = Math.max(v, 1 - dist/d); });
  return {sh, key, prog, v}; }
const clock = new T.Clock(); let typeT = 0;
const tmp = new V3();
function frame(){
  requestAnimationFrame(frame);
  if (simple) return;
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  const st = state(); veil.style.opacity = st.v.toFixed(3); document.body.classList.toggle('sh-r', st.key === 'about'); document.body.classList.toggle('sh-d', /^p[1-5]$/.test(st.key));
  if (!st.sh.sc) { if (!first) return; }
  const sh0 = st.sh.sc ? st.sh : SHOTS.hero, sc = sh0.sc, sh = narrow && sh0.n ? sh0.n : sh0;
  const k = ease(st.prog);
  tp.fromArray(sh.from.p).lerp(tmp.fromArray(sh.to.p), k); tt.fromArray(sh.from.t).lerp(tmp.fromArray(sh.to.t), k);
  if (narrow && !sh0.n) tp.sub(tt).multiplyScalar(1.18).add(tt);
  smx += (mx-smx)*.04; smy += (my-smy)*.04;
  if (first || sc !== curSc) { cp.copy(tp); ct.copy(tt); curSc = sc; } else { cp.lerp(tp, still?1:.08); ct.lerp(tt, still?1:.08); }
  cam.position.copy(cp); cam.position.x += smx*.18; cam.position.y -= smy*.1; cam.lookAt(ct);
  if (!still && st.sh.upd) st.sh.upd(st.prog, t); else if (st.sh.upd && first) st.sh.upd(st.prog, 0);
  if (sc === room) {
    typeT += dt; if (typeT > .16) { typeT = 0; typed = typed >= code.length + 6 ? 0 : typed + 1; drawCode(); }
    if ((st.key === 'journey' || st.key === 'contact') && !herReady && !her.userData.asked) her.userData.asked = loadHer();
    her.visible = st.key === 'contact';
    if (herReady && !still) { her.rotation.y = Math.sin(t*.35)*.06 + (st.key==='contact'? (st.prog-.5)*.12 : 0); her.scale.y = cs*(1+Math.sin(t*1.4)*.003); }
    lampGlow.intensity = 1.2 + Math.sin(t*3.1)*.02;
  }
  R.render(sc, cam);
  if (first) { first = false; steps(100); setTimeout(done, 300); }
}
// warm up: compile every scene once so scrolling never stalls
[room,s1,s2,s3,s4,s5].forEach(s=>R.compile(s, cam));
frame();
// the character file loads deferred: try again once it arrives

/* ================= SKILLS KEYBOARD ================= */
(function(){
const kc = document.getElementById('kb'); let picked = -1;
const KEYS = [['Python','Programming · the language behind every project','p'],['JS','JavaScript · Three.js and WebXR experiments','p'],['ML','Machine Learning · unemployment prediction and movie recommendation','a'],['DL','Deep Learning · facial expression CNN and AraBERT','a'],
['CV','Computer Vision · DocOCR Vision, facial expressions and SkylineEye','a'],['NLP','NLP · Arabic sentiment analysis','a'],['Git','Git · version control for team projects','t'],['GitHub','GitHub · project repositories','t'],
['Jupyter','Jupyter Notebook · experiments and analysis','t'],['Colab','Google Colab · GPU training','t'],['Gradio','Gradio · web apps people can try','t']];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const K = new T.WebGLRenderer({canvas:kc, antialias:true, alpha:true}); K.setPixelRatio(Math.min(devicePixelRatio,2)); K.outputEncoding = T.sRGBEncoding; K.toneMapping = T.ACESFilmicToneMapping;
const S = new T.Scene(), kcam = new T.PerspectiveCamera(32,1,.1,100);
S.add(new T.HemisphereLight(C(0xe8ecf5), C(0x07070a), .7));
const d = new T.DirectionalLight(0xffffff,.9); d.position.set(3,10,6); S.add(d);
const p1 = new T.PointLight(C(0xf2b56b), 2, 30); p1.position.set(-6,3,-2); S.add(p1);
const p2 = new T.PointLight(C(0x86a8ff), 1.6, 30); p2.position.set(6,2,4); S.add(p2);
const board = new T.Group(); S.add(board);
const rr = (w,h,r) => { const s = new T.Shape(), x=-w/2, y=-h/2; s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r); s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h); s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r); s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y); return s; };
const base = new T.Mesh(new T.ExtrudeGeometry(rr(5.6,4.3,.5),{depth:.45,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:3}), std(0x16191f,{roughness:.45, metalness:.4}));
base.rotation.x = -Math.PI/2; base.position.y = -.55; board.add(base);
const pal = {p:[0xe6e9ef,'#14161b'], a:[0x3f63d8,'#ffffff'], t:[0xf2b56b,'#1c140a']};
const capG = new T.ExtrudeGeometry(rr(1.02,1.02,.2),{depth:.42,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:3});
function lab(c,l,col){ const x = c.getContext('2d'), Wc = c.width; x.clearRect(0,0,Wc,Wc); x.fillStyle = col; x.textAlign='center'; x.textBaseline='middle'; let f = 170; do { x.font = `700 ${f}px Inter, sans-serif`; f -= 6; } while (x.measureText(l).width > Wc*.78 && f > 40); x.fillText(l,Wc/2,Wc*.52); }
const caps = [], tops = [];
KEYS.forEach(([l,,cat],i) => { const col = i%4, row = Math.floor(i/4), [hex,txt] = pal[cat]; const g = new T.Group();
  const m = new T.Mesh(capG, std(hex,{roughness:.35, metalness:.05})); m.rotation.x = -Math.PI/2; g.add(m);
  const c = document.createElement('canvas'); c.width = c.height = 512; lab(c,l,txt); const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding;
  const top = new T.Mesh(new T.PlaneGeometry(.92,.92), new T.MeshBasicMaterial({map:tx, transparent:true})); top.rotation.x = -Math.PI/2; top.position.y = .51; g.add(top);
  g.position.set((col-1.5+(row===2?.5:0))*1.3, 0, (row-1)*1.3); g.userData = {i, y:0, t:0, d:.08*i}; m.userData.g = g; top.userData.g = g; caps.push(m, top); tops.push([c,l,txt,tx]); board.add(g); });
document.fonts && document.fonts.ready.then(() => tops.forEach(([c,l,t,tx]) => { lab(c,l,t); tx.needsUpdate = true; }));
const ray = new T.Raycaster(), mp = new T.Vector2(); let hov = null, tx = 0, ty = 0;
const setTip = i => { picked = i; };
const pick = e => { const r = kc.getBoundingClientRect(); mp.set(((e.clientX-r.left)/r.width)*2-1, -((e.clientY-r.top)/r.height)*2+1); ray.setFromCamera(mp,kcam); const h = ray.intersectObjects(caps)[0]; return h ? h.object.userData.g : null; };
kc.addEventListener('pointermove', e => { const r = kc.getBoundingClientRect(); tx = ((e.clientX-r.left)/r.width-.5)*.5; ty = ((e.clientY-r.top)/r.height-.5)*.3; const g = pick(e); if (g !== hov) picked = -1; hov = g; kc.style.cursor = g ? 'pointer' : 'default'; });
kc.addEventListener('pointerleave', () => { hov = null; picked = -1; tx = ty = 0; });
kc.addEventListener('pointerdown', e => { const g = pick(e); if (g) { g.userData.t = 1; hov = g; setTip(g.userData.i); } });
const sz = () => { const w = kc.clientWidth, h = kc.clientHeight; K.setSize(w,h,false); kcam.aspect = w/h; const n = w/h < 1; kcam.position.set(0, n?10:7.6, n?11:8.6); kcam.lookAt(0,0,.4); kcam.updateProjectionMatrix(); };
new ResizeObserver(sz).observe(kc); sz();
let vis = false, dropT = -1; new IntersectionObserver(([en]) => { vis = en.isIntersecting; if (vis && dropT < 0) dropT = 0; }).observe(kc);
const bub = document.createElement('div'); bub.className = 'kbub'; kc.parentElement.appendChild(bub); const wp = new V3();
const kclock = new T.Clock();
(function loop(){ requestAnimationFrame(loop); if (!vis) { kclock.getDelta(); return; } const dt = Math.min(kclock.getDelta(), .05), t = kclock.elapsedTime; if (dropT >= 0) dropT += dt;
  board.rotation.y += ((still?0:Math.sin(t*.3)*.12) + tx - board.rotation.y)*.06; board.rotation.x += (ty - board.rotation.x)*.06;
  board.children.forEach(g => { const u = g.userData; if (u.i === undefined) return; if (u.t > 0) u.t = Math.max(0, u.t-.06);
    const wave = still ? 0 : Math.max(0, Math.sin(t*1.6-(g.position.x+g.position.z)*.6))*.06; const target = (g===hov?.3:0) + wave - Math.sin(u.t*Math.PI)*.22; u.y += (target-u.y)*.2;
    const k = still ? 1 : Math.min(1, Math.max(0, (dropT-u.d)/.55)); const eb = k<1 ? 1-Math.pow(1-k,3) : 1; g.position.y = u.y + (1-eb)*6; g.visible = k > 0 || still; });
  if (hov) { hov.getWorldPosition(wp); wp.y += .9; wp.project(kcam); const dd = KEYS[hov.userData.i][1].split(' · '); bub.innerHTML = esc(dd[0]) + (picked === hov.userData.i ? `<small>${esc(dd[1])}</small>` : ''); bub.style.left = ((wp.x+1)/2*kc.clientWidth)+'px'; bub.style.top = ((1-wp.y)/2*kc.clientHeight)+'px'; bub.classList.add('on'); } else bub.classList.remove('on');
  K.render(S, kcam); })();
})();
})();
