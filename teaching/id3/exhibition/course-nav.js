// Native disclosure supplies tap, Enter and Space even without this enhancement.
(() => {
  const menu = document.querySelector('.ex-course-menu');
  if (!menu) return;
  const trigger = menu.querySelector('summary');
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
})();
