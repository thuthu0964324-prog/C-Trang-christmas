import {setupFinale} from './heart-finale.js?v=5';
import {createRing} from './proposal-ring.js?v=4';
import {setupGreetings} from './greetings.js?v=5';
export function setupDelivery({onStart,onReturn}){
 const $=id=>document.getElementById(id),root=$('delivery'),runner=$('runner'),standing=$('runner-standing'),kneeling=$('runner-kneeling'),offering=$('runner-offering');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,finale=setupFinale(),greetings=setupGreetings({onAllRead(){phase='finale';ring?.hide();$('ring-view').hidden=true;$('receive-gift').hidden=true;runner.hidden=true;finale.arm()}});
 const gifts=[['Hoa','Một bó hoa, dành riêng cho em.','Mong em luôn được nâng niu như những cánh hoa.','Nhận bó hoa ♡'],['Gấu','Một chú gấu để ôm em.','Những lúc anh chưa ở cạnh, để gấu giữ ấm cho em nhé.','Nhận gấu bông ♡'],['Bánh kem','Một chút ngọt ngào cho em.','Chúc những ngày của em đều có điều đáng để mỉm cười.','Nhận bánh kem ♡'],['Áo','Một chiếc áo, một chiếc ôm.','Mùa đông có lạnh thì nhớ mặc ấm, em nhé.','Nhận chiếc áo ♡'],['Quà','Có một món quà nhỏ nữa.','Gói bằng tất cả những điều dịu dàng.','Nhận hộp quà ♡'],['Chocolate','Thêm một chút ngọt ngào.','Dành cho người khiến mùa đông trở nên ấm áp.','Nhận chocolate ♡'],['Nhẫn','Đi cùng anh qua mọi mùa đông nhé?','Không chỉ một món quà. Là một lời thương, thật lâu.','Nhận chiếc nhẫn ♡']];
 let active=false,index=0,phase='idle',timers=[],ring=null,token=0;
 const members=[];
 for(let i=0;i<7;i++){const el=document.createElement('div');el.className='cast-member person-sprite';pose(el,i);$('lineup').appendChild(el);members.push(el)}
 function pose(el,i){el.style.backgroundPosition=`${(i%4)*100/3}% ${i<4?0:100}%`}
 function later(fn,ms){timers.push(setTimeout(fn,ms))}function clear(){timers.forEach(clearTimeout);timers=[]}
 function enter(){
  clear();phase='running';const item=gifts[index];$('receive-gift').hidden=true;$('delivery-title').textContent=item[1];$('delivery-description').textContent=item[2];$('delivery-count').textContent=`0${index+1} / 07`;
  members.forEach((m,i)=>{m.classList.toggle('current',i===index);m.classList.toggle('received',i<index)});
  offering.hidden=true;runner.hidden=false;standing.style.opacity='';standing.hidden=false;kneeling.hidden=true;runner.className='runner';pose(standing,index);pose(offering,index);pose(kneeling,7);
  runner.style.setProperty('--from-x',`${(index<3?-1:1)*(160+index*20)}px`);
  document.body.classList.toggle('proposing',index===6);
  void runner.offsetWidth;runner.classList.add('arriving');
  later(()=>{
   runner.className='runner arrived';
   if(index===6){phase='kneeling';kneeling.hidden=false;runner.classList.add('kneeling');later(()=>{ring??=createRing($('ring-view'),{onBack:()=>{if(active)greetings.open()}});$('ring-view').hidden=false;ring.show();requestAnimationFrame(()=>$('ring-view').classList.add('revealed'));phase='receiving';$('receive-gift').textContent=item[3];$('receive-gift').hidden=false;},reduced?200:1300)}
   else{offering.hidden=false;runner.classList.add('offering');phase='receiving';$('receive-gift').textContent=item[3];$('receive-gift').hidden=false;}
  },reduced?200:3100);
 }
 async function start(){
  if(active)return;greetings.reset();finale.reset();active=true;const attempt=++token;phase='loading';onStart();document.body.classList.add('giving');root.hidden=false;$('receive-gift').hidden=true;$('return-house').focus({preventScroll:true});
  const atlas=new Image();atlas.src='characters.png';
  const offerAtlas=new Image();offerAtlas.src='characters-offering.png';
  try{await Promise.all([atlas.decode(),offerAtlas.decode()])}catch{if(attempt===token){$('delivery-title').textContent='Ảnh đang tải chậm một chút…';$('delivery-description').textContent='Em quay lại ngôi nhà rồi mở quà lại nhé.'}return}
  if(attempt!==token||!active)return;index=0;$('received-gifts').replaceChildren();enter();
 }
 function receive(){
  if(phase!=='receiving')return;phase='leaving';$('receive-gift').hidden=true;
  const chip=document.createElement('span');chip.textContent=gifts[index][0]+' ♡';$('received-gifts').appendChild(chip);
  if(index===6){phase='complete';document.body.classList.add('delivery-complete');$('delivery-title').textContent='Anh chọn em. Trong mọi mùa đông.';$('delivery-description').textContent='Một chiếc nhẫn nhỏ, gửi một lời thương thật lớn.';$('delivery-count').textContent='♡';return}
  runner.className='runner arrived departing';later(()=>{index++;enter()},reduced?0:750);
 }
 function close(){token++;clear();active=false;phase='idle';greetings.reset();finale.reset();runner.hidden=false;ring?.hide();$('ring-view').hidden=true;$('ring-view').classList.remove('revealed');document.body.classList.remove('giving','proposing','delivery-complete');root.hidden=true;onReturn();$('world').focus({preventScroll:true})}
 $('open-surprise').addEventListener('click',start);$('receive-gift').addEventListener('click',receive);$('return-house').addEventListener('click',close);
 document.addEventListener('keydown',event=>{if(active&&event.key==='Escape'&&!greetings.isOpen)close()});
 return{start,get active(){return active}};
}
