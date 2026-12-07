let categories = [];
let tasks = [];
let editingId = null;

const $ = (id) => document.getElementById(id);

function showMessage(text) { $('message').textContent = text || ''; }

async function run(fn) {
  try { showMessage(''); await fn(); }
  catch (e) { console.error(e); showMessage(e.message); }
}

// ---------- Categories ----------
async function loadCategories() {
  // GET /categories?select=*
  categories = await api('categories?select=*&order=name.asc');
  renderCategorySelects();
}

function renderCategorySelects() {
  const taskSel = $('task-category');
  const filterSel = $('filter-category');
  const prevTask = taskSel.value;
  const prevFilter = filterSel.value;

  taskSel.innerHTML = '';
  categories.forEach((c) => taskSel.add(new Option(c.name, c.id)));
  if (prevTask) taskSel.value = prevTask;

  filterSel.innerHTML = '';
  filterSel.add(new Option('All', ''));
  categories.forEach((c) => filterSel.add(new Option(c.name, c.id)));
  filterSel.value = prevFilter;
}

async function createCategory(name) {
  // POST /categories
  await api('categories', { method: 'POST', body: JSON.stringify({ name }) });
  await loadCategories();
}

// ---------- Tasks ----------
async function loadTasks() {
  // GET /tasks?select=*,categories(name)  (+ optional filters)
  let query = 'tasks?select=*,categories(name)&order=id.desc';
  const cat = $('filter-category').value;
  const status = $('filter-status').value;
  if (cat) query += `&category_id=eq.${encodeURIComponent(cat)}`;      // /tasks?category_id=eq.1
  if (status) query += `&completed=eq.${encodeURIComponent(status)}`;  // /tasks?completed=eq.false
  tasks = await api(query);
  renderTasks();
}

function renderTasks() {
  const list = $('task-list');
  list.innerHTML = '';
  if (!tasks.length) {
    const li = document.createElement('li');
    li.className = 'muted';
    li.textContent = 'No tasks found.';
    list.appendChild(li);
    return;
  }
  tasks.forEach((t) => {
    const li = document.createElement('li');
    li.className = 'task' + (t.completed ? ' done' : '');

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = t.completed;
    cb.title = 'Mark completed / incomplete';
    cb.addEventListener('change', () => run(() => toggleTask(t.id, cb.checked)));

    const body = document.createElement('div');
    body.className = 'body';
    const title = document.createElement('span');
    title.className = 'title';
    title.textContent = t.title;
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = t.categories ? t.categories.name : 'No category';
    body.append(title, badge);
    if (t.description) {
      const d = document.createElement('div');
      d.className = 'desc';
      d.textContent = t.description;
      body.appendChild(d);
    }

    const actions = document.createElement('div');
    actions.className = 'actions';
    const edit = document.createElement('button');
    edit.className = 'secondary';
    edit.textContent = 'Edit';
    edit.addEventListener('click', () => startEdit(t));
    const del = document.createElement('button');
    del.className = 'danger';
    del.textContent = 'Delete';
    del.addEventListener('click', () => run(() => deleteTask(t.id)));
    actions.append(edit, del);

    li.append(cb, body, actions);
    list.appendChild(li);
  });
}

async function toggleTask(id, completed) {
  // PATCH /tasks?id=eq.1
  await api(`tasks?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify({ completed }) });
  await loadTasks();
}

async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  await api(`tasks?id=eq.${id}`, { method: 'DELETE' });
  await loadTasks();
}

function startEdit(t) {
  editingId = t.id;
  $('task-title').value = t.title;
  $('task-description').value = t.description || '';
  $('task-category').value = t.category_id;
  $('form-title').textContent = 'Edit task';
  $('task-submit').textContent = 'Save changes';
  $('task-cancel').hidden = false;
  $('task-title').focus();
}

function resetForm() {
  editingId = null;
  $('task-form').reset();
  $('form-title').textContent = 'New task';
  $('task-submit').textContent = 'Add task';
  $('task-cancel').hidden = true;
}

async function saveTask() {
  const payload = {
    title: $('task-title').value.trim(),
    description: $('task-description').value.trim() || null,
    category_id: Number($('task-category').value)
  };
  if (!payload.title) return;
  if (editingId === null) {
    // POST /tasks
    await api('tasks', { method: 'POST', body: JSON.stringify(payload) });
  } else {
    // PATCH /tasks?id=eq.<id>  (updates title, description and category)
    await api(`tasks?id=eq.${editingId}`, { method: 'PATCH', body: JSON.stringify(payload) });
  }
  resetForm();
  await loadTasks();
}

// ---------- Events ----------
$('category-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('category-name').value.trim();
  if (!name) return;
  run(async () => { await createCategory(name); $('category-form').reset(); });
});
$('task-form').addEventListener('submit', (e) => { e.preventDefault(); run(saveTask); });
$('task-cancel').addEventListener('click', resetForm);
$('filter-category').addEventListener('change', () => run(loadTasks));
$('filter-status').addEventListener('change', () => run(loadTasks));

run(async () => { await loadCategories(); await loadTasks(); });
