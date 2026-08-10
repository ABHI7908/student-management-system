// js/app.js
// -----------------------------------------------------------------------
// PRESENTATION LAYER - shared frontend logic
// -----------------------------------------------------------------------
// Rule: this is the ONLY JS file the frontend uses. Every page includes
// it via <script src="js/app.js"></script>. On load, it detects which
// page it's on (by checking for a page-specific element) and runs the
// matching init function. Keeping one file makes it trivial to deploy
// as a static site (S3 + CloudFront) later - no bundler needed.

// Choose backend base URL: allow override by window.API_BASE_URL or meta tag.
const apiMeta = document.querySelector('meta[name="api-base-url"]')?.content;
const BASE_URL = window.API_BASE_URL || apiMeta ||
  ((window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5000/api'
    : '/api');

// ---- Generic API helper ------------------------------------------------
async function apiRequest(path, method = 'GET', body = null) {
  const options = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) options.body = JSON.stringify(body);

  try {
    const response = await fetch(`${BASE_URL}${path}`, options);
    let data = null;
    try { data = await response.json(); } catch (e) { /* non-json response */ }

    if (!response.ok) {
      const err = (data && data.error) ? data : { error: response.statusText || 'Request failed' };
      throw { status: response.status, ...err };
    }
    return data;
  } catch (err) {
    console.error('apiRequest error', err);
    if (err instanceof Error) throw { error: err.message };
    throw err;
  }
}

// ---- Simple session helpers ---------------------------------------------
function requireLogin() {
  if (!sessionStorage.getItem('username')) window.location.href = 'index.html';
}
function logout() {
  sessionStorage.removeItem('username');
  window.location.href = 'index.html';
}
function showWelcome() {
  const el = document.getElementById('welcome');
  if (el) el.textContent = 'Welcome, ' + sessionStorage.getItem('username');
}

// ---- Page: index.html (Login) -------------------------------------------
function initLoginPage() {
  const passwordInput = document.getElementById('password');

  window.handleLogin = async function () {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const msg = document.getElementById('msg');
    msg.textContent = 'Logging in...';
    console.log('Attempt login', { username });
    try {
      const result = await apiRequest('/login', 'POST', { username, password });
      sessionStorage.setItem('username', result.username);
      window.location.href = 'dashboard.html';
    } catch (err) {
      console.error('Login error', err);
      msg.textContent = (err && err.error) ? err.error : 'Login failed. Please try again.';
    }
  };

  if (passwordInput) {
    passwordInput.addEventListener('keyup', (e) => { if (e.key === 'Enter') window.handleLogin(); });
  }

  const loginBtn = document.getElementById('loginBtn');
  if (loginBtn) loginBtn.addEventListener('click', window.handleLogin);
}

// ---- Page: dashboard.html -------------------------------------------------
function initDashboardPage() {
  requireLogin();
  showWelcome();

  async function loadDashboard() {
    try {
      const data = await apiRequest('/dashboard');
      document.getElementById('total').textContent = data.total;
      document.getElementById('active').textContent = data.active;
      document.getElementById('inactive').textContent = data.inactive;
    } catch (err) {
      alert('Could not load dashboard. Is the backend server running?');
    }
  }
  loadDashboard();
}

