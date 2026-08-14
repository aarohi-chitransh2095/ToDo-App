document.addEventListener('DOMContentLoaded', () => {
  let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
  let currentFilter = 'all';
  let editingTaskId = null;

  // DOM Elements
  const todoForm = document.getElementById('todoForm');
  const taskInput = document.getElementById('taskInput');
  const categorySelect = document.getElementById('categorySelect');
  const prioritySelect = document.getElementById('prioritySelect');
  const dueDateInput = document.getElementById('dueDateInput');
  const taskList = document.getElementById('taskList');
  const searchInput = document.getElementById('searchInput');
  const pendingCount = document.getElementById('pendingCount');
  const completedCount = document.getElementById('completedCount');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themeIcon = document.getElementById('themeIcon');
  const themeText = document.getElementById('themeText');
  const filterBtns = document.querySelectorAll('.filter-btn');

  // Modal Elements
  const editModal = document.getElementById('editModal');
  const editTaskInput = document.getElementById('editTaskInput');
  const saveEditBtn = document.getElementById('saveEditBtn');
  const cancelEditBtn = document.getElementById('cancelEditBtn');

  // Load Saved Dark Mode Theme
  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
    themeIcon.textContent = '☀️';
    themeText.textContent = 'Light';
  }

  // Toggle Theme Function
  themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeIcon.textContent = isDark ? '☀️' : '🌙';
    themeText.textContent = isDark ? 'Light' : 'Dark';
  });

  // Sync state with LocalStorage and render
  function syncStorageAndRender() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
  }

  // Add Task Handler
  todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();

    if (!text) return;

    const newTask = {
      id: String(Date.now()),
      text: text,
      category: categorySelect.value,
      priority: prioritySelect.value,
      dueDate: dueDateInput.value || 'No due date',
      completed: false
    };

    tasks.unshift(newTask);
    syncStorageAndRender();
    todoForm.reset();
  });

  // Render Tasks List
  function renderTasks() {
    taskList.innerHTML = '';
    const query = searchInput.value.toLowerCase().trim();

    const filtered = tasks.filter(task => {
      const matchFilter = 
        currentFilter === 'all' ||
        (currentFilter === 'pending' && !task.completed) ||
        (currentFilter === 'completed' && task.completed);
      
      const matchSearch = task.text.toLowerCase().includes(query);
      return matchFilter && matchSearch;
    });

    if (filtered.length === 0) {
      taskList.innerHTML = `<li style="text-align: center; color: var(--text-sub); padding: 20px;">No tasks available. Add a new task above!</li>`;
    } else {
      filtered.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-card ${task.completed ? 'completed' : ''}`;

        li.innerHTML = `
          <div class="task-left">
            <input type="checkbox" class="task-checkbox" data-action="toggle" data-id="${task.id}" ${task.completed ? 'checked' : ''} />
            <div class="task-details">
              <span class="task-title">${escapeHTML(task.text)}</span>
              <div class="task-badges">
                <span class="badge badge-category">${task.category}</span>
                <span class="badge badge-${task.priority}">${task.priority}</span>
                <span class="date-text">📅 ${task.dueDate}</span>
              </div>
            </div>
          </div>
          <div class="task-actions">
            <button class="btn-icon btn-edit" data-action="edit" data-id="${task.id}">✏️ Edit</button>
            <button class="btn-icon btn-delete" data-action="delete" data-id="${task.id}">🗑️ Delete</button>
          </div>
        `;
        taskList.appendChild(li);
      });
    }

    updateCounters();
  }

  // Handle Checkbox, Edit Modal, and Delete
  taskList.addEventListener('click', (e) => {
    // Handle Checkbox Toggling
    if (e.target.classList.contains('task-checkbox')) {
      const id = e.target.dataset.id;
      tasks = tasks.map(t => t.id === id ? { ...t, completed: e.target.checked } : t);
      syncStorageAndRender();
      return;
    }

    // Handle Edit / Delete Button clicks
    const button = e.target.closest('[data-action]');
    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === 'delete') {
      tasks = tasks.filter(t => t.id !== id);
      syncStorageAndRender();
    } 
    else if (action === 'edit') {
      const task = tasks.find(t => t.id === id);
      if (task) {
        editingTaskId = id;
        editTaskInput.value = task.text;
        editModal.classList.add('active');
        editTaskInput.focus();
      }
    }
  });

  // Save Edit Modal
  saveEditBtn.addEventListener('click', () => {
    const updatedText = editTaskInput.value.trim();
    if (updatedText && editingTaskId) {
      tasks = tasks.map(t => t.id === editingTaskId ? { ...t, text: updatedText } : t);
      syncStorageAndRender();
      closeModal();
    }
  });

  // Cancel Edit Modal
  cancelEditBtn.addEventListener('click', closeModal);

  function closeModal() {
    editModal.classList.remove('active');
    editingTaskId = null;
    editTaskInput.value = '';
  }

  // Filter Buttons Handler
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderTasks();
    });
  });

  // Search Input Handler
  searchInput.addEventListener('input', renderTasks);

  // Update Total Counters
  function updateCounters() {
    const completed = tasks.filter(t => t.completed).length;
    const pending = tasks.length - completed;

    pendingCount.textContent = pending;
    completedCount.textContent = completed;
  }

  // Prevent XSS script injection
  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }

  // Initial Render
  renderTasks();
});