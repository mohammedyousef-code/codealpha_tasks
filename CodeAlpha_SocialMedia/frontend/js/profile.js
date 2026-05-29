async function loadProfile() {
  const content = document.getElementById('profile-content');
  content.innerHTML = '<p class="loading">Loading...</p>';
  try {
    const user = getUser();
    const data = await apiCall(`/users/${user.username}`);
    const posts = await apiCall(`/users/${user.username}/posts`);
    content.innerHTML = renderProfilePage(data, posts, true);
  } catch (err) {
    content.innerHTML = `<p>Error: ${err.message}</p>`;
  }
}

async function viewUserProfile(username) {
  document.getElementById('search-input').value = '';
  document.getElementById('search-results').style.display = 'none';
  showPage('user');
  const content = document.getElementById('user-content');
  content.innerHTML = '<p class="loading">Loading...</p>';
  try {
    const data = await apiCall(`/users/${username}`);
    const posts = await apiCall(`/users/${username}/posts`);
    const me = getUser();
    const isMe = me && me.id === data.id;
    content.innerHTML = renderProfilePage(data, posts, isMe);
  } catch (err) {
    content.innerHTML = `<p>Error: ${err.message}</p>`;
  }
}

function renderProfilePage(data, posts, isMe) {
  const avatar = data.avatar || 'https://i.pravatar.cc/100';
  return `
    <div class="profile-header">
      <img src="${avatar}" class="profile-avatar"/>
      <div class="profile-info">
        <h2>${data.name}</h2>
        <span class="username">@${data.username}</span>
        <p class="bio">${data.bio || 'No bio yet.'}</p>
        <div class="profile-stats">
          <span><strong>${data.posts_count}</strong> Posts</span>
          <span><strong>${data.followers_count}</strong> Followers</span>
          <span><strong>${data.following_count}</strong> Following</span>
        </div>
        ${!isMe ? `
          <button class="follow-btn ${data.is_following ? 'following' : ''}"
            onclick="toggleFollow(${data.id}, this)">
            ${data.is_following ? 'Unfollow' : 'Follow'}
          </button>` : ''}
      </div>
    </div>
    <div class="profile-posts">
      <h3>Posts</h3>
      ${posts.length === 0 ? '<p class="empty">No posts yet.</p>' : posts.map(p => renderPost(p)).join('')}
    </div>`;
}

async function toggleFollow(userId, btn) {
  try {
    const data = await apiCall(`/users/${userId}/follow`, 'POST');
    btn.textContent = data.following ? 'Unfollow' : 'Follow';
    btn.classList.toggle('following', data.following);
  } catch (err) {
    alert(err.message);
  }
}