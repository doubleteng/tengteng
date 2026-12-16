let activeMenu;
export function bindMenu(menu){
 const trigger=menu.querySelector('button'),options=menu.querySelector('.course-subnav');
 let openedByHover=false;
 function show(open){
  if(open){
   if(activeMenu && activeMenu!==show)activeMenu(false);
   activeMenu=show;
  }
  options.hidden=!open;
  if(open){
   options.style.marginLeft='';
   const rect=options.getBoundingClientRect();
   if(rect.right>innerWidth-10)options.style.marginLeft=(innerWidth-10-rect.right)+'px';
  }
  trigger.setAttribute('aria-expanded',String(open));
  if(!open)openedByHover=false;
 }
 menu.addEventListener('pointerenter',event=>{
  if(event.pointerType==='mouse' && options.hidden){show(true);openedByHover=true;}
 });
 menu.addEventListener('pointerleave',event=>{
  if(event.pointerType==='mouse' && !options.contains(document.activeElement))show(false);
 });
 trigger.addEventListener('click',()=>{
  if(openedByHover){openedByHover=false;return;}
  show(options.hidden);
 });
 trigger.addEventListener('keydown',event=>{
  if(event.key==='ArrowDown'){
   event.preventDefault();openedByHover=false;show(true);options.querySelector('a').focus();
  }
 });
 menu.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
   event.preventDefault();show(false);trigger.focus();
  }
 });
 menu.addEventListener('focusout',event=>{
  if(!menu.contains(event.relatedTarget))show(false);
 });
 document.addEventListener('pointerdown',event=>{
  if(!menu.contains(event.target))show(false);
 });
 options.addEventListener('click',event=>{
  if(event.target.closest('a')){show(false);trigger.focus({preventScroll:true});}
 });
 return show;
}
const energy=document.getElementById('energyMenu');
if(energy){
 const show=bindMenu(energy);
 function update(){
  const hash=location.hash;
  energy.classList.toggle('is-current',hash==='#energy'||hash.startsWith('#energy/'));
  for(const a of energy.querySelectorAll('a')){
   if(hash===a.hash||hash.startsWith(a.hash+'/'))a.setAttribute('aria-current','page');
   else a.removeAttribute('aria-current');
  }
  show(false);
 }
 window.addEventListener('hashchange',update);
 update();
}
