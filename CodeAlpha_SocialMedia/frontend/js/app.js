function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const page = document.getElementById(`page-${name}`);
  if (page) page.classList.add('active');

  if (name === 'feed') loadFeed();
  if (name === 'explore') loadExplore();
  if (name === 'profile') loadProfile();
}

window.onload = () => {
  const token = localStorage.getItem('token');
  if (token) {
    document.getElementById('navbar').style.display = 'flex';
    showPage('feed');
  }
};