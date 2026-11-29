(function(root){
 'use strict';
 function legend(gravity=false){
  const palette=root.AtlasGeometry.diagramPalette;
  const items=[[palette.slab,'Slab / structural deck'],[palette.lateral,'Lateral system']];
  if(gravity)items.push([palette.active,'Active gravity step']);
  return '<div class="diagram-key" role="group" aria-label="Model colors">'+items.map(([color,label])=>
   '<span><i aria-hidden="true" style="background:'+color+'"></i>'+label+'</span>').join('')+'</div>';
 }
 const appearanceKey='id3.structural-transparency';
 const appearance={slab:false,beam:false,wall:false};
 try{
  const saved=JSON.parse(root.sessionStorage.getItem(appearanceKey)||'{}');
  for(const type of Object.keys(appearance))appearance[type]=saved?.[type]===true;
 }catch{}
 function mountTransparency(host,view){
  const types=[['slab','Slabs &amp; decks'],['beam','Beams &amp; girders'],['wall','Structural walls']];
  host.innerHTML='<fieldset class="study-opacity"><legend>Show as transparent</legend><div class="opacity-options">'+
   types.map(([key,label])=>'<label><input type="checkbox" data-opacity="'+key+'"> '+label+'</label>').join('')+
   '<button type="button" data-solid>All solid</button></div></fieldset>';
  const inputs=Array.from(host.querySelectorAll('[data-opacity]'));
  const reset=host.querySelector('[data-solid]');
  function apply(save){
   for(const box of inputs)box.checked=appearance[box.dataset.opacity];
   reset.disabled=!Object.values(appearance).some(Boolean);
   view.update({transparency:{...appearance}});
   if(save)try{root.sessionStorage.setItem(appearanceKey,JSON.stringify(appearance));}catch{}
  }
  for(const box of inputs)box.onchange=()=>{appearance[box.dataset.opacity]=box.checked;apply(true);};
  reset.onclick=()=>{for(const key of Object.keys(appearance))appearance[key]=false;apply(true);};
  apply(false);
 }
 root.AtlasDiagramUI={legend,mountTransparency};
})(window);
