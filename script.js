let tasks = JSON.parse(localStorage.getItem('doflow_tasks') || '[]');
  let filter = 'all';

  function save() {
    localStorage.setItem('doflow_tasks', JSON.stringify(tasks));
  }

  function genId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  function fmt(ts) {
    const d = new Date(ts);
    return d.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
  }

  function updateStats() {
    const total = tasks.length;
    const done = tasks.filter(t => t.done).length;
    const left = total - done;
    document.getElementById('totalNum').textContent = total;
    document.getElementById('doneNum').textContent = done;
    document.getElementById('leftNum').textContent = left;
    const pct = total ? Math.round((done / total) * 100) : 0;
    document.getElementById('progressBar').style.width = pct + '%';
  }

  function getFiltered() {
    if (filter === 'all')       return tasks;
    if (filter === 'active')    return tasks.filter(t => !t.done);
    if (filter === 'completed') return tasks.filter(t => t.done);
    if (filter === 'high')      return tasks.filter(t => t.prio === 'high');
    return tasks;
  }

  function render() {
    const list = document.getElementById('taskList');
    const filtered = getFiltered();
    updateStats();

    if (filtered.length === 0) {
      list.innerHTML = `<div class="empty-state">
        <div class="empty-icon">${filter === 'completed' ? '🎉' : '📋'}</div>
        <p class="empty-title">${filter === 'completed' ? 'Nothing done yet' : 'No tasks here'}</p>
        <p class="empty-sub">${filter === 'all' ? 'Add your first task above!' : 'Switch filter to see tasks'}</p>
      </div>`;
      return;
    }

    list.innerHTML = '';
    filtered.slice().reverse().forEach(task => {
      const card = document.createElement('div');
      card.className = `task-card prio-${task.prio}${task.done ? ' completed' : ''}`;
      card.dataset.id = task.id;
      card.innerHTML = `
        <button class="check-btn" title="${task.done ? 'Mark undone' : 'Mark done'}">✓</button>
        <div class="task-body">
          <div class="task-text">${escHtml(task.text)}</div>
          <div class="task-meta">
            <span class="task-time">${fmt(task.created)}</span>
            <span class="prio-tag ${task.prio}">${task.prio}</span>
          </div>
        </div>
        <div class="task-actions">
          <button class="action-btn edit" title="Edit">✏️</button>
          <button class="action-btn delete" title="Delete">🗑️</button>
        </div>`;

      card.querySelector('.check-btn').addEventListener('click', () => toggleDone(task.id));
      card.querySelector('.action-btn.delete').addEventListener('click', () => deleteTask(task.id, card));
      card.querySelector('.action-btn.edit').addEventListener('click', () => editTask(task.id, card));
      list.appendChild(card);
    });
  }

  function escHtml(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function addTask() {
    const input = document.getElementById('taskInput');
    const prio  = document.getElementById('prioSelect').value;
    const text  = input.value.trim();
    if (!text) { input.focus(); input.style.borderColor='var(--accent3)'; setTimeout(()=>input.style.borderColor='',700); return; }
    tasks.push({ id: genId(), text, prio, done: false, created: Date.now() });
    save(); render();
    input.value = '';
    input.focus();
  }

  function toggleDone(id) {
    const t = tasks.find(t => t.id === id);
    if (t) { t.done = !t.done; save(); render(); }
  }

  function deleteTask(id, card) {
    card.classList.add('removing');
    setTimeout(() => {
      tasks = tasks.filter(t => t.id !== id);
      save(); render();
    }, 250);
  }

  function editTask(id, card) {
    const t = tasks.find(t => t.id === id);
    if (!t) return;
    const textEl = card.querySelector('.task-text');
    const orig = t.text;
    textEl.innerHTML = `<input class="edit-input" value="${escHtml(t.text)}" maxlength="120"/>`;
    const inp = textEl.querySelector('.edit-input');
    inp.focus(); inp.select();
    const done = () => {
      const val = inp.value.trim();
      t.text = val || orig;
      save(); render();
    };
    inp.addEventListener('blur', done);
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') done();
      if (e.key === 'Escape') { t.text = orig; render(); }
    });
  }

  document.getElementById('addBtn').addEventListener('click', addTask);
  document.getElementById('taskInput').addEventListener('keydown', e => { if (e.key === 'Enter') addTask(); });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filter = btn.dataset.filter;
      render();
    });
  });

  document.getElementById('clearBtn').addEventListener('click', () => {
    tasks = tasks.filter(t => !t.done);
    save(); render();
  });

  // Date badge
  const now = new Date();
  document.getElementById('dateBadge').textContent = now.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});

  render();