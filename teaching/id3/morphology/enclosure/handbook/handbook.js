// The studio's historic hash routes and bookmarked components now resolve to independent case pages.
export async function mount(host){
  const before=new URL(location.href),slug=before.searchParams.get('facade');
  const base='/teaching/id3/enclosure/';
  const next=new URL(base,location.origin);
  if(slug){
    const index=await (await fetch(new URL('./catalog.json',import.meta.url))).json();
    if(index.some(c=>c.slug===slug)){
      next.pathname+=slug+'/';
      for(const key of ['view','panel','zone','unit','compare','view2','unit2','panel2'])if(before.searchParams.has(key))next.searchParams.set(key,before.searchParams.get(key));
    }
  }
  if(location.hash!=='#enclosure'||!host.isConnected)return;
  const a=document.createElement('a');a.href=next.href;a.textContent='Open enclosure handbook';host.replaceChildren(a);location.replace(next.href);
}
