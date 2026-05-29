function renderPost(p, detailed = false) {
  const user = getUser();
  const isOwner = user && user.id === p.user_id;
  const avatar = p.avatar || 'https://i.pravatar.cc/40';
  const date = new Date(p.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return `
    <div class="post-card" id="post-${p.id}">
      <div class="post-header">
        <img src="${avatar}" onclick="viewUserProfile('${p.username}')" class="avatar"/>
        <div>
          <strong onclick="viewUserProfile('${p.username}')">${p.name}</strong>
          <span class="username">@${p.username}</span>
          <span class="date">${date}</span>
        </div>
        ${isOwner ? `<button class="delete-btn" onclick="deletePost(${p.id})">Delete</button>` : ''}
      </div>
      <p class="post-content">${p.content}</p>
      ${p.image_url ? `<img src="${p.image_url}" class="post-image"/>` : ''}
      <div class="post-footer">
        <button class="like-btn ${p.liked > 0 ? 'liked' : ''}" onclick="toggleLike(${p.id})">
          ${p.liked > 0 ? '♥' : '♡'} <span id="likes-${p.id}">${p.likes_count}</span>
        </button>
        <button class="comment-btn" onclick="toggleComments(${p.id})">
          💬 <span>${p.comments_count}</span>
        </button>
      </div>
      <div id="comments-${p.id}" class="comments-section" style="display:none">
        <div id="comments-list-${p.id}"></div>
        <div class="comment-input">
          <input type="text" id="comment-input-${p.id}" placeholder="Write a comment..."/>
          <button onclick="addComment(${p.id})">Send</button>
        </div>
      </div>
    </div>`;
}

async function createPost() {
  const content = document.getElementById('post-content').value;
  const image_url = document.getElementById('post-image').value;
  if (!content.trim()) return;
  try {
    await apiCall('/posts', 'POST', { content, image_url });
    document.getElementById('post-content').value = '';
    document.getElementById('post-image').value = '';
    loadFeed();
  } catch (err) {
    alert(err.message);
  }
}

async function deletePost(postId) {
  if (!confirm('Delete this post?')) return;
  try {
    await apiCall(`/posts/${postId}`, 'DELETE');
    document.getElementById(`post-${postId}`).remove();
  } catch (err) {
    alert(err.message);
  }
}

async function toggleLike(postId) {
  try {
    const data = await apiCall(`/likes/${postId}`, 'POST');
    const btn = document.querySelector(`#post-${postId} .like-btn`);
    btn.classList.toggle('liked', data.liked);
    btn.innerHTML = `${data.liked ? '♥' : '♡'} <span id="likes-${postId}">${data.likes_count}</span>`;
  } catch (err) {
    alert(err.message);
  }
}

async function toggleComments(postId) {
  const section = document.getElementById(`comments-${postId}`);
  const isVisible = section.style.display !== 'none';
  section.style.display = isVisible ? 'none' : 'block';
  if (!isVisible) await loadComments(postId);
}

async function loadComments(postId) {
  try {
    const comments = await apiCall(`/comments/${postId}`);
    const list = document.getElementById(`comments-list-${postId}`);
    if (comments.length === 0) {
      list.innerHTML = '<p class="no-comments">No comments yet.</p>';
      return;
    }
    const user = getUser();
    list.innerHTML = comments.map(c => `
      <div class="comment" id="comment-${c.id}">
        <img src="${c.avatar || 'https://i.pravatar.cc/30'}" class="avatar-sm"/>
        <div class="comment-body">
          <strong>${c.name}</strong>
          <span>@${c.username}</span>
          <p>${c.content}</p>
        </div>
        ${user && user.id === c.user_id ? `<button onclick="deleteComment(${c.id})">x</button>` : ''}
      </div>`).join('');
  } catch {}
}

async function addComment(postId) {
  const input = document.getElementById(`comment-input-${postId}`);
  const content = input.value.trim();
  if (!content) return;
  try {
    await apiCall(`/comments/${postId}`, 'POST', { content });
    input.value = '';
    await loadComments(postId);
  } catch (err) {
    alert(err.message);
  }
}

async function deleteComment(commentId) {
  try {
    await apiCall(`/comments/${commentId}`, 'DELETE');
    document.getElementById(`comment-${commentId}`).remove();
  } catch (err) {
    alert(err.message);
  }
}