if (['teng-teng.org','www.teng-teng.org','doubleteng.github.io'].includes(location.hostname) && location.pathname.startsWith('/teaching/id3/')) {
  location.replace('https://ltu-id3.teng-portfolio-11e715bd5693.workers.dev' + location.pathname + location.search + location.hash);
}
// Native disclosure supplies tap, Enter and Space even without this enhancement.
(() => {
  const menus=document.querySelectorAll('.ex-course-menu');
  menus.forEach(menu=>{
    const trigger = menu.querySelector('summary');
    menu.addEventListener('toggle',()=>{
      if(!menu.open)return;
      for(const other of menus)if(other!==menu)other.open=false;
      const list=menu.querySelector('.ex-course-popover');
      list.style.marginLeft='';
      const right=list.getBoundingClientRect().right;
      if(right>innerWidth-10)list.style.marginLeft=(innerWidth-10-right)+'px';
    });
    let hoverOpened = false;
    function close() {
      menu.open = false;
      hoverOpened = false;
    }
    menu.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !menu.open) {
        menu.open = true;
        hoverOpened = true;
      }
    });
    menu.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse' && !menu.contains(document.activeElement)) close();
    });
    trigger.addEventListener('click', event => {
      if (hoverOpened && event.detail !== 0) event.preventDefault();
      hoverOpened = false;
    });
    trigger.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown') return;
      event.preventDefault();
      menu.open = true;
      hoverOpened = false;
      menu.querySelector('a').focus();
    });
    menu.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !menu.open) return;
      event.preventDefault();
      close();
      trigger.focus();
    });
    menu.addEventListener('focusout', event => {
      if (!menu.contains(event.relatedTarget)) close();
    });
    document.addEventListener('pointerdown', event => {
      if (!menu.contains(event.target)) close();
    });
  });
})();
