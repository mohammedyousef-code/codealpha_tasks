async function loadFeed() {
  const content = document.getElementById('feed-content');
  content.innerHTML = '<p class="loading">Loading...</p>';
  try {
    const posts = await apiCall('/posts/feed');
    if (posts.length === 0) {
      content.innerHTML = '<p class="empty">No posts yet. Follow someone or explore!</p>';
    } else {
      content.innerHTML = posts.map(p => renderPost(p)).join('');
    }
    loadSuggestions();
  } catch (err) {
    content.innerHTML = `<p>Error: ${err.message}</p>`;
  }
}

async function loadExplore() {
  const content = document.getElementById('explore-content');
  content.innerHTML = '<p class="loading">Loading...</p>';
  try {
    const posts = await apiCall('/posts/explore');
    content.innerHTML = posts.map(p => renderPost(p)).join('');
  } catch (err) {
    content.innerHTML = `<p>Error: ${err.message}</p>`;
  }
}

async function loadSuggestions() {
  const sidebar = document.getElementById('sidebar-suggestions');
  try {
    const users = await apiCall('/users/search/query?q=a');
    const user = getUser();
    const filtered = users.filter(u => u.id !== user.id).slice(0, 5);
    if (filtered.length === 0) { sidebar.innerHTML = ''; return; }
    sidebar.innerHTML = `
      <div class="suggestions">
        <h4>People to follow</h4>
        ${filtered.map(u => `
          <div class="suggestion-item" onclick="viewUserProfile('${u.username}')">
            <img src="${u.avatar || 'https://i.pravatar.cc/40'}" />
            <div>
              <strong>${u.name}</strong>
              <span>@${u.username}</span>
            </div>
          </div>`).join('')}
      </div>`;
  } catch {}
}