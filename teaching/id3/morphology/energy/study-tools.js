import {sectionPlane} from './sections.js?v=build6';
export function studyTools(container,f,onCut,onSpacing,onScope){
 const el=document.createElement('div');
 el.className='en-tools';
 el.innerHTML=`<div class="en-cut" hidden>
  <label><input type="checkbox" checked> Clip</label>
  <select aria-label="Clipping plane"><option value="x">X</option><option value="y">Y · Level</option><option value="z">Z</option></select>
  <input type="range" aria-label="Cut position" step=".01"><output></output>
  <button type="button" aria-pressed="false">Flip</button><button type="button">Reset</button>
 </div>
 <div class="en-distance" hidden><button type="button">Connection</button><button type="button">Load to ground</button></div>
 <div class="en-expand" hidden><button type="button">Together</button><button type="button">Pull apart</button>
 <input aria-label="Space between parts" type="range" min="0" max="100" step="1" value="0"><output>0%</output></div>`;
 container.append(el);
 const [cut,scope,explode]=el.children;
 const [enabled,position]=cut.querySelectorAll('input');
 const axis=cut.querySelector('select'),[flip,reset]=cut.querySelectorAll('button');
 const [near,far]=scope.querySelectorAll('button');
 const [fit,pull]=explode.querySelectorAll('button'),slider=explode.querySelector('input');
 let current,sign=1;
 function read(){
  const k=axis.value,t=+position.value;
  cut.querySelector('output').value=t.toFixed(2)+' m';
  flip.setAttribute('aria-pressed',String(sign<0));
  return {k,t,sign,enabled:enabled.checked};
 }
 function choose(start=false){
  const k=axis.value;
  position.min=(f.bounds.min[k]-.03).toFixed(2);position.max=(f.bounds.max[k]+.03).toFixed(2);
  position.value=current.origin[k]+(start?Math.max(.58,.49*current.W):0);
  enabled.checked=true;sign=1;
 }
 function initial(){
  axis.value=sectionPlane(current).axis;choose(true);
 }
 position.oninput=()=>{enabled.checked=true;onCut(read())};
 enabled.onchange=()=>onCut(read());
 axis.onchange=()=>{choose();onCut(read())};
 flip.onclick=()=>{sign*=-1;enabled.checked=true;onCut(read())};
 reset.onclick=()=>{initial();onCut(read())};
 near.onclick=()=>onScope(false);far.onclick=()=>onScope(true);
 fit.onclick=()=>onSpacing(0,true);pull.onclick=()=>onSpacing(1,true);
 slider.oninput=()=>onSpacing(+slider.value/100,false);
 function spacing(n){
  slider.value=Math.round(100*n);
  fit.setAttribute('aria-pressed',String(n===0));pull.setAttribute('aria-pressed',String(n===1));
  explode.querySelector('output').value=slider.value+'%';
 }
 function show(u,i,wide,keep){
  cut.hidden=!!u.pv||i!==1&&i!==2;
  scope.hidden=!u.pv||i!==3;
  explode.hidden=i!==3;
  el.hidden=cut.hidden&&scope.hidden&&explode.hidden;
  if(!cut.hidden&&!keep&&current!==u){current=u;initial()}
  if(!scope.hidden){
   near.setAttribute('aria-pressed',String(!wide));far.setAttribute('aria-pressed',String(wide));
  }
  return cut.hidden?null:read();
 }
 return {spacing,show,anchor(u){current=u}};
}
