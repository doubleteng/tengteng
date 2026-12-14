const cards=[...document.querySelectorAll('.hb-case')],search=document.querySelector('.hb-filters input'),family=document.querySelector('.hb-filters select'),count=document.querySelector('.hb-count');
function filter(){
 let n=0;const q=search.value.trim().toLowerCase();
 for(const card of cards){card.hidden=(family.value&&family.value!==card.dataset.family)||!(card.dataset.search||'').includes(q);if(!card.hidden)n++;}
 count.textContent=n?n+' of '+cards.length+' buildings':'No buildings found. Try another name or choose All wall types.';
}
search.oninput=filter;family.onchange=filter;
