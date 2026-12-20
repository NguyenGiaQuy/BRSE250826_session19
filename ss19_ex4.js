const STORAGE_KEY = "todos";

const TRASH_ICON =
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">' +
    '<path d="M9 3h6l1 1h4v2H4V4h4l1-1zM5 8h14l-1 13H6L5 8z"></path></svg>';

const EDIT_ICON =
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">' +
    '<path d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.33-2.33a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.82-1.84z"></path></svg>';

let todoForm = document.getElementById("todoForm");
let todoInput = document.getElementById("todoInput");
let addBtn = document.getElementById("addBtn");
let todoList = document.getElementById("todoList");
let pendingText = document.getElementById("pendingText");
let clearBtn = document.getElementById("clearBtn");

let todos = loadTodos();
let editingId = null;

function loadTodos() {
    let data = localStorage.getItem(STORAGE_KEY);

    if (data === null) {
        return [
            { id: 1, title: "Quét nhà", done: false },
            { id: 2, title: "Rửa bát", done: false }
        ];
    }

    try {
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function updateFooter() {
    let pending = todos.filter(function (todo) {
        return !todo.done;
    }).length;

    if (pending === 0) {
        pendingText.textContent = "You have no pending tasks";
    } else if (pending === 1) {
        pendingText.textContent = "You have 1 pending task";
    } else {
        pendingText.textContent = "You have " + pending + " pending tasks";
    }

    clearBtn.disabled = todos.length === 0;
}

function render() {
    todoList.innerHTML = "";

    if (todos.length === 0) {
        let empty = document.createElement("li");
        empty.className = "empty";
        empty.textContent = "Chưa có công việc nào.";
        empty.style.background = "none";
        empty.style.cursor = "default";
        todoList.appendChild(empty);
    }

    for (let i = 0; i < todos.length; i++) {
        let todo = todos[i];
        let li = document.createElement("li");

        if (todo.done) {
            li.classList.add("done");
        }

        if (todo.id === editingId) {
            let editInput = document.createElement("input");
            editInput.type = "text";
            editInput.className = "edit-input";
            editInput.value = todo.title;

            editInput.addEventListener("keydown", function (event) {
                if (event.key === "Enter") {
                    finishEdit(todo.id, editInput.value);
                } else if (event.key === "Escape") {
                    editingId = null;
                    render();
                }
            });

            editInput.addEventListener("blur", function () {
                if (editingId === todo.id) {
                    finishEdit(todo.id, editInput.value);
                }
            });

            editInput.addEventListener("click", function (event) {
                event.stopPropagation();
            });

            li.appendChild(editInput);
            todoList.appendChild(li);

            setTimeout(function () {
                editInput.focus();
                editInput.select();
            }, 0);
            continue;
        }

        let text = document.createElement("span");
        text.className = "text";
        text.textContent = todo.title;
        li.appendChild(text);

        li.addEventListener("click", function () {
            toggleTodo(todo.id);
        });

        li.addEventListener("dblclick", function () {
            startEdit(todo.id);
        });

        let actions = document.createElement("div");
        actions.className = "actions";

        let editBtn = document.createElement("button");
        editBtn.className = "action-btn edit-btn";
        editBtn.innerHTML = EDIT_ICON;
        editBtn.setAttribute("aria-label", "Sửa");
        editBtn.addEventListener("click", function (event) {
            event.stopPropagation();
            startEdit(todo.id);
        });

        let deleteBtn = document.createElement("button");
        deleteBtn.className = "action-btn delete-btn";
        deleteBtn.innerHTML = TRASH_ICON;
        deleteBtn.setAttribute("aria-label", "Xóa");
        deleteBtn.addEventListener("click", function (event) {
            event.stopPropagation();
            deleteTodo(todo.id);
        });

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);
        li.appendChild(actions);
        todoList.appendChild(li);
    }

    updateFooter();
}

function findTodo(id) {
    return todos.find(function (todo) {
        return todo.id === id;
    });
}

function addTodo(title) {
    let maxId = 0;
    for (let i = 0; i < todos.length; i++) {
        if (todos[i].id > maxId) {
            maxId = todos[i].id;
        }
    }

    todos.push({ id: maxId + 1, title: title, done: false });
    saveTodos();
    render();
}

function toggleTodo(id) {
    let todo = findTodo(id);
    if (!todo) return;

    todo.done = !todo.done;
    saveTodos();
    render();
}

function startEdit(id) {
    editingId = id;
    render();
}

function finishEdit(id, value) {
    let todo = findTodo(id);
    let title = value.trim();

    editingId = null;

    if (todo && title !== "") {
        todo.title = title;
        saveTodos();
    }

    render();
}

function deleteTodo(id) {
    todos = todos.filter(function (todo) {
        return todo.id !== id;
    });
    saveTodos();
    render();
}

todoInput.addEventListener("input", function () {
    if (todoInput.value.trim() === "") {
        addBtn.classList.remove("active");
    } else {
        addBtn.classList.add("active");
    }
});

todoForm.addEventListener("submit", function (event) {
    event.preventDefault();

    let title = todoInput.value.trim();
    if (title === "") return;

    addTodo(title);
    todoInput.value = "";
    addBtn.classList.remove("active");
    todoInput.focus();
});

clearBtn.addEventListener("click", function () {
    if (todos.length === 0) return;

    if (confirm("Bạn có chắc muốn xóa tất cả công việc?")) {
        todos = [];
        editingId = null;
        saveTodos();
        render();
    }
});

saveTodos();
render();
