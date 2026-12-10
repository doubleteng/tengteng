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

export class ModelCallouts {
  constructor(view,entries) {
    this.view=view;
    this.entries=entries;
    const selected=entries.findIndex(e=>e.rows.some(r=>r.p.id===view.selected));
    this.index=selected<0?Math.min(view.calloutStart||0,entries.length-1):selected;
    const dock=view.labelDock;
    dock.hidden=false;
    const controls=document.createElement('div');
    controls.className='hb-label-controls';
    this.count=text('span','');
    this.count.setAttribute('aria-live','polite');
    const previous=button('‹',()=>this.turn(-1)),next=button('›',()=>this.turn(1));
    previous.setAttribute('aria-label','Previous component label');
    next.setAttribute('aria-label','Next component label');
    previous.disabled=next.disabled=entries.length<2;
    this.toggle=button('',()=>{
      view.showLeader=!view.showLeader;
      this.refresh();
      this.position();
    });
    controls.append(previous,this.count,next,this.toggle);
    this.body=document.createElement('div');
    this.body.className='hb-label-text';
    dock.append(this.body,controls);
    this.wires=svg('svg');
    this.wires.setAttribute('aria-hidden','true');
    this.wire=svg('polyline');this.dot=svg('circle');this.dot.setAttribute('r','2.5');
    this.wires.append(this.wire,this.dot);view.glyphs.append(this.wires);
    this.refresh();
  }
  turn(direction) {
    this.index=(this.index+direction+this.entries.length)%this.entries.length;
    this.view.calloutStart=this.index;
    this.refresh();this.position();
  }
  refresh() {
    const e=this.entries[this.index],v=this.view,ctr=v.selection.unit.bounds;
    const center=world(v.zone,ctr.lo.map((n,i)=>(n+ctr.hi[i])/2));
    const distance=r=>r.base.lo.reduce((sum,x,i)=>sum+Math.max(0,x-center[i],center[i]-r.base.hi[i])**2,0);
    this.row=e.rows.find(r=>r.p.id===v.selected)||e.rows.reduce((a,b)=>distance(a)<distance(b)?a:b);
    this.points=surfacePoints(v.building,this.row);
    this.body.replaceChildren(text('strong',e.name),text('b',e.material),text('span',e.job));
    if(this.row.p.spec&&!this.row.p.verified)this.body.append(text('small',this.row.p.spec.basis==='product'?'Product reference':'Indicative dimensions'));
    this.count.textContent=(this.index+1)+' / '+this.entries.length;
    this.body.hidden=!v.showLeader;
    this.toggle.textContent=v.showLeader?'Hide label':'Show label';
    this.toggle.setAttribute('aria-pressed',String(v.showLeader));
  }
  position() {
    const {view:v}=this,w=v.host.clientWidth,h=v.host.clientHeight;
    this.wires.style.display='none';
    if(!w||!h||!v.showLeader)return;
    const offset=new Vector3(...this.row.delta).multiplyScalar(v.explosion);
    const visible=p=>Math.abs(p.x)<=1&&Math.abs(p.y)<=1&&Math.abs(p.z)<=1;
    for(const p of this.points){
      const projected=p.clone().add(offset).project(v.camera);
      if(!visible(projected))continue;
      const x=(1+projected.x)*w/2,y=(1-projected.y)*h/2;
      // The text sits below the canvas, at the end of this single leader.
      this.wire.setAttribute('points',[[x,y],[18,h-13],[18,h]].map(a=>a.join(',')).join(' '));
      this.dot.setAttribute('cx',x);this.dot.setAttribute('cy',y);
      this.wires.style.display='';break;
    }
  }
}
