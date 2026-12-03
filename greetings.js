export function setupGreetings(){
 const dialog=document.getElementById('christmas-wishes'),tabs=[...dialog.querySelectorAll('[role="tab"]')],cards=[...dialog.querySelectorAll('[role="tabpanel"]')];
 function select(index,focus=false){tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;if(i===index&&focus)tab.focus()});cards.forEach((card,i)=>{card.hidden=i!==index});}
 tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>select(i));tab.addEventListener('keydown',event=>{let next=i;if(event.key==='ArrowRight')next=(i+1)%tabs.length;else if(event.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();select(next,true)})});
 document.getElementById('close-wishes').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
 select(0);
 return{open(){if(dialog.open)return;select(0);dialog.showModal()},close(){if(dialog.open)dialog.close()},get isOpen(){return dialog.open}};
}
