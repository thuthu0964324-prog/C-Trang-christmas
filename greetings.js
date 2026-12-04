export function setupGreetings({onAllRead=()=>{}}={}){
 const dialog=document.getElementById('christmas-wishes'),inner=dialog.querySelector('.wishes-inner'),tabs=[...dialog.querySelectorAll('[role="tab"]')],cards=[...dialog.querySelectorAll('[role="tabpanel"]')],progress=document.getElementById('wishes-progress');
 const read=new Set();let current=0,timer=null,foldTimer=null,completed=false;
 function cancel(){clearTimeout(timer);timer=null}
 function finish(){if(completed)return;completed=true;cancel();dialog.classList.add('folding');foldTimer=setTimeout(()=>{dialog.close();dialog.classList.remove('folding');onAllRead()},650)}
 function watch(){cancel();if(!dialog.open||completed||document.hidden)return;timer=setTimeout(()=>{timer=null;if(!dialog.open||document.hidden)return;if(cards[current].getBoundingClientRect().bottom>inner.getBoundingClientRect().bottom-8){watch();return}read.add(current);progress.textContent=`${read.size} / 7 ♡`;if(read.size===7)finish()},4500)}
 function select(index,focus=false){current=index;tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;if(i===index&&focus)tab.focus()});cards.forEach((card,i)=>{card.hidden=i!==index});watch()}
 tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>select(i));tab.addEventListener('keydown',event=>{let next=i;if(event.key==='ArrowRight')next=(i+1)%tabs.length;else if(event.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();select(next,true)})});
 inner.addEventListener('scroll',()=>{if(timer===null)watch()});document.addEventListener('visibilitychange',watch);
 document.getElementById('finish-wishes').addEventListener('click',finish);
 document.getElementById('close-wishes').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',cancel);
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
 select(0);
 return{open(){if(dialog.open||completed)return;select(0);dialog.showModal();watch()},close(){cancel();clearTimeout(foldTimer);if(dialog.open)dialog.close();dialog.classList.remove('folding')},reset(){this.close();read.clear();completed=false;progress.textContent='0 / 7 ♡'},get isOpen(){return dialog.open}};
}
