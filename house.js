import './music.js?v=5';
import * as THREE from './three.module.min.js';
import {setupDelivery} from './delivery.js?v=5';

const host=document.getElementById('world');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}
catch{document.body.classList.add('error');document.getElementById('loading').textContent='Trình duyệt này chưa mở được ngôi nhà 3D. Em thử bằng Chrome hoặc Safari nhé ♡';throw new Error('WebGL unavailable')}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
host.appendChild(renderer.domElement);
const scene=new THREE.Scene();
const camera=new THREE.OrthographicCamera(-5,5,5,-5,.1,80);
const house=new THREE.Group();scene.add(house);
const colors={snow:'#f5f3ee',wall:'#d3d8d5',edge:'#9bbac3',teal:'#477d79',pine:'#3d746e',red:'#9f3444',cream:'#dfc7a4',gold:'#c2a273',pink:'#bf7c9a'};
const materials={};
function mat(color,roughness=.8,metalness=0){const key=color+roughness+metalness;return materials[key]??=new THREE.MeshStandardMaterial({color,roughness,metalness})}
const white=mat(colors.snow),wall=mat(colors.wall),edge=mat(colors.edge),red=mat(colors.red),gold=mat(colors.gold,.4,.4),teal=mat(colors.teal);
const sphereGeo=new THREE.SphereGeometry(1,32,24);
const geometries=new Map();
function roundedGeometry(w,h,d,r){
 const key=[w,h,d,r].join();if(geometries.has(key))return geometries.get(key);
 const geo=new THREE.BoxGeometry(w,h,d,6,6,6),pos=geo.attributes.position,v=new THREE.Vector3(),core=new THREE.Vector3();
 for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);core.set(THREE.MathUtils.clamp(v.x,-w/2+r,w/2-r),THREE.MathUtils.clamp(v.y,-h/2+r,h/2-r),THREE.MathUtils.clamp(v.z,-d/2+r,d/2-r));v.sub(core).normalize().multiplyScalar(r).add(core);pos.setXYZ(i,v.x,v.y,v.z)}geo.computeVertexNormals();geometries.set(key,geo);return geo;
}
function mesh(geo,material,x=0,y=0,z=0,parent=house){const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function box(w,h,d,r,material,x,y,z,parent=house){return mesh(roundedGeometry(w,h,d,Math.min(r,w/2,h/2,d/2)),material,x,y,z,parent)}
function ball(rx,ry,rz,material,x,y,z,parent=house){const o=mesh(sphereGeo,material,x,y,z,parent);o.scale.set(rx,ry,rz);return o}
function cylinder(rt,rb,h,material,x,y,z,parent=house){return mesh(new THREE.CylinderGeometry(rt,rb,h,64),material,x,y,z,parent)}
function tube(points,r,material,parent=house){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return mesh(new THREE.TubeGeometry(curve,Math.max(12,points.length*8),r,8,false),material,0,0,0,parent)}
function starShape(r){const shape=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,rr=i%2?r*.43:r;const x=Math.cos(a)*rr,y=Math.sin(a)*rr;i?shape.lineTo(x,y):shape.moveTo(x,y)}shape.closePath();return shape}
function star(r,material,x,y,z,parent=house){return mesh(new THREE.ExtrudeGeometry(starShape(r),{depth:.035,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2,steps:1}),material,x,y,z,parent)}
function texture(draw,size=512){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const glowMap=texture((c,s)=>{const g=c.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);g.addColorStop(0,'rgba(255,244,209,1)');g.addColorStop(.15,'rgba(255,235,189,.65)');g.addColorStop(.5,'rgba(255,233,185,.12)');g.addColorStop(1,'rgba(255,233,185,0)');c.fillStyle=g;c.fillRect(0,0,s,s)},128);
function glow(x,y,z,size=.35,color='#fff0ce',parent=house){const o=new THREE.Sprite(new THREE.SpriteMaterial({map:glowMap,color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));o.position.set(x,y,z);o.scale.set(size,size,1);parent.add(o);return o}
scene.add(new THREE.HemisphereLight('#eef8ff','#879da0',2.1));
const key=new THREE.DirectionalLight('#fff2d8',3.4);key.position.set(-4,9,7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-5,right:5,top:8,bottom:-4,near:.5,far:25});key.shadow.normalBias=.025;key.shadow.bias=-.0003;key.shadow.radius=4;scene.add(key);
const rim=new THREE.DirectionalLight('#c4deff',1.8);rim.position.set(5,6,-5);scene.add(rim);
const warm=new THREE.PointLight('#ffc27b',7,6,2);warm.position.set(.85,1.1,-1.1);house.add(warm);

