import * as THREE from './three.module.min.js';
export function createRing(container){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;container.appendChild(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,30);camera.position.set(0,2.5,5);camera.lookAt(0,.3,0);
 scene.add(new THREE.HemisphereLight('#e4f4ff','#6f4d27',2));const light=new THREE.PointLight('#ffe7ad',35,10);light.position.set(1,3,3);scene.add(light);const blue=new THREE.PointLight('#c2e4ff',12,8);blue.position.set(-2,1,-1);scene.add(blue);
 const velvet=new THREE.MeshStandardMaterial({color:'#642239',roughness:.94}),edge=new THREE.MeshStandardMaterial({color:'#9d5363',roughness:.85}),lining=new THREE.MeshStandardMaterial({color:'#271724',roughness:1}),gold=new THREE.MeshStandardMaterial({color:'#e8bf62',metalness:.85,roughness:.19});
 const group=new THREE.Group();scene.add(group);
 function block(w,h,d,material,x,y,z,parent=group){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);parent.add(m);return m}
 block(1.75,.42,1.4,velvet,0,0,0);block(1.65,.055,1.31,gold,0,.21,0);block(1.55,.07,1.21,lining,0,.25,0);block(1.66,.035,1.32,edge,0,-.22,0);
 const hinge=new THREE.Group();hinge.position.set(0,.2,-.68);group.add(hinge);hinge.rotation.x=-1.27;
 block(1.75,.26,1.4,velvet,0,.05,.68,hinge);block(1.66,.02,1.31,gold,0,-.11,.68,hinge);block(1.57,.03,1.22,lining,0,-.135,.68,hinge);
 const ring=new THREE.Group();ring.position.set(0,.47,.14);ring.rotation.x=-.28;group.add(ring);
 const band=new THREE.Mesh(new THREE.TorusGeometry(.265,.033,16,80),gold);ring.add(band);
 const diamond=new THREE.Mesh(new THREE.OctahedronGeometry(.135,0),new THREE.MeshPhysicalMaterial({color:'#f3ffff',metalness:.18,roughness:.03,transmission:.35,thickness:.2,ior:2.42,emissive:'#a8d9ff',emissiveIntensity:.7,clearcoat:1}));diamond.position.y=.35;diamond.scale.y=.8;diamond.rotation.z=Math.PI/4;ring.add(diamond);
 for(let i=0;i<4;i++){const a=i*Math.PI/2;const p=new THREE.Mesh(new THREE.CylinderGeometry(.011,.014,.15,10),gold);p.position.set(Math.cos(a)*.075,.29,Math.sin(a)*.075);ring.add(p)}
 const sparkleTexture=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');const g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.12,'#fff9db');g.addColorStop(.4,'#ffe2a833');g.addColorStop(1,'#ffe2a800');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);ctx.strokeStyle='#fff8dc';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(64,15);ctx.lineTo(64,113);ctx.moveTo(15,64);ctx.lineTo(113,64);ctx.stroke();return new THREE.CanvasTexture(c)})();
 const sparkles=[];for(let i=0;i<4;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:sparkleTexture,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.position.set(i?Math.cos(i*2)*.45:0,i?.6+Math.sin(i)*.2:.85,.25);s.scale.setScalar(i?.24:.45);group.add(s);sparkles.push(s)}
 let visible=false,raf=0;
 function draw(now){if(!visible)return;const w=container.clientWidth||350,h=container.clientHeight||330;if(renderer.domElement.width!==Math.round(w*renderer.getPixelRatio())||renderer.domElement.height!==Math.round(h*renderer.getPixelRatio())){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}group.rotation.y=Math.sin(now*.0003)*.12;sparkles.forEach((s,i)=>{s.material.opacity=.5+Math.sin(now*.002+i)*.4});renderer.render(scene,camera);raf=requestAnimationFrame(draw)}
 return{show(){if(visible)return;visible=true;raf=requestAnimationFrame(draw)},hide(){visible=false;cancelAnimationFrame(raf)}};
}
