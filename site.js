const byId=id=>document.getElementById(id);
const toggle=byId('toggle'),viewer=document.querySelector('dialog'),large=byId('large');
function menu(open){toggle.setAttribute('aria-expanded',String(open))}
toggle.onclick=()=>menu(toggle.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!toggle.contains(e.target))menu(false)});
let photos=[],index=0;
function show(n){
  index=(n+photos.length)%photos.length;
  const item=photos[index],src=item.querySelector("img").src;
  large.src=src;large.alt=item.querySelector('img').alt;
  byId('counter').textContent=(index+1)+' / '+photos.length;
}
document.querySelectorAll('.gallery .photo').forEach(a=>a.onclick=e=>{
  if(!viewer.showModal)return;
  e.preventDefault();photos=[...a.parentNode.querySelectorAll('.photo')];show(photos.indexOf(a));viewer.showModal();
});
byId('next').onclick=()=>show(index+1);
byId('prev').onclick=()=>show(index-1);
byId('close').onclick=()=>viewer.close();
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')menu(false);
  if(!viewer.open)return;
  if(e.key==='ArrowLeft')show(index-1);
  if(e.key==='ArrowRight')show(index+1);
});
let startX;
large.addEventListener('touchstart',e=>startX=e.touches[0].clientX,{passive:true});
large.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-startX;if(Math.abs(d)>55)show(index-Math.sign(d))});
const cinema=byId('cinema'),player=cinema.querySelector('video'),reel=byId('bite').querySelector('video');
const playError=byId('playError');
let backup='';
function startVideo(src){
 playError.hidden=true;
 playError.querySelector('a').href=src;
 player.src=src;
 player.play().catch(()=>{ /* Native controls remain available if autoplay is blocked. */ });
}
player.addEventListener('error',()=>{
 if(!cinema.open||!player.error)return;
 if(backup){
  const src=backup;
  backup='';
  startVideo(src);
 }else playError.hidden=false;
});
document.querySelectorAll('.clip,.watch').forEach(a=>a.onclick=e=>{
 if(!cinema.showModal){location.href=a.dataset.src;return;}
 e.preventDefault();reel.pause();
 byId('caption').textContent=a.dataset.caption||a.closest('.group').querySelector('h3').textContent+' · '+a.querySelector('span').textContent;
 backup=a.dataset.backup||'';
 cinema.showModal();
 startVideo(a.dataset.src);
});
byId('stop').onclick=()=>cinema.close();
cinema.onclose=()=>{backup='';playError.hidden=true;player.pause();player.removeAttribute('src');player.load()};
viewer.addEventListener('close',()=>large.removeAttribute('src'));

for (const event of ['dragstart','contextmenu']) {
  document.addEventListener(event,e=>{
    if (e.target.closest('img,video,.photo,.clip,.watch')) e.preventDefault();
  });
}
for(const section of document.querySelectorAll('#headshots,.group:not(#topper)')){
  const photos=section.querySelector('.gallery'), clips=section.querySelector('.clips');
  const controls=document.createElement('div');
  controls.className='browse';
  const row=clips||photos;
  row.before(controls);
  let active=row;
  function button(label,text,action) {
    const b=document.createElement('button');
    b.type='button';b.textContent=text;b.setAttribute('aria-label',label);
    b.onclick=action;controls.append(b);return b;
  }
  if(clips&&photos){
    photos.hidden=true;
    controls.after(photos,clips);
    for(const [label,list] of [['Clips',clips],['Photos',photos]]){
      const b=button(label,label,()=>{
        active.hidden=true;active=list;list.hidden=false;
        controls.querySelectorAll('[aria-pressed]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
        refresh();
      });
      b.setAttribute('aria-pressed',String(active===list));
    }
  }
  const count=document.createElement('span');
  controls.append(count);
  const back=button('Previous items','←',()=>move(-1));
  const next=button('Next items','→',()=>move(1));
  function step(){return active.children[1].offsetLeft-active.children[0].offsetLeft}
  function move(n){active.scrollBy({left:n*step()})}
  function refresh(){
    if(section.id==='headshots' && matchMedia('(min-width:801px)').matches){
      controls.hidden=true;
      return;
    }
    const max=active.scrollWidth-active.clientWidth;
    const start=Math.round(active.scrollLeft/step());
    const end=Math.min(start+Math.round((active.clientWidth+16)/step()),active.children.length);
    count.textContent=(end>start+1?(start+1)+'–'+end:end)+' / '+active.children.length;
    back.disabled=active.scrollLeft<2;next.disabled=active.scrollLeft>=max-2;
    back.hidden=next.hidden=count.hidden=max<2;
    controls.hidden=max<2&&!(clips&&photos);
  }
  const observer=new ResizeObserver(refresh);
  for(const list of [photos,clips].filter(Boolean)){
    list.classList.add('strip');observer.observe(list);list.addEventListener('scroll',refresh);
  }
  refresh();
}
player.onloadedmetadata=()=>player.classList.toggle('portrait',player.videoHeight>player.videoWidth);