// A snowy porcelain plinth, with a fine brass seam.
cylinder(3.12,3.17,.28,edge,0,-.04,0);
cylinder(3.13,3.13,.025,gold,0,.105,0);
cylinder(3.08,3.08,.15,white,0,.19,0);
cylinder(2.96,3.05,.045,white,0,.285,0);
const floor=mat('#cfc5b3');box(4.35,.16,3.85,.08,floor,0,.34,0);
for(let i=0;i<14;i++){box(.282,.018,3.68,.008,mat(i%3?'#ddd2bf':'#d4c7b5'),-1.98+i*.305,.43,0);}
for(let i=0;i<11;i++){const a=i*2.399;ball(.18+(i%3)*.08,.035,.1+(i%2)*.05,white,Math.cos(a)*2.65,.31,Math.sin(a)*2.65);}
// Two walls are left open toward the viewer, like the reference dollhouse.
box(4.36,3.85,.13,.04,wall,0,2.34,-1.87);
box(.13,3.85,3.85,.04,wall,-2.15,2.34,0);
// Full-wall portraits face outward, leaving the Christmas room unchanged inside.
const photoLoader=new THREE.TextureLoader();
function outerPortrait(path,w,h,x,y,z,angle){
 const map=photoLoader.load(path,loaded=>{loaded.colorSpace=THREE.SRGBColorSpace;const ratio=loaded.image.width/loaded.image.height,target=w/h;if(ratio<target){loaded.repeat.y=ratio/target;loaded.offset.y=(1-loaded.repeat.y)*.88}else{loaded.repeat.x=target/ratio;loaded.offset.x=(1-loaded.repeat.x)/2}});
 map.colorSpace=THREE.SRGBColorSpace;const photo=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map}),x,y,z);photo.rotation.y=angle;photo.castShadow=false;return photo;
}
outerPortrait('wall-portrait-1.png',4.25,3.7,0,2.34,-1.943,Math.PI);
outerPortrait('wall-portrait-2.jpg',3.72,3.7,-2.223,2.34,0,-Math.PI/2);
const panel=mat('#c3cfce');
for(let i=0;i<7;i++){box(.018,3.58,.022,.005,panel,-1.85+i*.61,2.34,-1.787)}
box(4.2,.14,.08,.025,mat('#e2dfd2'),0,.52,-1.77);box(.08,.14,3.7,.025,mat('#e2dfd2'),-2.045,.52,0);
// Slender iced posts and a floating, snow-dusted roof.
for(const x of [-2.15,2.15]){cylinder(.035,.035,3.9,gold,x,2.38,1.87);ball(.065,.085,.065,white,x,4.37,1.87);}
box(4.62,.19,4.1,.09,edge,0,4.35,0);
box(4.69,.09,4.17,.045,white,0,4.48,0);
box(4.63,.035,4.1,.017,gold,0,4.245,0);
for(let i=0;i<33;i++){const x=Math.sin(i*23.41)*2.12,z=Math.cos(i*15.75)*1.83;ball(.1+(i%5)*.037,.028,.07+(i%4)*.027,white,x,4.55,z);}
// Frost edging, icicles and a few snowballs around the porch.
for(let i=0;i<13;i++){const x=-2.1+i*.35;ball(.18,.045,.11,white,x,4.51,2.02);if(i%2===0){const icicle=mesh(new THREE.ConeGeometry(.025,.18+(i%3)*.065,8),mat('#e7f1ef'),x,4.13,2.03);icicle.rotation.z=Math.PI;}}

