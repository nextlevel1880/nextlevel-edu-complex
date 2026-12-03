// GALLERY.JS — Category filter tabs & Lightbox viewer

document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('#galTabs .tab');
  const cards = document.querySelectorAll('#galGrid .gal-card');

  const lbModal = document.getElementById('lbModal');
  const lbClose = document.getElementById('lbClose');
  const lbImg = document.getElementById('lbImg');
  const lbCat = document.getElementById('lbCat');
  const lbTitle = document.getElementById('lbTitle');
  const lbDesc = document.getElementById('lbDesc');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const cat = tab.dataset.cat;
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');

      cards.forEach((card) => {
        const match = cat === 'All' || card.dataset.cat === cat;
        card.classList.toggle('hide', !match);
      });
    });
  });

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      lbImg.src = card.querySelector('img').src;
      lbCat.textContent = card.dataset.cat;
      lbTitle.textContent = card.querySelector('.gal-title').textContent;
      lbDesc.textContent = card.querySelector('.gal-desc').textContent;
      lbModal.classList.add('open');
    });
  });

  if (lbClose) lbClose.addEventListener('click', () => lbModal.classList.remove('open'));
  if (lbModal) {
    lbModal.addEventListener('click', (e) => {
      if (e.target === lbModal) lbModal.classList.remove('open');
    });
  }
});
