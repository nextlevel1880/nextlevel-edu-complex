// TEACHER-DASH.JS — Interactive Charts, My Students Grid, Attendance & Results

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

  box.innerHTML = `
    <svg width="180" height="180" viewBox="0 0 180 180">${circles}</svg>
    <div class="pie-c"><span class="pie-lbl">PEOPLE</span><span class="pie-val">${total}</span></div>
  `;
}

function drawLine(box, pts) {
  const max = Math.max(...pts.map((p) => p.v), 10);
  const w = 320;
  const h = 160;
  const pad = 24;
  const coords = pts.map((p, idx) => {
    const x = pad + (idx * (w - pad * 2)) / (pts.length - 1);
    const y = h - pad - (p.v / max) * (h - pad * 2);
    return { x, y, lbl: p.n, v: p.v };
  });

  const d = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const dots = coords.map((p) => `
    <circle class="chart-pt" cx="${p.x}" cy="${p.y}" r="5" fill="#f59e0b" stroke="#fff" stroke-width="2" data-tip="${p.lbl}: ${p.v}% attendance" />
    <text x="${p.x}" y="${h - 4}" text-anchor="middle" font-size="10" fill="#6b7280">${p.lbl}</text>
  `).join('');

  box.innerHTML = `
    <svg width="100%" height="180" viewBox="0 0 ${w} ${h}">
      <line x1="${pad}" y1="${h - pad}" x2="${w - pad}" y2="${h - pad}" stroke="#e5e7eb" />
      <path d="${d}" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      ${dots}
    </svg>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  const user = JSON.parse(localStorage.getItem('teach_user') || 'null');
  if (!user || user.role !== 'teacher') {
    window.location.href = 'teacher-login.html';
    return;
  }

  document.getElementById('userName').textContent = user.name;
  const modePill = document.getElementById('modePill');
  let usingBackend = true;

  const titles = {
    overview: 'Overview',
    students: 'My Students',
    timetable: 'My Timetable',
    results: 'Term Reports',
    attendance: 'Attendance Logs'
  };

  // Mobile Drawer
  const sidebar = document.getElementById('sidebar');
  const sideDrop = document.getElementById('sideDrop');
  const closeDrawer = () => {
    if (sidebar) sidebar.classList.remove('open');
    if (sideDrop) sideDrop.classList.remove('open');
  };
  const mobBtn = document.getElementById('mobBtn');
  if (mobBtn) mobBtn.addEventListener('click', () => { sidebar.classList.add('open'); sideDrop.classList.add('open'); });
  if (sideDrop) sideDrop.addEventListener('click', closeDrawer);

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
    window.location.href = 'teacher-login.html';
  });

  async function loadTeacherData() {
    let students = [], attendance = [], results = [];

    try {
      const [sRes, aRes, rRes] = await Promise.all([
        apiFetch('/students'),
        apiFetch('/attendance'),
        apiFetch('/results')
      ]);
      students = sRes.students;
      attendance = aRes.attendance;
      results = rRes.results;
      usingBackend = true;
      modePill.textContent = 'Backend: Connected';
      modePill.classList.remove('demo');
    } catch {
      usingBackend = false;
      modePill.textContent = 'Demo Mode';
      modePill.classList.add('demo');
      students = DEMO_DB.students;
      attendance = JSON.parse(localStorage.getItem('teach_att') || 'null') || DEMO_DB.attendance;
      results = JSON.parse(localStorage.getItem('teach_res') || 'null') || DEMO_DB.results;
    }

    document.getElementById('tStudents').textContent = students.length;
    document.getElementById('tPresent').textContent = attendance.filter((a) => a.status === 'Present').length;
    document.getElementById('tReports').textContent = results.length;
    document.getElementById('tScripts').textContent = results.length;

    drawPie(document.getElementById('tPieBox'), [
      { n: 'Students', v: students.length, c: '#f59e0b' },
      { n: 'Guardians', v: students.length, c: '#1a56db' },
      { n: 'Colleagues', v: 4, c: '#60a5fa' }
    ]);

    drawLine(document.getElementById('tLineBox'), [
      { n: 'Mon', v: 88 },
      { n: 'Tue', v: 92 },
      { n: 'Wed', v: 90 },
      { n: 'Thu', v: 95 },
      { n: 'Fri', v: 94 }
    ]);

    // My Students Grid Cards
    document.getElementById('tStuGrid').innerHTML = students.map((s) => {
      const parts = s.name.split(' ');
      const init = `${parts[0]?.[0] || ''}${parts[1]?.[0] || ''}`.toUpperCase();
      return `
        <div class="stu-card">
          <div class="stu-top">
            <div class="stu-av">${init}</div>
            <div>
              <div class="stu-name">${s.name}</div>
              <div class="stu-guard">${s.guardian}</div>
            </div>
          </div>
          <div class="stu-badges">
            <span class="badge ok">${s.status}</span>
            <span class="badge">${s.className}</span>
            <span class="badge">${s.phone}</span>
          </div>
        </div>
      `;
    }).join('');

    document.getElementById('attTbl').innerHTML = students.map((s) => {
      const rec = attendance.find((a) => a.studentId === s.id);
      const status = rec ? rec.status : 'Not Marked';
      const cls = status === 'Present' ? 'ok' : status === 'Absent' ? 'bad' : 'warn';
      return `
        <tr>
          <td><strong>${s.id}</strong></td><td>${s.name}</td><td>${s.className}</td>
          <td><span class="tag ${cls}">${status}</span></td>
          <td style="display:flex;gap:0.4rem;">
            <button class="act-btn ok" data-att="${s.id}" data-name="${s.name}" data-cls="${s.className}" data-st="Present">Present</button>
            <button class="act-btn del" data-att="${s.id}" data-name="${s.name}" data-cls="${s.className}" data-st="Absent">Absent</button>
          </td>
        </tr>
      `;
    }).join('');

    document.getElementById('resTbl').innerHTML = students.map((s) => {
      const r = results.find((x) => x.studentId === s.id) || { classScore: 0, examScore: 0, total: 0, grade: '-' };
      return `
        <tr>
          <td><strong>${s.id}</strong></td>
          <td>${s.name}</td>
          <td><input type="number" min="0" max="30" class="score-inp" id="cs-${s.id}" value="${r.classScore}" /></td>
          <td><input type="number" min="0" max="70" class="score-inp" id="es-${s.id}" value="${r.examScore}" /></td>
          <td><strong>${r.total}</strong></td>
          <td><span class="tag ok">${r.grade}</span></td>
          <td><button class="act-btn ok" data-save="${s.id}" data-name="${s.name}">Save</button></td>
        </tr>
      `;
    }).join('');

    document.querySelectorAll('[data-att]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const payload = {
          studentId: btn.dataset.att,
          studentName: btn.dataset.name,
          className: btn.dataset.cls,
          status: btn.dataset.st
        };
        if (usingBackend) {
          await apiFetch('/attendance', { method: 'POST', body: JSON.stringify(payload) });
        } else {
          const list = JSON.parse(localStorage.getItem('teach_att') || 'null') || [...DEMO_DB.attendance];
          const idx = list.findIndex((a) => a.studentId === payload.studentId);
          if (idx >= 0) list[idx].status = payload.status;
          else list.push(payload);
          localStorage.setItem('teach_att', JSON.stringify(list));
        }
        loadTeacherData();
      });
    });

    document.querySelectorAll('[data-save]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.save;
        const cScore = Number(document.getElementById(`cs-${id}`).value) || 0;
        const eScore = Number(document.getElementById(`es-${id}`).value) || 0;
        const total = cScore + eScore;
        const grade = total >= 80 ? 'A' : total >= 70 ? 'B' : total >= 60 ? 'C' : total >= 50 ? 'D' : 'F';

        if (usingBackend) {
          await apiFetch('/results', {
            method: 'POST',
            body: JSON.stringify({ studentId: id, studentName: btn.dataset.name, subject: 'Mathematics', classScore: cScore, examScore: eScore })
          });
        } else {
          const list = JSON.parse(localStorage.getItem('teach_res') || 'null') || [...DEMO_DB.results];
          const idx = list.findIndex((r) => r.studentId === id);
          const rec = { studentId: id, studentName: btn.dataset.name, subject: 'Mathematics', classScore: cScore, examScore: eScore, total, grade };
          if (idx >= 0) list[idx] = rec;
          else list.push(rec);
          localStorage.setItem('teach_res', JSON.stringify(list));
        }
        loadTeacherData();
      });
    });

    bindTooltips();
  }

  loadTeacherData();
});
