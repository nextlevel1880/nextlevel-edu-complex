// NAV.JS — Navbar scroll shadow, animated mobile toggle & dropdown

document.addEventListener('DOMContentLoaded', () => {
  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  const dropBtn = document.getElementById('dropBtn');
  const dropMenu = document.getElementById('dropMenu');

  window.addEventListener('scroll', () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 60);
  });

  if (burger && menu) {
    burger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = menu.classList.toggle('open');
      burger.classList.toggle('open', isOpen);
    });
  }

  if (dropBtn && dropMenu) {
    dropBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropMenu.classList.toggle('open');
    });
  }

  document.addEventListener('click', (e) => {
    if (dropMenu) dropMenu.classList.remove('open');
    if (menu && burger && !menu.contains(e.target) && !burger.contains(e.target)) {
      menu.classList.remove('open');
      burger.classList.remove('open');
    }
  });

  // Close mobile menu when a link is clicked
  document.querySelectorAll('.menu-link, .drop-item').forEach((link) => {
    link.addEventListener('click', () => {
      if (menu && link.tagName === 'A') {
        menu.classList.remove('open');
        if (burger) burger.classList.remove('open');
      }
    });
  });
});
