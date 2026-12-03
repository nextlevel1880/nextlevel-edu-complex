// LOGIN.JS — Shared login logic for Admin & Teacher login pages

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const errBox = document.getElementById('errBox');
  if (!form) return;

  const role = form.dataset.role;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.classList.remove('show');

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('pass').value;

    try {
      // Try real Express backend first
      const res = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, role })
      });

      localStorage.setItem('teach_token', res.token);
      localStorage.setItem('teach_user', JSON.stringify(res.user));
      localStorage.setItem('teach_mode', 'backend');
      window.location.href = role === 'admin' ? '/pages/admin-dashboard.html' : '/pages/teacher-dashboard.html';
    } catch (err) {
      // Fallback to Demo Mode if backend server is not running
      const isNetworkErr = err.name === 'AbortError' || err.message === 'Failed to fetch';
      if (isNetworkErr && password === 'password123' && email.toLowerCase().includes(role)) {
        const demoUser = {
          id: role === 'admin' ? 1 : 2,
          name: role === 'admin' ? 'Dr. Kwame Mensah' : 'Mr. Emmanuel Osei',
          email,
          role
        };
        localStorage.setItem('teach_token', `teaching-token:${role}:${demoUser.id}`);
        localStorage.setItem('teach_user', JSON.stringify(demoUser));
        localStorage.setItem('teach_mode', 'demo');
        window.location.href = role === 'admin' ? '/pages/admin-dashboard.html' : '/pages/teacher-dashboard.html';
      } else {
        errBox.textContent = isNetworkErr
          ? 'Cannot reach backend server (port 5000). Check your email/password or start TEACHING/backend.'
          : (err.message || 'Invalid email or password.');
        errBox.classList.add('show');
      }
    }
  });
});
