let tasks = [];
let currentPage = 'myday';
let selectedPriority = 'medium';
function loadTasks() {
  const saved = localStorage.getItem('myDayTasks');
  if (saved) tasks = JSON.parse(saved);
}

function saveTasks() {
  localStorage.setItem('myDayTasks', JSON.stringify(tasks));
}
function setCurrentPage() {
  const path = window.location.pathname;
  if (path.includes('important')) currentPage = 'important';
  else if (path.includes('planned')) currentPage = 'planned';
  else if (path.includes('alltasks')) currentPage = 'alltasks';
  else currentPage = 'myday';
}
const modal = document.getElementById('taskModal');
const form = document.getElementById('taskForm');

document.getElementById('addTaskBtn')?.addEventListener('click', () => {
  modal.classList.add('show');
  document.getElementById('taskTitle').focus();
});

document.getElementById('closeModal')?.addEventListener('click', () => {
  modal.classList.remove('show');
  form.reset();
});

document.getElementById('cancelBtn')?.addEventListener('click', () => {
  modal.classList.remove('show');
  form.reset();
});

modal?.addEventListener('click', (e) => {
  if (e.target === modal) {
    modal.classList.remove('show');
    form.reset();
  }
});
document.querySelectorAll('.priority-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('.priority-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedPriority = btn.dataset.priority;
  });
});

form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('taskTitle').value.trim();
  if (!title) return alert('اكتب عنوان المهمة');

  tasks.push({
    id: Date.now(),
    title: title,
    description: document.getElementById('taskDescription').value.trim(),
    dueDate: document.getElementById('taskDueDate').value,
    priority: selectedPriority,
    tags: document.getElementById('taskTags').value.trim(),
    status: document.getElementById('taskStatus').value,
    completed: false,
    starred: false
  });

  saveTasks();
  displayTasks();
  modal.classList.remove('show');
  form.reset();
  document.querySelector('.priority-btn[data-priority="medium"]').classList.add('active');
});
function displayTasks() {
  const list = document.getElementById('taskList');
  if (!list) return;

  let filtered = tasks;
  const today = new Date().toISOString().split('T')[0];

  if (currentPage === 'myday') filtered = tasks.filter(t => t.dueDate === today || t.tags.includes('today'));
  else if (currentPage === 'important') filtered = tasks.filter(t => t.starred);
  else if (currentPage === 'planned') filtered = tasks.filter(t => t.dueDate);

  if (filtered.length === 0) {
    list.innerHTML = '<div class="empty-state"><i class="fa-solid fa-clipboard-list"></i><p>لا توجد مهام</p></div>';
    updateProgress(0, 0);
    return;
  }

  list.innerHTML = '';
  filtered.forEach(task => {
    const div = document.createElement('div');
    div.className = `task-item ${task.completed ? 'completed' : ''}`;
    
    let date = '';
    if (task.dueDate) {
      date = task.dueDate === today ? '<span class="date today">Today</span>' : `<span class="date">${task.dueDate}</span>`;
    }

    div.innerHTML = `
      <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask(${task.id})">
      <div class="task-info">
        <p class="task-title">${task.title}</p>
        <div class="task-meta">${task.tags ? `<span class="tag">${task.tags}</span>` : ''} ${date}</div>
      </div>
      <i class="fa-solid fa-star star-icon ${task.starred ? 'starred' : ''}" onclick="toggleStar(${task.id})"></i>
    `;
    list.appendChild(div);
  });

  updateProgress(filtered.filter(t => t.completed).length, filtered.length);
}
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    displayTasks();
  }
}

function toggleStar(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.starred = !task.starred;
    saveTasks();
    displayTasks();
  }
}
function updateProgress(done, total) {
  const bar = document.querySelector('.progress');
  const text = document.querySelector('.progress-text');
  if (bar && text) {
    bar.style.width = (total ? (done / total) * 100 : 0) + '%';
    text.textContent = `${done} of ${total} completed`;
  }
}
document.addEventListener('DOMContentLoaded', () => {
  setCurrentPage();
  loadTasks();
  displayTasks();
});

window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    loadTasks();
    displayTasks();
  }
});