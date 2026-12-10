import {world} from './integrated-model.js';
import {Vector3} from '../../../lib/three.module.min.js';

const ns='http://www.w3.org/2000/svg';
function svg(tag){return document.createElementNS(ns,tag);}
function text(tag,value){const e=document.createElement(tag);e.textContent=value;return e;}
function button(label,action){
  const b=text('button',label);b.type='button';b.onclick=action;return b;
}
// Keep the leader end on an actual triangle, including solids cut at the edge of the study.
function surfacePoints(model,row){
  const source=row.clipped||model.geometry.batches.get(row.p.key);
  const start=row.clipped?0:row.p.start,end=row.clipped?source.pos.length:row.p.end;
  const c=row.base.lo.map((n,i)=>(n+row.base.hi[i])/2);
  let best=Infinity,point=c;
  const samples=[],stride=Math.max(1,Math.ceil((end-start)/9/32));
  for(let j=start;j<end;j+=9){
    const p=c.map((_,i)=>(source.pos[j+i]+source.pos[j+i+3]+source.pos[j+i+6])/3);
    const d=(p[0]-c[0])**2+(p[1]-c[1])**2+(p[2]-c[2])**2;
    if(d<best){best=d;point=p;}
    if(((j-start)/9)%stride===0)samples.push(new Vector3(...p));
  }
  return [new Vector3(...point),...samples];
}

export class ModelCallouts{
  constructor(view,entries){
    this.view=view;this.host=view.glyphs;this.entries=entries;
    const previous=view.calloutStart||0;
    this.index=Math.max(0,entries.findIndex(e=>e.rows.some(r=>r.p.id===view.selected)));
    if(view.selected==null)this.index=Math.min(previous,entries.length-1);
    this.wires=svg('svg');this.wires.setAttribute('aria-hidden','true');this.host.append(this.wires);
    this.pager=document.createElement('div');this.pager.className='hb-callout-pages';
    this.caption=text('span','');this.caption.setAttribute('aria-live','polite');
    const prev=button('‹',()=>this.turn(-1)),next=button('›',()=>this.turn(1));
    prev.setAttribute('aria-label','Previous component labels');next.setAttribute('aria-label','Next component labels');
    this.pager.append(prev,this.caption,next);this.host.append(this.pager);
    const ub=view.selection.unit.bounds;
    const center=world(view.zone,ub.lo.map((x,i)=>(x+ub.hi[i])/2));
    const separation=r=>r.base.lo.reduce((t,x,i)=>t+Math.max(0,x-center[i],center[i]-r.base.hi[i])**2,0);
    this.labels=entries.map(entry=>{
      const row=entry.rows.find(r=>r.p.id===view.selected)||entry.rows.reduce((a,b)=>separation(a)<=separation(b)?a:b);
      const b=button('',()=>view.select(row.p.id));b.className='hb-callout';
      b.append(text('strong',entry.name),text('b',entry.material),text('span',entry.job));
      const basis=row.p.spec?.basis;
      if(basis&&!row.p.verified)b.append(text('small',basis==='product'?'Product reference':basis==='estimated'?'Indicative detail':'Dimensions approximate'));
      b.setAttribute('aria-label',[entry.name,entry.material,entry.job].join('. '));
      const wire=svg('polyline'),dot=svg('circle');dot.setAttribute('r','2.7');
      this.wires.append(wire,dot);this.host.append(b);
      return {b,wire,dot,row,points:surfacePoints(view.building,row)};
    });
  }
  turn(step){
    const total=this.entries.length,n=this.capacity,pages=Math.ceil(total/n);
    this.index=((Math.floor(this.index/n)+step+pages)%pages)*n;
    this.view.calloutStart=this.index;this.position();
  }
  position(){
    const {view,labels}=this,w=view.host.clientWidth,h=view.host.clientHeight,compact=w<680;
    if(!w||!h)return;
    const columns=compact?1:2;
    if(this.width!==w){
      this.width=w;this.maxHeight=0;
      for(const l of labels){l.b.hidden=false;this.maxHeight=Math.max(this.maxHeight,l.b.offsetHeight);}
    }
    this.capacity=compact?1:Math.max(1,Math.floor((h-60)/(this.maxHeight+12)))*columns;
    const page=Math.floor(this.index/this.capacity),start=page*this.capacity;
    this.pager.hidden=labels.length<=this.capacity;
    const counter=(page+1)+' / '+Math.ceil(labels.length/this.capacity);
    if(this.caption.textContent!==counter)this.caption.textContent=counter;
    const visible=[];
    for(const [i,l] of labels.entries()){
      const onPage=i>=start&&i<start+this.capacity;
      l.b.hidden=!onPage;l.wire.style.display=l.dot.style.display='none';
      if(!onPage)continue;
      const offset=new Vector3(...l.row.delta).multiplyScalar(view.explosion);
      let q;
      for(const point of l.points){
        const candidate=point.clone().add(offset).project(view.camera);
        if(Math.abs(candidate.x)<=1&&Math.abs(candidate.y)<=1&&Math.abs(candidate.z)<=1){q=candidate;break;}
      }
      if(!q){l.b.hidden=true;continue;}
      visible.push({l,x:(1+q.x)*w/2,y:(1-q.y)*h/2,z:q.z});
    }
    visible.sort((a,b)=>a.x-b.x);
    const split=compact?visible.length:Math.ceil(visible.length/2);
    for(const [side,col] of [visible.slice(0,split),visible.slice(split)].entries()){
      col.sort((a,b)=>a.y-b.y);
      const margin=8,available=h-42,heights=col.map(a=>a.l.b.offsetHeight);
      let yStart=compact?6:Math.max(8,(available-heights.reduce((a,b)=>a+b,0)-10*(col.length-1))/2);
      for(const [j,{l,x,y,z}] of col.entries()){
        const tagW=l.b.offsetWidth,tagH=heights[j];
        const left=compact?margin:side?Math.min(w-tagW-margin,Math.max(.6*w,x+28)):Math.max(margin,Math.min(.4*w-tagW,x-tagW-28));
        const top=yStart;
        l.b.style.left=left+'px';l.b.style.top=top+'px';yStart+=tagH+10;
        if(Math.abs(z)>1||x<0||x>w||y<0||y>h)continue;
        const edge=compact?Math.min(left+tagW-5,Math.max(left+5,x)):side?left:left+tagW;
        const cy=compact?top+tagH:top+tagH/2;
        l.wire.setAttribute('points',[[edge,cy],[compact?edge:edge+(side?-10:10),compact?cy+8:cy],[x,y]].map(p=>p.join(',')).join(' '));
        l.dot.setAttribute('cx',x);l.dot.setAttribute('cy',y);
        l.dot.style.display=l.wire.style.display='';
      }
    }
  }
}
