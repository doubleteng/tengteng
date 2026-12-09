const directory='./models/caleigh-references/';
const modelViews=[
 'Exterior approach', 'Timber frame and glazed entrance', 'Long elevation',
 'Metal-clad elevation', 'Courtyard and upper hall', 'Terrace screen',
 'Covered market', 'Glazing and roof details', 'Interior and stair details',
 'Timber roof connection', 'Facade screen and canopy'
];

export function showCaleighReferences(dialog,content){
 const heading=document.createElement('h2');
 heading.textContent='Kerrytown Timberline';
 const nav=document.createElement('div');
 nav.className='reference-controls';
 const select=document.createElement('select');
 select.setAttribute('aria-label','Choose a reference view');
 select.add(new Option('Architectural render','tv-render'));
 modelViews.forEach((name,i)=>select.add(new Option('Model photo '+(i+1)+' · '+name,'model-'+String(i+1).padStart(2,'0'))));
 const figure=document.createElement('figure');
 figure.className='project-reference';
 const image=new Image();
 image.decoding='async';
 const caption=document.createElement('figcaption');
 caption.setAttribute('aria-live','polite');
 const previous=document.createElement('button'),next=document.createElement('button');
 previous.type=next.type='button';
 previous.textContent='Previous';next.textContent='Next';
 function show(i){
  select.selectedIndex=i;
  image.src=directory+select.value+'.webp';
  image.alt=i?'Physical model of Kerrytown Timberline. '+modelViews[i-1]:'Exterior render of Kerrytown Timberline showing timber framing, the market canopy and glazed frontage.';
  caption.textContent=(i?'Physical model · '+modelViews[i-1]:'Exterior render')+' · Caleigh Bovensiep';
  previous.disabled=i===0;next.disabled=i===modelViews.length;
 }
 select.onchange=()=>show(select.selectedIndex);
 previous.onclick=()=>show(select.selectedIndex-1);next.onclick=()=>show(select.selectedIndex+1);
 nav.append(previous,select,next);figure.append(image,caption);
 content.replaceChildren(heading,figure,nav);
 show(0);dialog.showModal();
}
