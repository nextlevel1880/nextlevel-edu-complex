// ADMIN-DASH.JS — Complete Admin Dashboard (All 10 Sections + 5-Step Enroll + Charts + Mobile)

function bindTooltips() {
  const tip = document.getElementById('tip');
  if (!tip) return;
  document.querySelectorAll('[data-tip]').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      tip.textContent = el.dataset.tip;
      tip.style.left = `${e.clientX + 12}px`;
      tip.style.top = `${e.clientY - 32}px`;
      tip.classList.add('show');
    });
    el.addEventListener('mouseleave', () => tip.classList.remove('show'));
  });
}

function drawPie(box, items) {
  const total = items.reduce((s, i) => s + i.v, 0) || 1;
  const r = 64;
  const c = 2 * Math.PI * r;
  let offset = 0;

  const circles = items.map((i) => {
    const len = (i.v / total) * c;
    const pct = Math.round((i.v / total) * 100);
    const svg = `<circle class="pie-slice" cx="90" cy="90" r="${r}" fill="none" stroke="${i.c}" stroke-width="20" stroke-dasharray="${len} ${c}" stroke-dashoffset="${-offset}" transform="rotate(-90 90 90)" data-tip="${i.n}: ${i.v} (${pct}%)" />`;
    offset += len;
    return svg;
  }).join('');

  box.innerHTML = `<svg width="180" height="180" viewBox="0 0 180 180">${circles}</svg><div class="pie-c"><span class="pie-lbl">PEOPLE</span><span class="pie-val">${total}</span></div>`;
}

function drawLine(box, pts) {
  const max = Math.max(...pts.map((p) => p.v), 10);
  const w = 320, h = 160, pad = 24;
  const coords = pts.map((p, idx) => ({
    x: pad + (idx * (w - pad * 2)) / (pts.length - 1),
    y: h - pad - (p.v / max) * (h - pad * 2),
    lbl: p.n,
    v: p.v
  }));

  const d = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const dots = coords.map((p) => `
    <circle class="chart-pt" cx="${p.x}" cy="${p.y}" r="5" fill="#174291" stroke="#fff" stroke-width="2" data-tip="${p.lbl}: ${p.v} students" />
    <text x="${p.x}" y="${h - 4}" text-anchor="middle" font-size="10" fill="#6b7280">${p.lbl}</text>
  `).join('');

  box.innerHTML = `<svg width="100%" height="180" viewBox="0 0 ${w} ${h}"><line x1="${pad}" y1="${h - pad}" x2="${w - pad}" y2="${h - pad}" stroke="#e5e7eb" /><path d="${d}" fill="none" stroke="#174291" stroke-width="3" stroke-linecap="round" />${dots}</svg>`;
}

