const STORAGE_KEY = "courses";

const defaultCourses = [
    {
        id: 1,
        content: "Learn Javascript Session 01",
        dueDate: "2023-04-17",
        status: "Pending",
        assignedTo: "Anh Bách",
    },
    {
        id: 2,
        content: "Learn Javascript Session 2",
        dueDate: "2023-04-17",
        status: "Pending",
        assignedTo: "Lâm",
    },
    {
        id: 3,
        content: "Learn CSS Session 1",
        dueDate: "2023-04-17",
        status: "Pending",
        assignedTo: "Hiếu Ci ớt ớt",
    },
];

let taskForm = document.getElementById("taskForm");
let contentInput = document.getElementById("contentInput");
let dueDateInput = document.getElementById("dueDateInput");
let statusInput = document.getElementById("statusInput");
let assignedInput = document.getElementById("assignedInput");
let submitBtn = document.getElementById("submitBtn");
let taskTable = document.getElementById("taskTable");
let emptyText = document.getElementById("emptyText");

let editingId = null;

function getCourses() {
    let data = localStorage.getItem(STORAGE_KEY);

    if (data === null) {
        saveCourses(defaultCourses);
        return defaultCourses.slice();
    }

    try {
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

function saveCourses(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function createCell(text) {
    let td = document.createElement("td");
    td.textContent = text;
    return td;
}

function render() {
    let courses = getCourses();
    taskTable.innerHTML = "";

    for (let i = 0; i < courses.length; i++) {
        let course = courses[i];
        let tr = document.createElement("tr");

        if (course.id === editingId) {
            tr.classList.add("editing");
        }

        tr.appendChild(createCell(i + 1));
        tr.appendChild(createCell(course.content));
        tr.appendChild(createCell(course.dueDate));
        tr.appendChild(createCell(course.status));
        tr.appendChild(createCell(course.assignedTo));

        let editCell = document.createElement("td");
        let editBtn = document.createElement("button");
        editBtn.textContent = "Sửa";
        editBtn.addEventListener("click", function () {
            startEdit(course.id);
        });
        editCell.appendChild(editBtn);

        let deleteCell = document.createElement("td");
        let deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Xóa";
        deleteBtn.addEventListener("click", function () {
            deleteCourse(course.id);
        });
        deleteCell.appendChild(deleteBtn);

        tr.appendChild(editCell);
        tr.appendChild(deleteCell);
        taskTable.appendChild(tr);
    }

    if (courses.length === 0) {
        emptyText.classList.add("show");
    } else {
        emptyText.classList.remove("show");
    }
}

function resetForm() {
    taskForm.reset();
    editingId = null;
    submitBtn.textContent = "Submit";
    submitBtn.classList.remove("update");
}

function startEdit(id) {
    let courses = getCourses();
    let course = courses.find(function (item) {
        return item.id === id;
    });

    if (!course) return;

    editingId = id;
    contentInput.value = course.content;
    dueDateInput.value = course.dueDate;
    statusInput.value = course.status;
    assignedInput.value = course.assignedTo;
    submitBtn.textContent = "Update";
    submitBtn.classList.add("update");
    contentInput.focus();
    render();
}

function deleteCourse(id) {
    let courses = getCourses();
    let course = courses.find(function (item) {
        return item.id === id;
    });

    if (!course) return;

    if (confirm("Bạn có chắc muốn xóa \"" + course.content + "\"?")) {
        courses = courses.filter(function (item) {
            return item.id !== id;
        });
        saveCourses(courses);

        if (editingId === id) {
            resetForm();
        }

        render();
    }
}

taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    let content = contentInput.value.trim();
    let dueDate = dueDateInput.value;
    let status = statusInput.value;
    let assignedTo = assignedInput.value.trim();

    if (content === "" || dueDate === "" || status === "" || assignedTo === "") {
        alert("Vui lòng nhập đầy đủ thông tin!");
        return;
    }

    let courses = getCourses();

    if (editingId === null) {
        let maxId = 0;
        for (let i = 0; i < courses.length; i++) {
            if (courses[i].id > maxId) {
                maxId = courses[i].id;
            }
        }

        courses.push({
            id: maxId + 1,
            content: content,
            dueDate: dueDate,
            status: status,
            assignedTo: assignedTo,
        });
    } else {
        for (let i = 0; i < courses.length; i++) {
            if (courses[i].id === editingId) {
                courses[i].content = content;
                courses[i].dueDate = dueDate;
                courses[i].status = status;
                courses[i].assignedTo = assignedTo;
                break;
            }
        }
    }

    saveCourses(courses);
    resetForm();
    render();
});

render();
