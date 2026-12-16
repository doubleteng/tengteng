import {collections} from './gallery-images.js';

const labels=['Photographs','Renderings & diagrams','Façade details','Sections','Plans','Elevations'];
const names=['Photograph','Design study','Façade detail','Section','Plan','Elevation'];
const url=(id,size)=>'https://lh3.googleusercontent.com/d/'+id+'='+size;
function node(tag,cls,text){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text)el.textContent=text;
  return el;
}
function action(text,label,fn){
  const el=node('button','',text);
  el.type='button';
  el.setAttribute('aria-label',label);
  el.onclick=fn;
  return el;
}
function picture(entry,large=false){
  const img=node('img');
  img.alt=entry.alt;
  img.decoding='async';
  img.referrerPolicy='no-referrer';
  if(!large){img.loading='lazy';img.fetchPriority='low';}
  const sizes=large?['s0','w1800','w800','w200']:['w800','w480','w200'];
  const next=()=>{
    if(sizes.length)img.src=url(entry.id,sizes.shift());
    else img.dispatchEvent(new Event('unavailable'));
  };
  img.onerror=next;
  next();
  return img;
}
function inspect(list,index){
  const modal=node('dialog','case-viewer');
  modal.setAttribute('aria-label','Gallery viewer');
  const bar=node('div','cv-tools'),caption=node('span','cv-caption'),view=node('div','cv-view');
  caption.setAttribute('aria-live','polite');
  const zoom=action('+','Zoom in',()=>scale(factor*1.5));
  const out=action('−','Zoom out',()=>scale(factor/1.5));
  const fit=action('Fit','Fit to screen',()=>scale(1));
  let factor=1,drag=null;
  function scale(n){
    const x=(view.scrollLeft+view.clientWidth/2)/factor,y=(view.scrollTop+view.clientHeight/2)/factor;
    factor=Math.max(1,Math.min(6,n));
    view.style.setProperty('--size',factor*100+'%');
    view.scrollTo(x*factor-view.clientWidth/2,y*factor-view.clientHeight/2);
    out.disabled=fit.disabled=factor===1;zoom.disabled=factor===6;
    view.classList.toggle('magnified',factor>1);
  }
  function show(delta){
    index=(index+delta+list.length)%list.length;
    const item=list[index],img=picture(item,true);
    caption.textContent=(index+1)+' / '+list.length+'   ·   '+item.label;
    const preview=item.img.cloneNode();
    preview.loading='eager';
    const box=node('div','cv-paper');
    box.append(preview);
    view.replaceChildren(box);
    img.onload=()=>preview.replaceWith(img);
    scale(1);
  }
  bar.append(caption,action('←','Previous image',()=>show(-1)),action('→','Next image',()=>show(1)),out,zoom,fit,action('Close','Close gallery',()=>modal.close()));
  modal.append(bar,view);
  modal.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(e.key==='ArrowRight'?1:-1);}
    if(e.key==='+'||e.key==='=')zoom.click();
    if(e.key==='-')out.click();
  };
  view.ondblclick=()=>scale(factor>1?1:2);
  view.onpointerdown=e=>{
    if(e.button!==0)return;
    view.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,left:view.scrollLeft,top:view.scrollTop};
  };
  view.onpointermove=e=>{
    if(drag&&factor>1)view.scrollTo(drag.left+drag.x-e.clientX,drag.top+drag.y-e.clientY);
  };
  view.onpointerup=e=>{
    if(drag&&factor===1&&Math.abs(e.clientX-drag.x)>55&&Math.abs(e.clientY-drag.y)<70)show(e.clientX<drag.x?1:-1);
    drag=null;
  };
  view.onpointercancel=()=>drag=null;
  modal.onclose=()=>modal.remove();
  document.body.append(modal);modal.showModal();show(0);
}
export function gallery(root,project){
  const data=collections[project.slug];
  if(!data)return;
  const region=node('section','case-gallery'),heading=node('div','cg-heading'),tabs=node('div','cg-tabs'),grid=node('div','cg-grid');
  region.setAttribute('aria-label',project.title+' gallery');
  heading.append(node('h2','','Gallery'),tabs);
  region.append(heading,grid);
  root.querySelector('.hb-sources').before(region);
  const items=[],filters=new Map();
  let current=-1;
  const visible=()=>items.filter(it=>!it.missing&&(current===-1||it.group===current));
  function filter(group){
    current=group;
    for(const [id,button] of filters)button.setAttribute('aria-pressed',String(id===group));
    for(const it of items)it.tile.hidden=it.missing||(group!==-1&&it.group!==group);
  }
  function tab(group,name){
    const button=action(name,name,()=>filter(group));
    tabs.append(button);filters.set(group,button);
  }
  tab(-1,'All');
  data.forEach((group,g)=>{
    if(!group.length)return;
    tab(g,labels[g]);
    group.forEach((value,i)=>{
      const [id,description]=value.split('|'),label=description||names[g]+' '+String(i+1).padStart(2,'0');
      const it={id,group:g,label,alt:project.title+' · '+label,missing:false};
      const img=it.img=picture(it);
      const tile=it.tile=action('',it.alt,()=>{
        const list=visible();inspect(list,list.indexOf(it));
      });
      if(g===0)tile.className="photo";
      const frame=node('span','cg-frame');
      frame.append(img);
      tile.append(frame,node('span','cg-label',label));
      grid.append(tile);items.push(it);
      img.addEventListener('unavailable',()=>{
        it.missing=true;tile.hidden=true;
        if(!items.some(other=>other.group===g&&!other.missing)){
          filters.get(g).hidden=true;
          if(current===g)filter(-1);
        }
      });
    });
  });
  filter(-1);
}