// Moon window, a gently glowing blue recess in the left wall.
const windowGroup=new THREE.Group();windowGroup.position.set(-2.065,2.9,-.55);windowGroup.rotation.y=Math.PI/2;house.add(windowGroup);
mesh(new THREE.CircleGeometry(.67,64),mat('#839faa'),0,0,0,windowGroup);
mesh(new THREE.TorusGeometry(.68,.035,12,72),gold,0,0,.025,windowGroup);
const crescent=new THREE.Shape();crescent.absarc(0,0,.49,.32*Math.PI,1.68*Math.PI,false);crescent.absarc(.19,0,.4,1.63*Math.PI,.37*Math.PI,true);
mesh(new THREE.ShapeGeometry(crescent),new THREE.MeshStandardMaterial({color:'#ffefc6',emissive:'#ffdb94',emissiveIntensity:.65,side:THREE.DoubleSide}),0,0,.035,windowGroup);
for(let i=0;i<8;i++){star(.035,white,Math.sin(i*3)*.52,Math.cos(i*2)*.52,.04,windowGroup)}
const snowflakeMat=new THREE.MeshStandardMaterial({color:'#d7eef4',emissive:'#c9e7ed',emissiveIntensity:.15});
function flake(x,y,z,size,parent=house){for(let i=0;i<3;i++){const p=box(size*.09,size,.018,.006,snowflakeMat,x,y,z,parent);p.rotation.z=i*Math.PI/3;}}
for(const p of [[-1.9,3.7,-1.77,.19],[-1.12,3.86,-1.77,.13],[1.56,3.7,-1.77,.16],[-.45,2.7,-1.77,.17]])flake(...p);
// Greeting on the wall, printed into the model rather than an interface label.
const greeting=texture((c,s)=>{c.clearRect(0,0,s,s);c.textAlign='center';c.fillStyle='#f8f0d9';c.font='italic 600 76px Georgia';c.fillText('merry',s/2,220);c.fillText('christmas',s/2,308);},512);
mesh(new THREE.PlaneGeometry(1.38,1.38),new THREE.MeshStandardMaterial({map:greeting,transparent:true,depthWrite:false,emissive:'#fff1c6',emissiveIntensity:.2}),1.02,2.94,-1.786);
// Fireplace: a dark rounded arch, gold logs, and a flickering amber flame.
const fireplace=new THREE.Group();fireplace.position.set(.5,.46,-1.37);house.add(fireplace);
box(1.48,1.22,.55,.09,mat('#c2c8c6'),0,.61,0,fireplace);
box(.92,.78,.025,.16,mat('#47535b'),0,.5,.288,fireplace);
box(1.68,.12,.73,.04,mat('#f0ece1'),0,1.27,0,fireplace);
box(1.52,.1,.7,.04,mat('#d3c9b8'),0,.05,.08,fireplace);
for(const x of [-.2,.1]){const log=cylinder(.065,.065,.52,mat('#89725a'),x,.15,.3,fireplace);log.rotation.z=Math.PI/2;}
const flames=[];for(let i=0;i<5;i++){const f=ball(.055,.18+i%2*.08,.035,new THREE.MeshStandardMaterial({color:'#f7bc70',emissive:'#ff922c',emissiveIntensity:1.2}),-.3+i*.15,.3,.325,fireplace);f.rotation.z=(i-2)*.18;flames.push(f);}
for(let i=0;i<6;i++){box(.3,.14,.01,.02,mat(i%2?'#b9c1bf':'#cbd1ca'),-.5+(i%3)*.47,.55+Math.floor(i/3)*.35,.283,fireplace);}
function stocking(x,z){const g=new THREE.Group();g.position.set(x,1.69,z);g.rotation.z=-.22;house.add(g);box(.19,.39,.12,.075,red,0,0,0,g);ball(.14,.095,.09,red,.07,-.17,0,g);box(.235,.11,.15,.035,white,0,.18,0,g);tube([[0,.24,0],[.02,.34,0],[.05,.36,0]],.012,gold,g);}
for(let i=0;i<4;i++)stocking(-.05+i*.38,-1.05);
// Tiny candlelight on the mantel.
for(let i=0;i<3;i++){const x=.04+i*.41;cylinder(.055,.055,.17+(i%2)*.08,white,x,1.89,-1.47);ball(.018,.045,.018,new THREE.MeshBasicMaterial({color:'#ffefbf'}),x,2.02+(i%2)*.06,-1.47);glow(x,2.02+(i%2)*.06,-1.47,.23);}
// Upholstered teal armchair, rounded cushions and a little knitted throw.
const chair=new THREE.Group();chair.position.set(-1.23,.44,-.12);chair.rotation.y=.16;house.add(chair);
for(const x of [-.38,.38])for(const z of [-.38,.38])cylinder(.035,.028,.24,gold,x,.11,z,chair);
box(.99,.28,.98,.13,teal,0,.35,0,chair);box(.91,1.22,.24,.12,teal,0,.96,-.37,chair).rotation.x=-.1;
box(.7,.16,.77,.075,mat('#5c8d84'),0,.57,.08,chair);
for(const x of [-.45,.45])box(.18,.6,1.02,.085,teal,x,.65,.02,chair);
box(.19,.1,1.04,.045,mat('#6a9990'),-.45,.96,.02,chair);box(.19,.1,1.04,.045,mat('#6a9990'),.45,.96,.02,chair);
for(let i=0;i<7;i++){box(.026,.4,.025,.01,mat('#d8bca5'),-.32+i*.057,1.31,-.21,chair);box(.026,.035,.27,.012,mat('#d8bca5'),-.32+i*.057,1.53,-.33,chair);}
const pillow=box(.43,.38,.15,.09,mat('#eee5d4'),0,.94,-.17,chair);pillow.rotation.z=-.13;
star(.075,mat('#a1b9af'),0,.95,-.08,chair);
// Presents with satin bands and looped bows.
function present(x,z,w,h,color,ribbonColor){const g=new THREE.Group();g.position.set(x,.46,z);g.rotation.y=(x+z)*.15;house.add(g);const body=mat(color),r=mat(ribbonColor,.42);box(w,h,w*.86,.025,body,0,h/2,0,g);box(w+.035,.08,w*.86+.035,.025,body,0,h+.02,0,g);box(w*.16,h+.05,w*.875,.005,r,0,h/2,0,g);box(w+.02,.016,w*.14,.006,r,0,h+.066,0,g);for(const sign of [-1,1]){const b=mesh(new THREE.TorusGeometry(w*.14,w*.035,8,24),r,sign*w*.12,h+.13,0,g);b.scale.y=.55;b.rotation.x=Math.PI/2-.3;b.rotation.z=sign*.35;}return g;}
const surpriseGifts=[present(1.51,-.32,.64,.64,'#a9bec1','#e9e3d3'),present(1.45,.43,.58,.85,'#c2c9c2','#8aaeb8'),present(-1.45,-1.22,.42,.6,'#d5dbd3','#7d9d95'),present(1.04,-.65,.41,.45,'#c1949c','#f0e5d3')];
// Teddy: a plump fabric body, stitched muzzle, tiny eyes and embroidered paws.
const bear=new THREE.Group();bear.position.set(.18,.46,.98);bear.rotation.y=.05;house.add(bear);
const fur=mat('#c3aa8a',1),muzzle=mat('#e4cfaf',1),dark=mat('#4d4942',.5),paw=mat('#b89a80',1);
ball(.43,.57,.34,fur,0,.61,0,bear);ball(.31,.38,.025,muzzle,0,.58,.32,bear);
const head=ball(.43,.4,.36,fur,0,1.31,.03,bear);head.rotation.z=-.07;
for(const sign of [-1,1]){ball(.145,.16,.1,fur,sign*.33,1.61,.01,bear);ball(.085,.095,.015,paw,sign*.33,1.62,.107,bear);ball(.2,.23,.27,fur,sign*.31,.17,.24,bear);ball(.125,.14,.03,muzzle,sign*.31,.16,.486,bear);const arm=ball(.14,.34,.14,fur,sign*.39,.68,.04,bear);arm.rotation.z=sign*.35;ball(.03,.038,.022,dark,sign*.15,1.37,.364,bear);ball(.008,.009,.006,white,sign*.15-.007,1.385,.386,bear);ball(.075,.04,.012,mat('#c39188'),sign*.235,1.24,.348,bear);}
ball(.22,.155,.09,muzzle,0,1.19,.34,bear);ball(.058,.042,.026,dark,0,1.25,.431,bear);
tube([[0,1.22,.433],[0,1.15,.437],[-.055,1.135,.426]],.008,dark,bear);tube([[0,1.15,.437],[.045,1.13,.426]],.008,dark,bear);
for(let i=0;i<5;i++)ball(.008,.008,.004,paw,0,.38+i*.065,.351,bear);
const scarf=mesh(new THREE.TorusGeometry(.285,.075,12,48),mat('#ece2d0'),0,1.02,.025,bear);scarf.rotation.x=Math.PI/2;
box(.16,.42,.055,.04,mat('#ece2d0'),.2,.8,.31,bear).rotation.z=.14;
for(let i=0;i<5;i++)box(.01,.29,.008,.003,mat('#c9bdaa'),.142+i*.026,.8,.342,bear).rotation.z=.14;
const hat=new THREE.Group();hat.position.set(0,1.63,.02);hat.rotation.z=-.17;bear.add(hat);
const hatCone=mesh(new THREE.ConeGeometry(.29,.51,40),red,0,.22,0,hat);hatCone.rotation.z=-.22;
const brim=mesh(new THREE.TorusGeometry(.27,.065,12,48),white,0,0,0,hat);brim.rotation.x=Math.PI/2;brim.scale.y=.85;
ball(.095,.1,.095,white,.065,.48,0,hat);
// A small friend peeking from behind the presents.
const mini=new THREE.Group();mini.position.set(1.45,1.4,.39);mini.scale.setScalar(.35);house.add(mini);
ball(.3,.35,.23,muzzle,0,0,0,mini);ball(.3,.28,.23,muzzle,0,.44,0,mini);for(const s of [-1,1]){ball(.1,.11,.06,muzzle,s*.23,.65,0,mini);ball(.025,.032,.018,dark,s*.1,.46,.224,mini);}ball(.06,.04,.03,paw,0,.36,.24,mini);
// Candy canes leaning at the edge of the little room.
for(let i=0;i<2;i++){const cane=new THREE.Group();cane.position.set(2.02,.49,.63+i*.24);cane.rotation.z=.16+i*.08;house.add(cane);const points=[[0,0,0],[0,.72,0],[0,1.2,0],[.05,1.36,0],[.2,1.4,0],[.31,1.3,0],[.31,1.12,0]];tube(points,.045,white,cane);for(let j=0;j<8;j++){const band=cylinder(.047,.047,.045,red,0,.12+j*.137,0,cane);band.rotation.z=-.25;}}
// String lights, suspended stars and pearl bulbs.
const lightColors=['#e6b1bd','#f7dfaa','#a7d2d1','#ceb1db','#f2e7cd'];
const bulbs=[];
function garland(points){tube(points,.012,gold);for(let i=0;i<13;i++){const t=i/12,x=-2.15+4.3*t,y=4.13-Math.sin(t*Math.PI)*.28,z=1.94;const color=lightColors[i%5];ball(.052,.058,.052,new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.5}),x,y,z);bulbs.push(glow(x,y,z,.26,color));if(i%2===1){const len=.24+(i%3)*.1;tube([[x,y-.02,z],[x,y-len,z]],.005,mat('#d6d0bb'));const s=star(.085,new THREE.MeshStandardMaterial({color:'#fff4d7',emissive:'#ffebbb',emissiveIntensity:.9}),x,y-len-.09,z);bulbs.push(glow(x,y-len-.09,z,.35));}}}
garland([[-2.15,4.14,1.94],[-1.1,3.94,1.94],[0,3.86,1.94],[1.1,3.94,1.94],[2.15,4.14,1.94]]);
tube([[-2.18,4.16,1.8],[-2.18,3.98,.6],[-2.18,4.02,-.6],[-2.18,4.15,-1.8]],.012,gold);
for(let i=0;i<8;i++){const z=1.6-i*.45;ball(.047,.052,.047,mat(lightColors[i%5]),-2.18,4.05,z);tube([[-2.17,4.02,z],[-2.17,3.7-(i%2)*.25,z]],.005,gold);const s=star(.075,white,-2.16,3.6-(i%2)*.25,z);s.rotation.y=Math.PI/2;}
// Roof snowman with a windblown burgundy scarf, beside a porcelain pine.
const snowman=new THREE.Group();snowman.position.set(-.55,4.6,-.24);snowman.rotation.y=.15;house.add(snowman);
ball(.53,.61,.49,white,0,.54,0,snowman);ball(.43,.4,.41,white,0,1.28,.025,snowman);
for(const s of [-1,1])ball(.025,.027,.018,dark,s*.14,1.32,.41,snowman);
const nose=mesh(new THREE.ConeGeometry(.045,.19,20),mat('#bd8f61'),0,1.24,.5,snowman);nose.rotation.x=Math.PI/2;
for(let i=0;i<3;i++)ball(.025,.026,.018,mat('#77898a'),0,.4+i*.19,.482,snowman);
const snowScarf=mesh(new THREE.TorusGeometry(.345,.09,12,48),red,0,.97,.02,snowman);snowScarf.rotation.x=Math.PI/2;
const scarfTail=tube([[-.23,.93,.3],[-.7,.8,.38],[-1.1,.87,.39],[-1.58,1.03,.43],[-1.8,.84,.47],[-1.6,.58,.51]],.095,red,snowman);
const scarfRest=scarfTail.geometry.attributes.position.array.slice();scarfTail.frustumCulled=false;
box(.27,.55,.07,.04,red,-.25,.74,.46,snowman).rotation.z=-.27;
const tree=new THREE.Group();tree.position.set(1.13,4.56,-.3);house.add(tree);cylinder(.07,.09,.3,gold,0,.14,0,tree);
for(let i=0;i<4;i++){const o=mesh(new THREE.ConeGeometry(.49-i*.09,.57,5),mat(i%2?'#527c81':'#608b8c'),0,.43+i*.31,0,tree);o.rotation.y=Math.PI/5;ball(.2-i*.025,.025,.2-i*.025,white,0,.62+i*.31,0,tree);}
star(.105,new THREE.MeshStandardMaterial({color:'#f4dfac',emissive:'#c5a364',emissiveIntensity:.25}),0,1.69,0,tree);
// Soft contact under the floating miniature.
const shadowTex=texture((c,s)=>{const g=c.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);g.addColorStop(0,'rgba(38,70,84,.35)');g.addColorStop(.45,'rgba(38,70,84,.15)');g.addColorStop(1,'rgba(38,70,84,0)');c.fillStyle=g;c.fillRect(0,0,s,s)},256);
const ground=mesh(new THREE.PlaneGeometry(10,10),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}),0,-.25,0,scene);ground.rotation.x=-Math.PI/2;
// Floating snow is sparse enough to leave the miniature readable.
const snowMap=texture((c,s)=>{const g=c.createRadialGradient(s/2,s/2,0,s/2,s/2,s*.48);g.addColorStop(0,'#fff');g.addColorStop(.35,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,s,s)},64);
const snowCount=innerWidth<600?115:190,snowPos=new Float32Array(snowCount*3),snowSeeds=[];
for(let i=0;i<snowCount;i++){const seed={x:(Math.random()-.5)*11,y:Math.random()*10,z:(Math.random()-.5)*8,speed:.07+Math.random()*.16};snowSeeds.push(seed);snowPos.set([seed.x,seed.y,seed.z],i*3);}
const snowGeo=new THREE.BufferGeometry();snowGeo.setAttribute('position',new THREE.BufferAttribute(snowPos,3));const snow=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:'#f9ffff',size:2.4,map:snowMap,transparent:true,opacity:.65,depthWrite:false,sizeAttenuation:false}));scene.add(snow);
const delivery=setupDelivery({onStart(){house.visible=false;ground.visible=false;velocity=0},onReturn(){house.visible=true;ground.visible=true}});
const raycaster=new THREE.Raycaster(),tapPoint=new THREE.Vector2();let downX=0,downY=0;
host.addEventListener('click',event=>{if(delivery.active||Math.hypot(event.clientX-downX,event.clientY-downY)>9)return;const r=host.getBoundingClientRect();tapPoint.set((event.clientX-r.left)/r.width*2-1,-(event.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(tapPoint,camera);let hit=raycaster.intersectObjects(house.children,true)[0]?.object;while(hit&&hit!==house){if(surpriseGifts.includes(hit)){delivery.start();break}hit=hit.parent}});
// Direct manipulation, with inertia and accessible arrow-key rotation.
let azimuth=.33,elevation=.23,velocity=0,lastX=0,lastY=0,dragging=false,lastTime=0;
function updateCamera(){const r=16;camera.position.set(Math.sin(azimuth)*Math.cos(elevation)*r,2.42+Math.sin(elevation)*r,Math.cos(azimuth)*Math.cos(elevation)*r);camera.lookAt(0,2.42,0);}
function resize(){const aspect=innerWidth/innerHeight;const height=aspect<.75?12:aspect<1.1?10.5:9.5;camera.left=-height*aspect/2;camera.right=height*aspect/2;camera.top=height/2;camera.bottom=-height/2;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}
host.addEventListener('pointerdown',event=>{if(delivery.active)return;dragging=true;velocity=0;lastX=downX=event.clientX;lastY=downY=event.clientY;host.setPointerCapture(event.pointerId)});
host.addEventListener('pointermove',event=>{if(!dragging)return;const dx=event.clientX-lastX,dy=event.clientY-lastY;velocity=-dx*.006;azimuth+=velocity;elevation=THREE.MathUtils.clamp(elevation+dy*.003,-.06,.8);lastX=event.clientX;lastY=event.clientY;});
function release(){dragging=false}host.addEventListener('pointerup',release);host.addEventListener('pointercancel',()=>{release();velocity=0});host.addEventListener('lostpointercapture',release);
host.addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)){event.preventDefault();if(event.key==='ArrowLeft')azimuth-=.12;if(event.key==='ArrowRight')azimuth+=.12;if(event.key==='ArrowUp')elevation=Math.min(.8,elevation+.06);if(event.key==='ArrowDown')elevation=Math.max(-.06,elevation-.06)}});
addEventListener('resize',resize);resize();updateCamera();
function animate(now){requestAnimationFrame(animate);if(document.hidden)return;const t=now/1000,dt=Math.min((now-lastTime)/1000,.05);lastTime=now;if(!dragging&&!reduced){azimuth+=velocity*dt*60;velocity*=Math.pow(.91,dt*60);}updateCamera();
if(!reduced){const pos=scarfTail.geometry.attributes.position,gust=.7+Math.min(Math.abs(velocity)*3,1)+(dragging?.35:0);for(let i=0;i<pos.count;i++){const x=scarfRest[i*3],u=Math.max(0,Math.min(1,(-x-.23)/1.45));pos.setXYZ(i,x+Math.sin(t*2-u*4)*.035*u,scarfRest[i*3+1]+Math.sin(t*3.2-u*5)*.12*u*gust,scarfRest[i*3+2]+Math.cos(t*2.8-u*6)*.14*u*gust)}pos.needsUpdate=true;scarfTail.geometry.computeVertexNormals();}

 if(!reduced){bear.scale.y=1+Math.sin(t*1.6)*.006;bulbs.forEach((b,i)=>{b.material.opacity=.62+Math.sin(t*1.3+i*.8)*.2});flames.forEach((f,i)=>{f.scale.y=(.18+i%2*.08)*(1+Math.sin(t*5+i*2)*.12)});for(let i=0;i<snowCount;i++){const s=snowSeeds[i];snowPos[i*3]=s.x+Math.sin(t*.18+i)*.11;snowPos[i*3+1]=(s.y-t*s.speed%10+10)%10;}snowGeo.attributes.position.needsUpdate=true;}
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);document.body.classList.add('ready');
// Assert model structure once so missing construction parts fail visibly during development.
console.assert(bear.children.length>20&&house.children.length>100,'Christmas miniature must include its furnishings');
