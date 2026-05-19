import { db } from "./firebase.js";
import {
  ref,
  push,
  set,
  update,
  remove,
  onValue,
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-database.js";

const TODOS_PATH = "todos";

const addForm = document.getElementById("addForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const emptyMessage = document.getElementById("emptyMessage");
const footer = document.getElementById("footer");
const todoCount = document.getElementById("todoCount");
const clearCompleted = document.getElementById("clearCompleted");
const template = document.getElementById("todoItemTemplate");

let todos = [];
let editingId = null;

const todosRef = ref(db, TODOS_PATH);

onValue(
  todosRef,
  (snapshot) => {
    const data = snapshot.val();
    todos = data
      ? Object.entries(data)
          .map(([id, todo]) => ({
            id,
            text: todo.text,
            completed: todo.completed ?? false,
            createdAt: todo.createdAt ?? 0,
          }))
          .sort((a, b) => b.createdAt - a.createdAt)
      : [];
    render();
  },
  (error) => {
    console.error("Realtime Database 연결 오류:", error);
    emptyMessage.textContent =
      "Firebase에 연결할 수 없습니다. Realtime Database 규칙을 확인해 주세요.";
    emptyMessage.hidden = false;
  }
);

function render() {
  todoList.innerHTML = "";

  todos.forEach((todo) => {
    const node = template.content.cloneNode(true);
    const item = node.querySelector(".todo-item");
    const checkbox = node.querySelector(".todo-checkbox");
    const text = node.querySelector(".todo-text");
    const editInput = node.querySelector(".todo-edit-input");
    const editBtn = node.querySelector(".btn-edit");
    const deleteBtn = node.querySelector(".btn-delete");

    item.dataset.id = todo.id;
    checkbox.checked = todo.completed;
    text.textContent = todo.text;
    editInput.value = todo.text;

    if (todo.completed) {
      item.classList.add("completed");
    }

    if (editingId === todo.id) {
      item.classList.add("editing");
      editInput.hidden = false;
      requestAnimationFrame(() => {
        editInput.focus();
        editInput.select();
      });
    }

    checkbox.addEventListener("change", () => toggleComplete(todo.id, todo.completed));
    editBtn.addEventListener("click", () => startEdit(todo.id));
    deleteBtn.addEventListener("click", () => removeTodo(todo.id));
    editInput.addEventListener("keydown", (e) => handleEditKeydown(e, todo.id));
    editInput.addEventListener("blur", () => finishEdit(todo.id, editInput.value));

    todoList.appendChild(node);
  });

  const isEmpty = todos.length === 0;
  if (!(isEmpty && emptyMessage.textContent.includes("Firebase"))) {
    emptyMessage.textContent = "할 일이 없습니다. 위에서 추가해 보세요.";
    emptyMessage.hidden = !isEmpty;
  }
  footer.hidden = isEmpty;

  const active = todos.filter((t) => !t.completed).length;
  const completed = todos.length - active;
  todoCount.textContent =
    todos.length === 0
      ? "0개"
      : `${active}개 남음${completed > 0 ? ` · 완료 ${completed}개` : ""}`;
}

function todoRef(id) {
  return ref(db, `${TODOS_PATH}/${id}`);
}

async function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  const newRef = push(todosRef);
  await set(newRef, {
    text: trimmed,
    completed: false,
    createdAt: Date.now(),
  });
}

async function removeTodo(id) {
  if (editingId === id) editingId = null;
  await remove(todoRef(id));
}

async function toggleComplete(id, currentCompleted) {
  await update(todoRef(id), { completed: !currentCompleted });
}

function startEdit(id) {
  editingId = id;
  render();
}

async function finishEdit(id, newText) {
  if (editingId !== id) return;

  const trimmed = newText.trim();
  editingId = null;

  if (!trimmed) {
    await removeTodo(id);
    return;
  }

  await update(todoRef(id), { text: trimmed });
}

function handleEditKeydown(e, id) {
  if (e.key === "Enter") {
    e.preventDefault();
    e.target.blur();
  }
  if (e.key === "Escape") {
    editingId = null;
    render();
  }
}

addForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  await addTodo(todoInput.value);
  todoInput.value = "";
  todoInput.focus();
});

clearCompleted.addEventListener("click", async () => {
  const completed = todos.filter((t) => t.completed);
  await Promise.all(completed.map((todo) => remove(todoRef(todo.id))));
});
