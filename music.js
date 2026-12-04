const audio=document.getElementById('house-music'),button=document.getElementById('house-music-toggle');
let muted=false;
function sync(){button.setAttribute('aria-pressed',String(!audio.paused&&!audio.muted));button.textContent=audio.paused||audio.muted?'♪':'♫'}
async function play(){if(muted||document.hidden)return;try{await audio.play()}catch{}sync()}
audio.volume=.65;audio.loop=true;audio.addEventListener('play',sync);audio.addEventListener('pause',sync);
button.addEventListener('click',()=>{if(audio.paused){muted=false;audio.muted=false;play()}else{muted=!muted;audio.muted=muted;sync()}});
function unlock(event){if(!event.target.closest?.('#house-music-toggle'))play()}
document.addEventListener('pointerdown',unlock,{capture:true});document.addEventListener('keydown',unlock,{capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();else play()});play();
