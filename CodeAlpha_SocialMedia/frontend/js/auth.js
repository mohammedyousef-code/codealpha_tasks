function getUser() {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
}

function switchTab(tab) {
  document.getElementById('tab-login').style.display = tab === 'login' ? 'block' : 'none';
  document.getElementById('tab-register').style.display = tab === 'register' ? 'block' : 'none';
  document.querySelectorAll('.tab-btn').forEach((b, i) => {
    b.classList.toggle('active', (i === 0 && tab === 'login') || (i === 1 && tab === 'register'));
  });
}

async function login() {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  try {
    const data = await apiCall('/auth/login', 'POST', { email, password }, false);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    document.getElementById('navbar').style.display = 'flex';
    showPage('feed');
  } catch (err) {
    document.getElementById('login-msg').textContent = err.message;
  }
}

async function register() {
  const name = document.getElementById('reg-name').value;
  const username = document.getElementById('reg-username').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;
  try {
    await apiCall('/auth/register', 'POST', { name, username, email, password }, false);
    document.getElementById('reg-msg').textContent = 'Registered! Please login.';
    switchTab('login');
  } catch (err) {
    document.getElementById('reg-msg').textContent = err.message;
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  document.getElementById('navbar').style.display = 'none';
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-auth').classList.add('active');
}

async function searchUsers() {
  const q = document.getElementById('search-input').value;
  const dropdown = document.getElementById('search-results');
  if (q.length < 2) { dropdown.innerHTML = ''; dropdown.style.display = 'none'; return; }
  try {
    const users = await apiCall(`/users/search/query?q=${q}`);
    if (users.length === 0) { dropdown.style.display = 'none'; return; }
    dropdown.style.display = 'block';
    dropdown.innerHTML = users.map(u => `
      <div class="search-item" onclick="viewUserProfile('${u.username}')">
        <img src="${u.avatar || 'https://i.pravatar.cc/40'}" />
        <div>
          <strong>${u.name}</strong>
          <span>@${u.username}</span>
        </div>
      </div>`).join('');
  } catch { dropdown.style.display = 'none'; }
}