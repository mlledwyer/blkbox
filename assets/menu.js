// The menu: a full screen of boxes. Without JavaScript, the Menu button jumps to the footer, which has the same links.
document.querySelectorAll('.top > .menu-btn').forEach(function (open) {
  var menu = open.parentElement.querySelector('dialog');
  if (!menu || !menu.showModal) return;
  open.setAttribute('role', 'button');
  open.setAttribute('aria-haspopup', 'dialog');
  menu.tabIndex = -1; // The menu itself takes focus when it opens, so no link looks selected until someone presses Tab.
  function show(e) { e.preventDefault(); menu.showModal(); menu.focus(); }
  open.addEventListener('click', show);
  open.addEventListener('keydown', function (e) { if (e.key === ' ') show(e); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a, button')) menu.close(); });
});
