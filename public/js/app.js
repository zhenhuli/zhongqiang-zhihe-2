const API_BASE = '';

const state = {
  user: null,
  accessToken: null,
  currentPage: 1,
  totalPages: 1,
  latestTimestamp: new Date(0),
  refreshInterval: null,
  authMode: 'login'
};

const elements = {
  loginBtn: document.getElementById('login-btn'),
  userInfo: document.getElementById('user-info'),
  messageForm: document.getElementById('message-form'),
  messageContent: document.getElementById('message-content'),
  messagesList: document.getElementById('messages-list'),
  pagination: document.getElementById('pagination'),
  modal: document.getElementById('modal'),
  modalTitle: document.getElementById('modal-title'),
  modalClose: document.getElementById('modal-close'),
  authForm: document.getElementById('auth-form'),
  authUsername: document.getElementById('auth-username'),
  authPassword: document.getElementById('auth-password'),
  authError: document.getElementById('auth-error'),
  authSubmit: document.getElementById('auth-submit'),
  switchText: document.getElementById('switch-text'),
  switchBtn: document.getElementById('switch-btn')
};

function init() {
  loadStoredAuth();
  updateUserUI();
  loadMessages();
  startAutoRefresh();
  bindEvents();
}

function loadStoredAuth() {
  const storedUser = localStorage.getItem('user');
  const storedToken = localStorage.getItem('accessToken');
  
  if (storedUser && storedToken) {
    state.user = JSON.parse(storedUser);
    state.accessToken = storedToken;
  }
}

function saveAuth(user, token) {
  state.user = user;
  state.accessToken = token;
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('accessToken', token);
  updateUserUI();
}

function clearAuth() {
  state.user = null;
  state.accessToken = null;
  localStorage.removeItem('user');
  localStorage.removeItem('accessToken');
  updateUserUI();
}

function updateUserUI() {
  if (state.user) {
    elements.userInfo.innerHTML = `
      <span class="user-display">👋 ${state.user.username}</span>
      <button id="logout-btn" class="btn btn-secondary">退出</button>
    `;
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
  } else {
    elements.userInfo.innerHTML = `
      <button id="login-btn" class="btn btn-secondary">登录 / 注册</button>
    `;
    document.getElementById('login-btn').addEventListener('click', () => openModal('login'));
  }
}

function bindEvents() {
  elements.messageForm.addEventListener('submit', handleSubmitMessage);
  elements.modalClose.addEventListener('click', closeModal);
  elements.modal.addEventListener('click', (e) => {
    if (e.target === elements.modal) closeModal();
  });
  elements.authForm.addEventListener('submit', handleAuthSubmit);
  elements.switchBtn.addEventListener('click', toggleAuthMode);
}

async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };
  
  if (state.accessToken) {
    config.headers['Authorization'] = `Bearer ${state.accessToken}`;
  }
  
  const response = await fetch(url, config);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }
  
  return response.json();
}

async function loadMessages(page = 1) {
  try {
    const data = await apiRequest(`/messages?page=${page}&limit=10`, { method: 'GET' });
    state.currentPage = data.page;
    state.totalPages = Math.ceil(data.total / data.limit);
    
    if (data.data.length > 0) {
      state.latestTimestamp = new Date(data.data[0].createdAt);
    }
    
    renderMessages(data.data);
    renderPagination();
  } catch (error) {
    console.error('Failed to load messages:', error);
    showError(elements.messagesList, '加载留言失败，请刷新页面重试');
  }
}

async function refreshNewMessages() {
  try {
    const data = await apiRequest(
      `/messages/latest?timestamp=${state.latestTimestamp.toISOString()}`,
      { method: 'GET' }
    );
    
    if (data.length > 0) {
      state.latestTimestamp = new Date(data[0].createdAt);
      
      if (state.currentPage === 1) {
        const existingMessages = Array.from(elements.messagesList.children);
        const newMessagesHTML = data.map(msg => createMessageHTML(msg)).join('');
        
        elements.messagesList.innerHTML = newMessagesHTML + existingMessages.map(el => el.outerHTML).join('');
      }
    }
  } catch (error) {
    console.error('Failed to refresh messages:', error);
  }
}

function startAutoRefresh() {
  state.refreshInterval = setInterval(refreshNewMessages, 5000);
}

function stopAutoRefresh() {
  if (state.refreshInterval) {
    clearInterval(state.refreshInterval);
    state.refreshInterval = null;
  }
}

