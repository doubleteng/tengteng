(function () {
  'use strict';
  const feet = new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
  const axes = {x:'X',y:'Y'};

  function designation(axis,index) {
    if (axis==='y') return String(index+1);
    let name='';
    for (let n=index+1; n>0; n=Math.floor((n-1)/26))
      name=String.fromCharCode(65+(n-1)%26)+name;
    return name;
  }

  function mountProgramGridLines(host,commit,onGuide=()=>{}) {
    host.innerHTML='<details class="pw-grid-line-editor"><summary>Adjust one grid line</summary>'+
      '<div class="pw-grid-line-body"><label data-grid-line-group>Grid group<select data-grid-line-component></select></label>'+
      '<div class="pw-grid-line-pair"><label>Axis<select data-grid-line-axis><option value="x">X · lettered</option><option value="y">Y · numbered</option></select></label>'+
      '<label>Interior line<select data-grid-line-index></select></label></div>'+
      '<div class="pw-grid-line-shift"><label>Offset from initial line (ft)<input type="number" step="any" value="0" data-grid-line-shift></label>'+
      '<button class="abutton" type="button" data-grid-line-apply>Apply offset</button></div>'+
      '<p class="pw-grid-adjacent" data-grid-line-help aria-live="polite"></p></div></details>';
    const get=s=>host.querySelector(s);
    const details=get('details'),group=get('[data-grid-line-component]'),axis=get('[data-grid-line-axis]');
    const station=get('[data-grid-line-index]'),shift=get('[data-grid-line-shift]'),apply=get('[data-grid-line-apply]');
    const help=get('[data-grid-line-help]');
    let structure=null,offsets={},guideKey='',formKey='';
    function options(select,items) {
      const key=JSON.stringify(items);
      if (select.dataset.options===key) return;
      const previous=select.value;
      select.replaceChildren(...items.map(([value,name])=>new Option(name,String(value))));
      if (items.some(([value])=>String(value)===previous)) select.value=previous;
      select.dataset.options=key;
    }
    function guide(value) {
      const key=JSON.stringify(value);
      if (key===guideKey) return;
      guideKey=key;onGuide(value);
    }
    function current() {
      const comp=structure?.components.find(c=>c.id===group.value);
      const suffix=axes[axis.value];
      return {comp,index:Number(station.value),lines:comp?.['grid'+suffix]||[],base:comp?.['baseGrid'+suffix]||[]};
    }
    function refresh() {
      const comps=structure?.components || [];
      options(group,comps.map((c,i)=>[c.id,c.programNames?.join(' / ') || 'Grid '+(i+1)]));
      get('[data-grid-line-group]').hidden=comps.length<=1;
      const {comp,lines,base}=current();
      options(station,lines.slice(1,-1).map((n,i)=>[i+1,designation(axis.value,i+1)]));
      const i=Number(station.value);
      const enabled=Boolean(station.value && i>0 && i+1<lines.length);
      shift.disabled=apply.disabled=station.disabled=!enabled;
      if (!enabled) {
        help.textContent='This direction has one bay. Reduce the spacing or choose another direction to create an interior line.';
        formKey='';guide(null);return;
      }
      const value=lines[i]-base[i];
      const key=JSON.stringify([comp.id,axis.value,i,lines,base]);
      if (key!==formKey) {
        shift.value=String(Math.round(value*1e5)/1e5);
        formKey=key;
      }
      help.textContent='Adjacent bays measure '+feet.format(lines[i]-lines[i-1])+' ft and '+feet.format(lines[i+1]-lines[i])+' ft.';
      if (!details.open) {guide(null);return;}
      const xSelected=axis.value==='x',other=xSelected?comp.gridY:comp.gridX;
      if (!other?.length) {guide(null);return;}
      const angle=(comp.angle??structure.angle??0)*Math.PI/180;
      const pt=across=>{
        const x=xSelected?lines[i]:across,y=xSelected?across:lines[i];
        return [x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle),comp.baseZ??0];
      };
      guide({a:pt(other[0]),b:pt(other[other.length-1]),label:'Grid '+designation(axis.value,i)});
    }
    function applyOffset() {
      const {comp,index,lines,base}=current();
      if (!comp || !station.value) return;
      const value=shift.valueAsNumber,at=base[index]+value;
      if (!Number.isFinite(value) || at<=lines[index-1]+1e-6 || at>=lines[index+1]-1e-6) {
        help.textContent='Enter an offset between '+feet.format(lines[index-1]-base[index])+' ft and '+feet.format(lines[index+1]-base[index])+' ft, keeping both bays open.';
        return;
      }
      const next={...offsets}, edits={...next[comp.id]}, band={...edits[axis.value]};
      if (Math.abs(value)<1e-8) delete band[index]; else band[index]=value;
      if (Object.keys(band).length) edits[axis.value]=band; else delete edits[axis.value];
      if (Object.keys(edits).length) next[comp.id]=edits; else delete next[comp.id];
      commit(next);
    }
    for (const select of [group,axis,station]) select.onchange=refresh;
    apply.onclick=applyOffset;
    shift.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();applyOffset();}};
    details.ontoggle=refresh;
    return {update(next,updatedOffsets={}) {structure=next;offsets=updatedOffsets;host.hidden=!structure;refresh();}};
  }

  function drawProgramGridLineGuide(ctx,guide,project) {
    const a=project(guide.a),b=project(guide.b);
    if (![a.x,a.y,b.x,b.y].every(Number.isFinite)) return;
    ctx.save();
    ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
    ctx.setLineDash([6,4]);ctx.lineWidth=1.7;ctx.strokeStyle='#88412f';ctx.stroke();
    ctx.setLineDash([]);ctx.font='600 11px Chivo, Arial, sans-serif';
    const label=guide.label,w=ctx.measureText(label).width+12;
    const x=(a.x+b.x-w)/2,y=(a.y+b.y)/2;
    ctx.fillStyle='#88412f';ctx.fillRect(x,y-8,w,16);ctx.fillStyle='white';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(label,x+6,y);ctx.restore();
  }
  window.mountProgramGridLines=mountProgramGridLines;
  window.drawProgramGridLineGuide=drawProgramGridLineGuide;
})();