// ---- Page: students.html (view / search / delete) -------------------------
function initStudentsPage() {
  requireLogin();
  showWelcome();

  function renderRows(students) {
    const tbody = document.getElementById('studentTableBody');
    tbody.innerHTML = '';
    if (students.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#888;">No students found</td></tr>';
      return;
    }
    students.forEach(s => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${s.student_code}</td>
        <td>${s.first_name} ${s.last_name}</td>
        <td>${s.course}</td>
        <td>${s.year || '-'}</td>
        <td>${s.status}</td>
        <td class="actions">
          <button onclick="window.location.href='edit-student.html?id=${s.id}'">Edit</button>
          <button class="btn-danger" onclick="deleteStudent(${s.id}, '${s.first_name} ${s.last_name}')">Delete</button>
        </td>`;
      tbody.appendChild(row);
    });
  }

  window.loadStudents = async function () {
    document.getElementById('searchInput').value = '';
    try {
      renderRows(await apiRequest('/students'));
    } catch (err) {
      alert('Could not load students. Is the backend server running?');
    }
  };

  window.doSearch = async function () {
    const term = document.getElementById('searchInput').value.trim();
    if (!term) { window.loadStudents(); return; }
    try {
      const [byName, byId, byCourse] = await Promise.all([
        apiRequest(`/students/search?name=${encodeURIComponent(term)}`),
        apiRequest(`/students/search?id=${encodeURIComponent(term)}`),
        apiRequest(`/students/search?course=${encodeURIComponent(term)}`)
      ]);
      const merged = [...byName, ...byId, ...byCourse];
      const unique = Array.from(new Map(merged.map(s => [s.id, s])).values());
      renderRows(unique);
    } catch (err) {
      alert('Search failed.');
    }
  };

  window.deleteStudent = async function (id, name) {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;
    try {
      await apiRequest(`/students/${id}`, 'DELETE');
      window.loadStudents();
    } catch (err) {
      alert('Could not delete student.');
    }
  };

  document.getElementById('searchInput').addEventListener('keyup', (e) => {
    if (e.key === 'Enter') window.doSearch();
  });

  window.loadStudents();
}

// ---- Page: add-student.html ------------------------------------------------
function initAddStudentPage() {
  requireLogin();
  showWelcome();

  window.saveStudent = async function () {
    const msg = document.getElementById('msg');
    msg.textContent = '';
    const payload = {
      student_code: document.getElementById('student_code').value.trim(),
      first_name: document.getElementById('first_name').value.trim(),
      last_name: document.getElementById('last_name').value.trim(),
      gender: document.getElementById('gender').value,
      dob: document.getElementById('dob').value,
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      address: document.getElementById('address').value.trim(),
      course: document.getElementById('course').value.trim(),
      year: parseInt(document.getElementById('year').value),
      status: document.getElementById('status').value
    };
    try {
      await apiRequest('/students', 'POST', payload);
      window.location.href = 'students.html';
    } catch (err) {
      msg.textContent = (err.errors && err.errors.join(' ')) || 'Could not save student.';
    }
  };
}

// ---- Page: edit-student.html -----------------------------------------------
function initEditStudentPage() {
  requireLogin();
  showWelcome();

  const params = new URLSearchParams(window.location.search);
  const studentId = params.get('id');

  async function loadStudent() {
    try {
      const s = await apiRequest(`/students/${studentId}`);
      document.getElementById('student_code').value = s.student_code;
      document.getElementById('full_name').value = `${s.first_name} ${s.last_name}`;
      document.getElementById('phone').value = s.phone || '';
      document.getElementById('address').value = s.address || '';
      document.getElementById('course').value = s.course || '';
      document.getElementById('year').value = s.year || 1;
      document.getElementById('status').value = s.status || 'Active';
    } catch (err) {
      document.getElementById('msg').textContent = 'Could not load student.';
    }
  }

  window.updateStudent = async function () {
    const msg = document.getElementById('msg');
    msg.textContent = '';
    const payload = {
      phone: document.getElementById('phone').value.trim(),
      address: document.getElementById('address').value.trim(),
      course: document.getElementById('course').value.trim(),
      year: parseInt(document.getElementById('year').value),
      status: document.getElementById('status').value
    };
    try {
      await apiRequest(`/students/${studentId}`, 'PUT', payload);
      window.location.href = 'students.html';
    } catch (err) {
      msg.textContent = (err.errors && err.errors.join(' ')) || 'Could not update student.';
    }
  };

  loadStudent();
}

// ---- Router: detect current page by a unique element and initialize -------
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('loginForm')) initLoginPage();
  else if (document.getElementById('dashboardPage')) initDashboardPage();
  else if (document.getElementById('studentsPage')) initStudentsPage();
  else if (document.getElementById('addStudentPage')) initAddStudentPage();
  else if (document.getElementById('editStudentPage')) initEditStudentPage();
});
