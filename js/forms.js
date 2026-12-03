// FORMS.JS — Testimonials slider, Admissions modal & Contact form

document.addEventListener('DOMContentLoaded', () => {
  // 1. Testimonials Slider
  const TESTI = [
    { name: 'Mrs. Ama Asante', role: 'Parent', text: 'The teachers here are incredibly caring. My daughter has grown so much in confidence and academic performance since joining.' },
    { name: 'Mr. Kweku Mensah', role: 'Parent', text: 'Excellent school management. I love how they keep parents informed through the portal. Very transparent and professional.' },
    { name: 'Mrs. Abena Owusu', role: 'Parent', text: 'My son went from struggling in math to loving it! The dedicated teachers here make all the difference.' }
  ];

  const tAv = document.getElementById('tAv');
  const tTxt = document.getElementById('tTxt');
  const tName = document.getElementById('tName');
  const tRole = document.getElementById('tRole');
  const dots = document.querySelectorAll('#tDots .dot');
  let cur = 0;

  function showT(i) {
    cur = i;
    tAv.textContent = TESTI[i].name[0];
    tTxt.textContent = `"${TESTI[i].text}"`;
    tName.textContent = TESTI[i].name;
    tRole.textContent = TESTI[i].role;
    dots.forEach((d, idx) => d.classList.toggle('active', idx === i));
  }

  dots.forEach((d) => d.addEventListener('click', () => showT(Number(d.dataset.i))));
  if (tAv) setInterval(() => showT((cur + 1) % TESTI.length), 4500);

  // 2. Admissions Modal
  const modal = document.getElementById('applyModal');
  const openBtn = document.getElementById('openApply');
  const closeBtn = document.getElementById('closeApply');
  const doneBtn = document.getElementById('doneApply');
  const applyForm = document.getElementById('applyForm');
  const applyOk = document.getElementById('applyOk');
  const applyMsg = document.getElementById('applyMsg');

  function closeApply() {
    modal.classList.remove('open');
    setTimeout(() => {
      applyForm.reset();
      applyForm.style.display = 'block';
      applyOk.classList.remove('show');
    }, 200);
  }

  if (openBtn) openBtn.addEventListener('click', () => modal.classList.add('open'));
  if (closeBtn) closeBtn.addEventListener('click', closeApply);
  if (doneBtn) doneBtn.addEventListener('click', closeApply);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeApply(); });

  if (applyForm) {
    applyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        studentName: document.getElementById('sName').value.trim(),
        grade: document.getElementById('sGrade').value,
        guardianName: document.getElementById('gName').value.trim(),
        phone: document.getElementById('gPhone').value.trim(),
        email: document.getElementById('gEmail').value.trim()
      };

      // Send to Backend API, or fallback to localStorage
      try {
        await apiFetch('/admissions', { method: 'POST', body: JSON.stringify(payload) });
      } catch {
        const list = JSON.parse(localStorage.getItem('teach_admissions') || '[]');
        list.unshift({ id: 'APP-' + Date.now().toString().slice(-4), ...payload, status: 'Pending' });
        localStorage.setItem('teach_admissions', JSON.stringify(list));
      }

      applyForm.style.display = 'none';
      applyMsg.innerHTML = `Thank you, <strong>${payload.guardianName}</strong>. We received the application for <strong>${payload.studentName}</strong> (${payload.grade}).`;
      applyOk.classList.add('show');
    });
  }

  // 3. Contact Form
  const cForm = document.getElementById('contactForm');
  const cOk = document.getElementById('contactOk');
  if (cForm) {
    cForm.addEventListener('submit', (e) => {
      e.preventDefault();
      cOk.classList.add('show');
      cForm.reset();
    });
  }
});