document.addEventListener('DOMContentLoaded', () => {
  const user = JSON.parse(localStorage.getItem('teach_user') || 'null');
  if (!user || user.role !== 'admin') {
    window.location.href = 'admin-login.html';
    return;
  }

  document.getElementById('userName').textContent = user.name;
  const modePill = document.getElementById('modePill');
  let usingBackend = true;
  let editStudentId = null;
  let step = 1;
  let photoUrl = '';

  const state = { students: [], teachers: [], classes: [], subjects: [], timetable: [], admissions: [], attendance: [], fees: [], notices: [] };
  const titles = {
    overview: 'Overview', students: 'Students', admissions: 'Admissions', teachers: 'Staff Directory',
    classes: 'Classes', subjects: 'Subjects', timetable: 'Timetable', attendance: 'Attendance Logs', fees: 'School Fees', notices: 'Announcements'
  };

  // Mobile Drawer
  const sidebar = document.getElementById('sidebar');
  const sideDrop = document.getElementById('sideDrop');
  const closeDrawer = () => { sidebar.classList.remove('open'); sideDrop.classList.remove('open'); };
  document.getElementById('mobBtn').addEventListener('click', () => { sidebar.classList.add('open'); sideDrop.classList.add('open'); });
  sideDrop.addEventListener('click', closeDrawer);

  function switchTab(tab) {
    document.querySelectorAll('#sideNav .side-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tab}`));
    document.getElementById('pageTitle').textContent = titles[tab] || 'Overview';
    closeDrawer();
  }

  document.querySelectorAll('#sideNav .side-btn').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));
  document.querySelectorAll('[data-go]').forEach((el) => el.addEventListener('click', () => switchTab(el.dataset.go)));
  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('teach_token');
    localStorage.removeItem('teach_user');
    window.location.href = 'admin-login.html';
  });

  // ── 5-STEP ENROLL / EDIT MODAL ──
  const addModal = document.getElementById('addModal');
  function setStep(n) {
    step = n;
    document.querySelectorAll('#stepper .step').forEach((s) => {
      const idx = Number(s.dataset.step);
      s.classList.toggle('active', idx === n);
      s.classList.toggle('done', idx < n);
    });
    document.querySelectorAll('.step-panel').forEach((p) => p.classList.toggle('active', Number(p.dataset.panel) === n));
    document.getElementById('prevStepBtn').style.visibility = n === 1 ? 'hidden' : 'visible';
    document.getElementById('nextStepBtn').style.display = n < 5 ? 'inline-block' : 'none';
    document.getElementById('finishEnrollBtn').style.display = n === 5 ? 'inline-block' : 'none';
  }

  document.querySelectorAll('#stepper .step').forEach((s) => s.addEventListener('click', () => setStep(Number(s.dataset.step))));
  document.getElementById('prevStepBtn').addEventListener('click', () => step > 1 && setStep(step - 1));
  document.getElementById('nextStepBtn').addEventListener('click', () => step < 5 && setStep(step + 1));
  document.getElementById('closeAddModal').addEventListener('click', () => addModal.classList.remove('open'));

  document.getElementById('photoInp').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    photoUrl = URL.createObjectURL(file);
    document.getElementById('photoPreview').src = photoUrl;
    document.getElementById('photoPreview').style.display = 'block';
    document.getElementById('photoHint').style.display = 'none';
  });

  function openStudentModal(stu = null) {
    editStudentId = stu ? stu.id : null;
    document.getElementById('enrollModalTitle').textContent = stu ? 'Edit Student Profile' : 'Enroll Student';
    const parts = (stu?.name || '').split(' ');
    document.getElementById('newFName').value = parts[0] || '';
    document.getElementById('newLName').value = parts.slice(1).join(' ') || '';
    document.getElementById('newSDob').value = stu?.dob || '';
    document.getElementById('newSGender').value = stu?.gender || 'Male';
    document.getElementById('newSClass').value = stu?.className || 'Primary 5';
    document.getElementById('newSStatus').value = stu?.status || 'Active';
    document.getElementById('newSEmail').value = stu?.email || '';
    document.getElementById('newSPhone').value = stu?.phone || '';
    document.getElementById('newSGuard').value = stu?.guardian || '';
    document.getElementById('newSGPhone').value = stu?.guardianPhone || stu?.phone || '';
    document.getElementById('newSAddr').value = stu?.address || '';
    photoUrl = stu?.photo || '';
    document.getElementById('photoPreview').style.display = photoUrl ? 'block' : 'none';
    if (photoUrl) document.getElementById('photoPreview').src = photoUrl;
    document.getElementById('photoHint').style.display = photoUrl ? 'none' : 'block';
    setStep(1);
    addModal.classList.add('open');
  }

  document.getElementById('openAddStudentBtn').addEventListener('click', () => openStudentModal());

  document.getElementById('addStudentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fName = document.getElementById('newFName').value.trim();
    const lName = document.getElementById('newLName').value.trim();
    const payload = {
      name: `${fName} ${lName}`.trim(),
      dob: document.getElementById('newSDob').value,
      gender: document.getElementById('newSGender').value,
      className: document.getElementById('newSClass').value,
      status: document.getElementById('newSStatus').value,
      email: document.getElementById('newSEmail').value.trim(),
      phone: document.getElementById('newSPhone').value.trim(),
      guardian: document.getElementById('newSGuard').value.trim(),
      guardianPhone: document.getElementById('newSGPhone').value.trim(),
      address: document.getElementById('newSAddr').value.trim() || 'Accra, Ghana',
      photo: photoUrl
    };

    if (usingBackend) {
      if (editStudentId) await apiFetch(`/students/${editStudentId}`, { method: 'PUT', body: JSON.stringify(payload) });
      else await apiFetch('/students', { method: 'POST', body: JSON.stringify(payload) });
    } else {
      const list = [...state.students];
      if (editStudentId) {
        const i = list.findIndex((x) => x.id === editStudentId);
        if (i >= 0) list[i] = { ...list[i], ...payload };
      } else {
        list.unshift({ id: 'STU-' + String(list.length + 1).padStart(3, '0'), ...payload });
      }
      localStorage.setItem('teach_students', JSON.stringify(list));
    }
    addModal.classList.remove('open');
    loadAll();
  });

  // Grid vs List View
  const stuGrid = document.getElementById('stuGrid');
  const stuList = document.getElementById('stuList');
  document.getElementById('viewGridBtn').addEventListener('click', () => {
    document.getElementById('viewGridBtn').classList.add('active');
    document.getElementById('viewListBtn').classList.remove('active');
    stuGrid.style.display = 'grid';
    stuList.style.display = 'none';
  });
  document.getElementById('viewListBtn').addEventListener('click', () => {
    document.getElementById('viewListBtn').classList.add('active');
    document.getElementById('viewGridBtn').classList.remove('active');
    stuGrid.style.display = 'none';
    stuList.style.display = 'block';
  });

  function renderStudents() {
    const q = (document.getElementById('stuSearch').value || '').toLowerCase();
    const list = state.students.filter((s) => s.name.toLowerCase().includes(q) || s.className.toLowerCase().includes(q));
    document.getElementById('stuCount').textContent = list.length;

    stuGrid.innerHTML = list.map((s) => {
      const parts = s.name.split(' ');
      const init = `${parts[0]?.[0] || ''}${parts[1]?.[0] || ''}`.toUpperCase();
      const email = s.email || `${s.name.toLowerCase().replace(/\s+/g, '.')}@nextlevel.edu.gh`;
      return `
        <div class="stu-card">
          <div class="stu-top">
            ${s.photo ? `<img src="${s.photo}" class="stu-av" style="object-fit:cover;" alt="${init}" />` : `<div class="stu-av">${init}</div>`}
            <div><div class="stu-name">${s.name}</div><div class="stu-guard">${s.guardian}</div></div>
          </div>
          <div class="stu-badges">
            <span class="badge">${s.address || 'Accra, Ghana'}</span>
            <span class="badge ${s.status === 'Active' ? 'ok' : ''}">${s.status}</span>
            <span class="badge">${s.className}</span>
          </div>
          <div class="stu-date"><span>Admitted 6 Aug 2026</span></div>
          <div class="stu-foot">
            <span class="stu-mail" title="${email}">${email}</span>
            <div class="stu-acts">
              <button type="button" class="btn-id" data-idcard="${s.id}">ID</button>
              <button type="button" class="btn-prof" data-editstu="${s.id}">Profile</button>
              <button type="button" class="act-btn del" data-delstu="${s.id}">Delete</button>
            </div>
          </div>
        </div>`;
    }).join('');

    document.getElementById('studentsTbl').innerHTML = list.map((s) => `
      <tr>
        <td><strong>${s.id}</strong></td><td>${s.name}</td><td>${s.className}</td><td>${s.gender}</td>
        <td>${s.guardian}</td><td>${s.guardianPhone || s.phone}</td>
        <td style="display:flex;gap:0.4rem;"><button class="btn-prof" data-editstu="${s.id}">Edit</button><button class="act-btn del" data-delstu="${s.id}">Delete</button></td>
      </tr>`).join('');

    document.querySelectorAll('[data-editstu]').forEach((b) => b.addEventListener('click', () => {
      const stu = state.students.find((x) => x.id === b.dataset.editstu);
      if (stu) openStudentModal(stu);
    }));

    document.querySelectorAll('[data-delstu]').forEach((b) => b.addEventListener('click', async () => {
      if (usingBackend) await apiFetch(`/students/${b.dataset.delstu}`, { method: 'DELETE' });
      else localStorage.setItem('teach_students', JSON.stringify(state.students.filter((s) => s.id !== b.dataset.delstu)));
      loadAll();
    }));

    document.querySelectorAll('[data-idcard]').forEach((b) => b.addEventListener('click', () => {
      const s = state.students.find((x) => x.id === b.dataset.idcard);
      if (!s) return;
      const p = s.name.split(' ');
      const init = `${p[0]?.[0] || ''}${p[1]?.[0] || ''}`.toUpperCase();
      document.getElementById('idCardBody').innerHTML = `
        <div class="id-card">
          <div class="id-top"><img src="../images/school-logo.png" alt="Logo" /><div><div style="font-weight:800;font-size:0.9rem;">NEXTLEVEL EDUCATION COMPLEX</div><div style="font-size:0.72rem;color:#93c5fd;">STUDENT ID CARD</div></div></div>
          <div class="id-body"><div class="id-av">${init}</div><div style="font-size:0.85rem;line-height:1.6;"><div style="font-weight:800;font-size:1rem;">${s.name}</div><div><strong>ID:</strong> ${s.id}</div><div><strong>Class:</strong> ${s.className}</div><div><strong>Guardian:</strong> ${s.guardian}</div></div></div>
        </div>`;
      document.getElementById('idModal').classList.add('open');
    }));
  }

  document.getElementById('stuSearch').addEventListener('input', renderStudents);
  document.getElementById('stuSearchBtn').addEventListener('click', renderStudents);
  document.getElementById('closeIdModal').addEventListener('click', () => document.getElementById('idModal').classList.remove('open'));

  // ── SHARED SUB-MODAL FOR STAFF, CLASS, SUBJECT, TIMETABLE, ADMISSION, FEE, NOTICE ──
  const subModal = document.getElementById('subModal');
  const subForm = document.getElementById('subModalForm');
  let subAction = null;
  document.getElementById('closeSubModal').addEventListener('click', () => subModal.classList.remove('open'));

  function openSubModal(title, html, onSubmit) {
    document.getElementById('subModalTitle').textContent = title;
    subForm.innerHTML = `${html}<button type="submit" class="btn-add" style="padding:0.75rem;">Save</button>`;
    subAction = onSubmit;
    subModal.classList.add('open');
  }

  subForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (subAction) await subAction();
    subModal.classList.remove('open');
    loadAll();
  });

  // Add Buttons for All Sections
  document.getElementById('openAddAdmBtn').addEventListener('click', () => openSubModal('Walk-in Application', `
    <input id="f1" class="inp" placeholder="Student Full Name" required />
    <select id="f2" class="inp"><option>Crèche</option><option>Nursery</option><option>Kindergarten</option><option>Primary 1-3</option><option>Primary 4-6</option><option>JHS 1-3</option></select>
    <input id="f3" class="inp" placeholder="Guardian Name" required />
    <input id="f4" class="inp" placeholder="Phone Number" required />
  `, async () => {
    const p = { studentName: f1.value, grade: f2.value, guardianName: f3.value, phone: f4.value };
    if (usingBackend) await apiFetch('/admissions', { method: 'POST', body: JSON.stringify(p) });
    else { state.admissions.unshift({ id: 'APP-' + Date.now().toString().slice(-4), ...p, date: '2026-12-03', status: 'Pending' }); localStorage.setItem('teach_admissions', JSON.stringify(state.admissions)); }
  }));

  document.getElementById('openAddStaffBtn').addEventListener('click', () => openSubModal('Add Teaching Staff', `
    <input id="f1" class="inp" placeholder="Teacher Full Name" required />
    <input id="f2" class="inp" placeholder="Subject (e.g. Mathematics)" required />
    <input id="f3" class="inp" placeholder="Assigned Class (e.g. Primary 5)" required />
    <input id="f4" class="inp" placeholder="Phone Number" required />
  `, async () => {
    const p = { name: f1.value, subject: f2.value, className: f3.value, phone: f4.value };
    if (usingBackend) await apiFetch('/teachers', { method: 'POST', body: JSON.stringify(p) });
    else { state.teachers.unshift({ id: 'TCH-' + (state.teachers.length + 1), ...p, status: 'Active' }); localStorage.setItem('teach_teachers', JSON.stringify(state.teachers)); }
  }));

  document.getElementById('openAddClassBtn').addEventListener('click', () => openSubModal('Add Class', `
    <input id="f1" class="inp" placeholder="Class Name (e.g. Primary 6)" required />
    <select id="f2" class="inp"><option>Early Years</option><option>Primary</option><option>JHS</option></select>
    <input id="f3" class="inp" placeholder="Class Teacher" required />
    <input id="f4" type="number" class="inp" placeholder="Capacity (e.g. 35)" value="30" required />
  `, async () => {
    const p = { name: f1.value, level: f2.value, teacher: f3.value, capacity: Number(f4.value) };
    if (usingBackend) await apiFetch('/classes', { method: 'POST', body: JSON.stringify(p) });
    else { state.classes.push({ id: 'CLS-' + (state.classes.length + 1), ...p, enrolled: 0 }); localStorage.setItem('teach_classes', JSON.stringify(state.classes)); }
  }));

  document.getElementById('openAddSubBtn').addEventListener('click', () => openSubModal('Add Subject', `
    <input id="f1" class="inp" placeholder="Code (e.g. HIS-105)" required />
    <input id="f2" class="inp" placeholder="Subject Name" required />
    <input id="f3" class="inp" placeholder="Department (e.g. Humanities)" required />
    <input id="f4" class="inp" placeholder="Lead Teacher" required />
  `, async () => {
    const p = { code: f1.value, name: f2.value, department: f3.value, teacher: f4.value };
    if (usingBackend) await apiFetch('/subjects', { method: 'POST', body: JSON.stringify(p) });
    else { state.subjects.push({ id: 'SUB-' + (state.subjects.length + 1), ...p }); localStorage.setItem('teach_subjects', JSON.stringify(state.subjects)); }
  }));

  document.getElementById('openAddTtBtn').addEventListener('click', () => openSubModal('Add Timetable Slot', `
    <select id="f1" class="inp"><option>Crèche</option><option>Nursery</option><option>Kindergarten</option><option>Primary 5</option><option>JHS 1</option></select>
    <select id="f2" class="inp"><option>Monday</option><option>Tuesday</option><option>Wednesday</option><option>Thursday</option><option>Friday</option></select>
    <input id="f3" class="inp" placeholder="Time (e.g. 08:00 - 09:00)" required />
    <input id="f4" class="inp" placeholder="Subject" required />
    <input id="f5" class="inp" placeholder="Teacher" required />
  `, async () => {
    const p = { className: f1.value, day: f2.value, time: f3.value, subject: f4.value, teacher: f5.value };
    if (usingBackend) await apiFetch('/timetable', { method: 'POST', body: JSON.stringify(p) });
    else { state.timetable.push({ id: 'TT-' + (state.timetable.length + 1), ...p }); localStorage.setItem('teach_tt', JSON.stringify(state.timetable)); }
  }));

  document.getElementById('openAddFeeBtn').addEventListener('click', () => openSubModal('Record Fee Payment', `
    <input id="f1" class="inp" placeholder="Student Name" required />
    <input id="f2" class="inp" placeholder="Class (e.g. Primary 5)" required />
    <select id="f3" class="inp"><option>Term 1</option><option>Term 2</option><option>Term 3</option></select>
    <input id="f4" type="number" class="inp" placeholder="Amount (GHS)" required />
    <select id="f5" class="inp"><option>Paid</option><option>Pending</option></select>
  `, async () => {
    const p = { studentName: f1.value, className: f2.value, term: f3.value, amount: Number(f4.value), status: f5.value };
    if (usingBackend) await apiFetch('/fees', { method: 'POST', body: JSON.stringify(p) });
    else { state.fees.unshift({ id: 'PAY-' + Date.now().toString().slice(-3), ...p }); localStorage.setItem('teach_fees', JSON.stringify(state.fees)); }
  }));

  document.getElementById('openAddNoticeBtn').addEventListener('click', () => openSubModal('Publish Announcement', `
    <input id="f1" class="inp" placeholder="Announcement Title" required />
    <textarea id="f2" class="inp" rows="3" placeholder="Message details..." required></textarea>
    <select id="f3" class="inp"><option>All Users</option><option>All Parents</option><option>Students &amp; Staff</option></select>
  `, async () => {
    const p = { title: f1.value, body: f2.value, audience: f3.value };
    if (usingBackend) await apiFetch('/notices', { method: 'POST', body: JSON.stringify(p) });
    else { state.notices.unshift({ id: 'NOT-' + Date.now().toString().slice(-3), ...p, date: '2026-12-03', status: 'Published' }); localStorage.setItem('teach_notices', JSON.stringify(state.notices)); }
  }));

  // Render All Sections
  function renderSections() {
    // Admissions
    const aq = (document.getElementById('admSearch').value || '').toLowerCase();
    const af = document.getElementById('admFilter').value;
    const admList = state.admissions.filter((a) => (af === 'All' || a.status === af) && (a.studentName.toLowerCase().includes(aq) || a.guardianName.toLowerCase().includes(aq)));
    document.getElementById('admissionsTbl').innerHTML = admList.map((a) => `
      <tr>
        <td><strong>${a.id}</strong></td><td>${a.studentName}</td><td>${a.grade}</td><td>${a.guardianName}</td><td>${a.phone}</td><td>${a.date || '2026-12-03'}</td>
        <td><span class="tag ${a.status === 'Approved' ? 'ok' : a.status === 'Rejected' ? 'bad' : 'warn'}">${a.status}</span></td>
        <td style="display:flex;gap:0.35rem;">
          ${a.status === 'Pending' ? `<button class="act-btn ok" data-admst="Approved" data-id="${a.id}">Approve</button><button class="act-btn del" data-admst="Rejected" data-id="${a.id}">Reject</button>` : ''}
          <button class="act-btn del" data-del="admissions:${a.id}">Delete</button>
        </td>
      </tr>`).join('');

    // Staff
    const sq = (document.getElementById('staffSearch').value || '').toLowerCase();
    document.getElementById('teachersTbl').innerHTML = state.teachers.filter((t) => t.name.toLowerCase().includes(sq) || t.subject.toLowerCase().includes(sq)).map((t) => `
      <tr><td><strong>${t.id}</strong></td><td>${t.name}</td><td>${t.subject}</td><td>${t.className}</td><td>${t.phone}</td><td><span class="tag ok">${t.status}</span></td><td><button class="act-btn del" data-del="teachers:${t.id}">Delete</button></td></tr>
    `).join('');

    // Classes
    document.getElementById('classesTbl').innerHTML = state.classes.map((c) => `
      <tr><td><strong>${c.id}</strong></td><td>${c.name}</td><td>${c.level}</td><td>${c.teacher}</td><td>${c.enrolled} / ${c.capacity}</td><td><button class="act-btn del" data-del="classes:${c.id}">Delete</button></td></tr>
    `).join('');

    // Subjects
    document.getElementById('subjectsTbl').innerHTML = state.subjects.map((s) => `
      <tr><td><strong>${s.code}</strong></td><td>${s.name}</td><td>${s.department}</td><td>${s.teacher}</td><td><button class="act-btn del" data-del="subjects:${s.id}">Delete</button></td></tr>
    `).join('');

    // Timetable
    const tf = document.getElementById('ttFilter').value;
    document.getElementById('ttTbl').innerHTML = state.timetable.filter((t) => tf === 'All' || t.className === tf).map((t) => `
      <tr><td><strong>${t.className}</strong></td><td>${t.day}</td><td>${t.time}</td><td>${t.subject}</td><td>${t.teacher}</td><td><button class="act-btn del" data-del="timetable:${t.id}">Delete</button></td></tr>
    `).join('');

    // Attendance Logs (using all students so Admin can mark any student)
    const afCls = document.getElementById('attClassFilter').value;
    document.getElementById('attLogsTbl').innerHTML = state.students.filter((s) => afCls === 'All' || s.className === afCls).map((s) => {
      const rec = state.attendance.find((a) => a.studentId === s.id);
      const st = rec ? rec.status : 'Not Marked';
      return `
        <tr>
          <td><strong>${s.id}</strong></td><td>${s.name}</td><td>${s.className}</td>
          <td><span class="tag ${st === 'Present' ? 'ok' : st === 'Absent' ? 'bad' : 'warn'}">${st}</span></td>
          <td style="display:flex;gap:0.35rem;">
            <button class="act-btn ok" data-att="${s.id}:${s.name}:${s.className}:Present">Present</button>
            <button class="act-btn del" data-att="${s.id}:${s.name}:${s.className}:Absent">Absent</button>
          </td>
        </tr>`;
    }).join('');

    // Fees
    const paid = state.fees.filter((f) => f.status === 'Paid').reduce((sum, f) => sum + Number(f.amount), 0);
    const pend = state.fees.filter((f) => f.status !== 'Paid').reduce((sum, f) => sum + Number(f.amount), 0);
    document.getElementById('feePaidVal').textContent = paid.toLocaleString();
    document.getElementById('feePendVal').textContent = pend.toLocaleString();
    document.getElementById('feeCountVal').textContent = state.fees.length;
    document.getElementById('feesTbl').innerHTML = state.fees.map((f) => `
      <tr>
        <td><strong>${f.id}</strong></td><td>${f.studentName}</td><td>${f.className}</td><td>${f.term}</td><td>${Number(f.amount).toLocaleString()}</td>
        <td><span class="tag ${f.status === 'Paid' ? 'ok' : 'warn'}">${f.status}</span></td>
        <td>${f.status !== 'Paid' ? `<button class="act-btn ok" data-pay="${f.id}">Mark Paid</button>` : 'Receipt OK'}</td>
      </tr>`).join('');

    // Notices
    document.getElementById('noticesList').innerHTML = state.notices.map((n) => `
      <div class="task">
        <div class="task-info"><h4>${n.title} <span class="badge" style="margin-left:6px;">${n.audience}</span></h4><span>${n.body} (${n.date})</span></div>
        <button class="act-btn del" data-del="notices:${n.id}">Delete</button>
      </div>`).join('');

    // Bind actions
    document.querySelectorAll('[data-admst]').forEach((b) => b.addEventListener('click', async () => {
      const status = b.dataset.admst, id = b.dataset.id;
      if (usingBackend) await apiFetch(`/admissions/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      else localStorage.setItem('teach_admissions', JSON.stringify(state.admissions.map((a) => (a.id === id ? { ...a, status } : a))));
      loadAll();
    }));

    document.querySelectorAll('[data-pay]').forEach((b) => b.addEventListener('click', async () => {
      if (usingBackend) await apiFetch(`/fees/${b.dataset.pay}`, { method: 'PATCH', body: JSON.stringify({ status: 'Paid' }) });
      else localStorage.setItem('teach_fees', JSON.stringify(state.fees.map((f) => (f.id === b.dataset.pay ? { ...f, status: 'Paid' } : f))));
      loadAll();
    }));

    document.querySelectorAll('[data-att]').forEach((b) => b.addEventListener('click', async () => {
      const [studentId, studentName, className, status] = b.dataset.att.split(':');
      if (usingBackend) await apiFetch('/attendance', { method: 'POST', body: JSON.stringify({ studentId, studentName, className, status }) });
      else {
        const i = state.attendance.findIndex((a) => a.studentId === studentId);
        if (i >= 0) state.attendance[i].status = status; else state.attendance.push({ studentId, studentName, className, status });
        localStorage.setItem('teach_att', JSON.stringify(state.attendance));
      }
      loadAll();
    }));

    document.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
      const [col, id] = b.dataset.del.split(':');
      if (usingBackend) await apiFetch(`/${col}/${id}`, { method: 'DELETE' });
      else localStorage.setItem(`teach_${col}`, JSON.stringify(state[col].filter((x) => x.id !== id)));
      loadAll();
    }));
  }

  ['admSearch', 'admFilter', 'staffSearch', 'ttFilter', 'attClassFilter'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderSections);
    document.getElementById(id).addEventListener('change', renderSections);
  });

  async function loadAll() {
    try {
      const [sR, tR, cR, subR, ttR, aR, attR, fR, nR] = await Promise.all([
        apiFetch('/students'), apiFetch('/teachers'), apiFetch('/classes'),
        apiFetch('/subjects'), apiFetch('/timetable'), apiFetch('/admissions'),
        apiFetch('/attendance'), apiFetch('/fees'), apiFetch('/notices')
      ]);
      state.students = sR.students; state.teachers = tR.teachers; state.classes = cR.classes;
      state.subjects = subR.subjects; state.timetable = ttR.timetable; state.admissions = aR.admissions;
      state.attendance = attR.attendance; state.fees = fR.fees; state.notices = nR.notices;
      usingBackend = true; modePill.textContent = 'Backend: Connected'; modePill.classList.remove('demo');
    } catch {
      usingBackend = false; modePill.textContent = 'Demo Mode'; modePill.classList.add('demo');
      state.students = JSON.parse(localStorage.getItem('teach_students') || 'null') || [...DEMO_DB.students];
      state.teachers = JSON.parse(localStorage.getItem('teach_teachers') || 'null') || [...DEMO_DB.teachers];
      state.classes = JSON.parse(localStorage.getItem('teach_classes') || 'null') || [...DEMO_DB.classes];
      state.subjects = JSON.parse(localStorage.getItem('teach_subjects') || 'null') || [...DEMO_DB.subjects];
      state.timetable = JSON.parse(localStorage.getItem('teach_tt') || 'null') || [...DEMO_DB.timetable];
      state.admissions = JSON.parse(localStorage.getItem('teach_admissions') || 'null') || [...DEMO_DB.admissions];
      state.attendance = JSON.parse(localStorage.getItem('teach_att') || 'null') || [...DEMO_DB.attendance];
      state.fees = JSON.parse(localStorage.getItem('teach_fees') || 'null') || [...DEMO_DB.fees];
      state.notices = JSON.parse(localStorage.getItem('teach_notices') || 'null') || [...DEMO_DB.notices];
    }

    const pendingAdm = state.admissions.filter((a) => a.status === 'Pending').length;
    const presentCount = state.attendance.filter((a) => a.status === 'Present').length;

    document.getElementById('mStudents').textContent = state.students.length;
    document.getElementById('mStudentsSub').textContent = `${state.students.length} active accounts`;
    document.getElementById('mTeachers').textContent = state.teachers.length;
    document.getElementById('mClasses').textContent = state.classes.length;
    document.getElementById('mAdmissions').textContent = pendingAdm;
    document.getElementById('mSubjects').textContent = state.subjects.length;
    document.getElementById('mTimetable').textContent = state.timetable.length;
    document.getElementById('mPresent').textContent = presentCount;
    document.getElementById('mNotices').textContent = state.notices.length;
    document.getElementById('wkAtt').textContent = state.attendance.length;
    document.getElementById('wkLessons').textContent = state.timetable.length;
    document.getElementById('wkAdm').textContent = pendingAdm;

    drawPie(document.getElementById('pieBox'), [
      { n: 'Students', v: state.students.length, c: '#174291' },
      { n: 'Teachers', v: state.teachers.length, c: '#1a56db' },
      { n: 'Guardians', v: state.students.length, c: '#60a5fa' }
    ]);
    drawLine(document.getElementById('lineBox'), [
      { n: 'Jul', v: 42 }, { n: 'Aug', v: 58 }, { n: 'Sep', v: 76 }, { n: 'Oct', v: 94 }, { n: 'Nov', v: 112 }, { n: 'Dec', v: 124 }
    ]);
    document.getElementById('classBars').innerHTML = state.classes.map((c) => {
      const pct = Math.round((c.enrolled / (c.capacity || 30)) * 100);
      return `<div class="bar-row" data-tip="${c.name}: ${c.enrolled}/${c.capacity} (${pct}%)"><div class="bar-info"><span>${c.name}</span><span>${c.enrolled}/${c.capacity}</span></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:#1a56db;"></div></div></div>`;
    }).join('');

    renderStudents();
    renderSections();
    bindTooltips();
  }

  loadAll();
});
