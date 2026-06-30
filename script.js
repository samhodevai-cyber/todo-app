// ===== 데이터 & 상태 =====
const STORAGE_KEY = "my-todos";

let todos = loadTodos(); // [{ id, text, category, completed, due }]
let currentFilter = "all";       // all | active | completed
let currentCategory = "all";     // all | 업무 | 개인 | 공부
let searchKeyword = "";

// ===== DOM 참조 =====
const form = document.getElementById("todoForm");
const input = document.getElementById("todoInput");
const categorySelect = document.getElementById("categorySelect");
const dueInput = document.getElementById("dueInput");

const sidebarNav = document.getElementById("sidebarNav");
const filters = document.getElementById("filters");
const searchInput = document.getElementById("searchInput");
const clearDoneBtn = document.getElementById("clearDone");

const listEl = document.getElementById("todoList");
const emptyEl = document.getElementById("emptyMessage");
const boardTitle = document.getElementById("boardTitle");
const todayDate = document.getElementById("todayDate");

const statTotal = document.getElementById("statTotal");
const statActive = document.getElementById("statActive");
const statDone = document.getElementById("statDone");
const statRate = document.getElementById("statRate");
const ring = document.getElementById("ring");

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

// ===== CRUD =====
function addTodo(text, category, due) {
  todos.push({ id: Date.now(), text, category, completed: false, due: due || "" });
  saveTodos();
  render();
}
function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) { todo.completed = !todo.completed; saveTodos(); render(); }
}
function editTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (!todo) return;
  const newText = prompt("할 일 수정", todo.text);
  if (newText === null) return;
  const trimmed = newText.trim();
  if (trimmed === "") return;
  todo.text = trimmed;
  saveTodos();
  render();
}
function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  saveTodos();
  render();
}
// [추가 기능 3] 완료 항목 일괄 삭제
function clearCompleted() {
  const doneCount = todos.filter((t) => t.completed).length;
  if (doneCount === 0) return;
  if (!confirm(`완료된 ${doneCount}개 항목을 삭제할까요?`)) return;
  todos = todos.filter((t) => !t.completed);
  saveTodos();
  render();
}

// ===== 마감일 / D-day 계산 ([추가 기능 2]) =====
function getDday(due) {
  if (!due) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(due + "T00:00:00");
  const diff = Math.round((target - today) / 86400000);

  if (diff === 0) return { label: "오늘", cls: "is-today" };
  if (diff < 0) return { label: `${Math.abs(diff)}일 지남`, cls: "is-over" };
  if (diff <= 3) return { label: `D-${diff}`, cls: "is-soon" };
  return { label: `D-${diff}`, cls: "" };
}
function formatDue(due) {
  const [, m, d] = due.split("-");
  return `${Number(m)}.${Number(d)}`;
}

// ===== 요약(통계) 갱신 =====
function updateSummary() {
  const total = todos.length;
  const done = todos.filter((t) => t.completed).length;
  const active = total - done;
  const rate = total === 0 ? 0 : Math.round((done / total) * 100);

  statTotal.textContent = total;
  statActive.textContent = active;
  statDone.textContent = done;
  statRate.textContent = rate + "%";
  ring.style.setProperty("--val", rate);
}

// ===== 필터 + 카테고리 + 검색 적용 =====
function getVisibleTodos() {
  return todos.filter((t) => {
    if (currentCategory !== "all" && t.category !== currentCategory) return false;
    if (currentFilter === "active" && t.completed) return false;
    if (currentFilter === "completed" && !t.completed) return false;
    if (searchKeyword && !t.text.toLowerCase().includes(searchKeyword)) return false;
    return true;
  });
}

// ===== 렌더링 =====
function render() {
  const visible = getVisibleTodos();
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

    // 제목
    const text = document.createElement("span");
    text.className = "todo-item__text";
    text.textContent = todo.text;

    // 카테고리
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.dataset.cat = todo.category;
    tag.textContent = todo.category;

    // 마감일 + D-day
    const due = document.createElement("span");
    due.className = "due";
    if (todo.due) {
      due.textContent = formatDue(todo.due);
      const dd = getDday(todo.due);
      if (dd && !todo.completed) {
        const badge = document.createElement("span");
        badge.className = "dday " + dd.cls;
        badge.textContent = dd.label;
        due.appendChild(badge);
      }
    } else {
      due.textContent = "—";
    }

    // 액션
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

    li.append(checkbox, text, tag, due, actions);
    listEl.append(li);
  });

  emptyEl.hidden = visible.length !== 0;
  updateSummary();
}

// ===== 이벤트 =====
// 추가
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (text === "") return;
  addTodo(text, categorySelect.value, dueInput.value);
  input.value = "";
  dueInput.value = "";
  input.focus();
});

// 사이드바 카테고리
sidebarNav.addEventListener("click", (e) => {
  const btn = e.target.closest(".nav-item");
  if (!btn) return;
  currentCategory = btn.dataset.category;
  document.querySelectorAll(".nav-item")
    .forEach((b) => b.classList.toggle("is-active", b === btn));
  boardTitle.textContent = currentCategory === "all" ? "전체 할 일" : currentCategory + " 할 일";
  render();
});

// 필터 탭
filters.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;
  currentFilter = btn.dataset.filter;
  document.querySelectorAll(".filter-btn")
    .forEach((b) => b.classList.toggle("is-active", b === btn));
  render();
});

// [추가 기능 1] 검색
searchInput.addEventListener("input", (e) => {
  searchKeyword = e.target.value.trim().toLowerCase();
  render();
});

// 완료 항목 비우기
clearDoneBtn.addEventListener("click", clearCompleted);

// ===== 오늘 날짜 표시 =====
(function showToday() {
  const now = new Date();
  todayDate.textContent =
    `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`;
})();

// ===== 초기 렌더 =====
render();
