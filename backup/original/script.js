// ===== 데이터 & 상태 =====
const STORAGE_KEY = "my-todos";

let todos = loadTodos(); // [{ id, text, category, completed }]
let currentFilter = "all"; // all | active | completed

// ===== DOM 참조 =====
const form = document.getElementById("todoForm");
const input = document.getElementById("todoInput");
const categorySelect = document.getElementById("categorySelect");
const filters = document.getElementById("filters");
const listEl = document.getElementById("todoList");
const emptyEl = document.getElementById("emptyMessage");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

// ===== 저장 / 불러오기 (localStorage) =====
function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// ===== 기능: 추가 =====
function addTodo(text, category) {
  todos.push({
    id: Date.now(),
    text,
    category,
    completed: false,
  });
  saveTodos();
  render();
}

// ===== 기능: 완료 토글 =====
function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    render();
  }
}

// ===== 기능: 수정 =====
function editTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (!todo) return;

  const newText = prompt("할 일 수정", todo.text);
  if (newText === null) return; // 취소
  const trimmed = newText.trim();
  if (trimmed === "") return;

  todo.text = trimmed;
  saveTodos();
  render();
}

// ===== 기능: 삭제 =====
function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  saveTodos();
  render();
}

// ===== 완료율 갱신 =====
function updateProgress() {
  const total = todos.length;
  const done = todos.filter((t) => t.completed).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  progressFill.style.width = percent + "%";
  progressText.textContent = `${done}/${total} 완료 · ${percent}%`;
}

// ===== 필터 적용 =====
function getFilteredTodos() {
  if (currentFilter === "active") return todos.filter((t) => !t.completed);
  if (currentFilter === "completed") return todos.filter((t) => t.completed);
  return todos;
}

// ===== 렌더링 =====
function render() {
  const visible = getFilteredTodos();

  listEl.innerHTML = "";

  visible.forEach((todo) => {
    const li = document.createElement("li");
    li.className = "todo-item" + (todo.completed ? " is-done" : "");

    // 체크박스
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-item__check";
    checkbox.checked = todo.completed;
    checkbox.addEventListener("change", () => toggleTodo(todo.id));

    // 카테고리 라벨
    const cat = document.createElement("span");
    cat.className = "todo-item__category";
    cat.dataset.cat = todo.category;
    cat.textContent = todo.category;

    // 내용
    const text = document.createElement("span");
    text.className = "todo-item__text";
    text.textContent = todo.text;

    // 액션 버튼
    const actions = document.createElement("div");
    actions.className = "todo-item__actions";

    const editBtn = document.createElement("button");
    editBtn.className = "icon-btn";
    editBtn.textContent = "수정";
    editBtn.addEventListener("click", () => editTodo(todo.id));

    const delBtn = document.createElement("button");
    delBtn.className = "icon-btn icon-btn--delete";
    delBtn.textContent = "삭제";
    delBtn.addEventListener("click", () => deleteTodo(todo.id));

    actions.append(editBtn, delBtn);
    li.append(checkbox, cat, text, actions);
    listEl.append(li);
  });

  // 빈 상태 처리
  emptyEl.hidden = visible.length !== 0;

  updateProgress();
}

// ===== 이벤트: 추가 =====
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (text === "") return;

  addTodo(text, categorySelect.value);
  input.value = "";
  input.focus();
});

// ===== 이벤트: 필터 전환 =====
filters.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;

  currentFilter = btn.dataset.filter;

  document
    .querySelectorAll(".filter-btn")
    .forEach((b) => b.classList.toggle("is-active", b === btn));

  render();
});

// ===== 초기 렌더 =====
render();