function renderMessages(messages) {
  if (messages.length === 0) {
    elements.messagesList.innerHTML = '<div class="empty-message">暂无留言，快来发表第一条吧！</div>';
    return;
  }
  
  elements.messagesList.innerHTML = messages.map(msg => createMessageHTML(msg)).join('');
}

function createMessageHTML(message) {
  const time = new Date(message.createdAt).toLocaleString('zh-CN');
  return `
    <div class="message-card">
      <div class="message-header">
        <span class="message-author">${escapeHtml(message.user.username)}</span>
        <span class="message-time">${time}</span>
      </div>
      <div class="message-content">${escapeHtml(message.content)}</div>
    </div>
  `;
}

function renderPagination() {
  if (state.totalPages <= 1) {
    elements.pagination.innerHTML = '';
    return;
  }
  
  elements.pagination.innerHTML = `
    <button class="pagination-btn" ${state.currentPage === 1 ? 'disabled' : ''} data-page="${state.currentPage - 1}">上一页</button>
    <span class="pagination-info">第 ${state.currentPage} / ${state.totalPages} 页</span>
    <button class="pagination-btn" ${state.currentPage === state.totalPages ? 'disabled' : ''} data-page="${state.currentPage + 1}">下一页</button>
  `;
  
  elements.pagination.querySelectorAll('.pagination-btn:not([disabled])').forEach(btn => {
    btn.addEventListener('click', () => {
      loadMessages(parseInt(btn.dataset.page));
    });
  });
}

async function handleSubmitMessage(e) {
  e.preventDefault();
  
  if (!state.user) {
    openModal('login');
    return;
  }
  
  const content = elements.messageContent.value.trim();
  if (!content) return;
  
  const submitBtn = elements.messageForm.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.textContent = '提交中...';
  submitBtn.disabled = true;
  
  try {
    await apiRequest('/messages', {
      method: 'POST',
      body: JSON.stringify({ content })
    });
    
    elements.messageContent.value = '';
    
    if (state.currentPage === 1) {
      await loadMessages(1);
    }
  } catch (error) {
    if (error.message.includes('Unauthorized') || error.message.includes('401')) {
      clearAuth();
      openModal('login');
    } else {
      alert('提交失败：' + error.message);
    }
  } finally {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}

function openModal(mode) {
  state.authMode = mode;
  updateModalUI();
  elements.modal.classList.add('active');
  elements.authError.textContent = '';
  elements.authUsername.value = '';
  elements.authPassword.value = '';
  elements.authUsername.focus();
}

function closeModal() {
  elements.modal.classList.remove('active');
}

function toggleAuthMode() {
  state.authMode = state.authMode === 'login' ? 'register' : 'login';
  updateModalUI();
  elements.authError.textContent = '';
}

function updateModalUI() {
  if (state.authMode === 'login') {
    elements.modalTitle.textContent = '登录';
    elements.authSubmit.textContent = '登录';
    elements.switchText.textContent = '还没有账号？';
    elements.switchBtn.textContent = '立即注册';
  } else {
    elements.modalTitle.textContent = '注册';
    elements.authSubmit.textContent = '注册';
    elements.switchText.textContent = '已有账号？';
    elements.switchBtn.textContent = '立即登录';
  }
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  
  const username = elements.authUsername.value.trim();
  const password = elements.authPassword.value;
  
  if (!username || !password) {
    elements.authError.textContent = '请填写用户名和密码';
    return;
  }
  
  if (state.authMode === 'register' && password.length < 6) {
    elements.authError.textContent = '密码至少需要6位';
    return;
  }
  
  elements.authError.textContent = '';
  elements.authSubmit.disabled = true;
  elements.authSubmit.textContent = state.authMode === 'login' ? '登录中...' : '注册中...';
  
  try {
    const endpoint = state.authMode === 'login' ? '/auth/login' : '/auth/register';
    const data = await apiRequest(endpoint, {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    
    saveAuth(data.user, data.accessToken);
    closeModal();
  } catch (error) {
    elements.authError.textContent = error.message || (state.authMode === 'login' ? '登录失败' : '注册失败');
  } finally {
    elements.authSubmit.disabled = false;
    elements.authSubmit.textContent = state.authMode === 'login' ? '登录' : '注册';
  }
}

function handleLogout() {
  clearAuth();
}

function showError(container, message) {
  container.innerHTML = `<div class="error-message" style="text-align: center; padding: 20px;">${message}</div>`;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', init);
