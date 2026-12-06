const byId=id=>document.getElementById(id);
const toggle=byId('toggle'),viewer=document.querySelector('dialog'),large=byId('large');
function menu(open){toggle.setAttribute('aria-expanded',String(open))}
toggle.onclick=()=>menu(toggle.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!toggle.contains(e.target))menu(false)});
let photos=[],index=0;
function show(n){
  index=(n+photos.length)%photos.length;
  const item=photos[index],src=item.href;
  large.src=src;large.alt=item.querySelector('img').alt;
  byId('counter').textContent=(index+1)+' / '+photos.length;
  byId('save').href=src;
  byId('save').download='Platon-Peligramm-'+item.closest('section').id+'-'+(index+1)+'.webp';
}
document.querySelectorAll('.gallery a').forEach(a=>a.onclick=e=>{
  if(!viewer.showModal||e.metaKey||e.ctrlKey)return;
  e.preventDefault();photos=[...a.parentNode.querySelectorAll('a')];show(photos.indexOf(a));viewer.showModal();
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
document.querySelectorAll('.clip').forEach(a=>a.onclick=e=>{
 if(!cinema.showModal||e.ctrlKey||e.metaKey)return;
 e.preventDefault();reel.pause();
 byId('caption').textContent=a.closest('.group').querySelector('h3').textContent+' · '+a.querySelector('span').textContent;
 player.src=a.href;cinema.showModal();player.play().catch(()=>{});
});
byId('stop').onclick=()=>cinema.close();
cinema.onclose=()=>{player.pause();player.removeAttribute('src');player.load()};
viewer.addEventListener('close',()=>large.removeAttribute('src'));
