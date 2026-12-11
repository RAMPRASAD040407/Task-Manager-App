
// ==========================================
// PART 1: SELECT HTML ELEMENTS AND INITIALIZE
// ==========================================

let tasks = loadTasks();

const form = document.getElementById("form");
const input = document.getElementById("text");
const list = document.getElementById("list");

const total = document.getElementById("total");
const completed = document.getElementById("completed");
const count = document.getElementById("count");

const status = document.getElementById("status");
const filterButtons = document.querySelector(".filters");
const clearButton = document.getElementById("clear-completed");

let currentFilter = "all";


// ==========================================
// PART 2: LOAD AND SAVE TASKS
// ==========================================

function loadTasks() {
    try {
        const storedTasks = JSON.parse(
            localStorage.getItem("tasks")
        );

        if (!Array.isArray(storedTasks)) {
            return [];
        }

        return storedTasks.filter(task =>
            task &&
            Number.isSafeInteger(task.id) &&
            typeof task.text === "string" &&
            typeof task.done === "boolean"
        );

    } catch (error) {
        return [];
    }
}

function saveTasks() {
    try {
        localStorage.setItem(
            "tasks",
            JSON.stringify(tasks)
        );

    } catch (error) {
        console.error("Unable to save tasks:", error);
        status.textContent = "Could not save tasks!";
    }
}


// ==========================================
// PART 3: DISPLAY TASKS (RENDER FUNCTION)
// ==========================================

function render() {

    list.replaceChildren();

    let visibleTasks = tasks.filter(task => {

        if (currentFilter === "active") {
            return !task.done;
        }

        if (currentFilter === "done") {
            return task.done;
        }

        return true;
    });

    visibleTasks.forEach(task => {

        const li = document.createElement("li");
        li.className = "task-item";

        if (task.done) {
            li.classList.add("done");
        }

        li.dataset.id = task.id;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;

        const span = document.createElement("span");
        span.className = "task-text";
        span.textContent = task.text;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        li.append(checkbox, span, deleteButton);
        list.append(li);
    });

    if (visibleTasks.length === 0) {
        const message = document.createElement("li");
        message.className = "empty-message";
        message.textContent = "No tasks to display!";
        list.append(message);
    }

    const completedTasks = tasks.filter(task => task.done).length;

    const remainingTasks = tasks.filter(task => !task.done).length;

    total.textContent = tasks.length;
    completed.textContent = completedTasks;
    count.textContent = remainingTasks;

    status.textContent = remainingTasks + " tasks remaining";
}


// ==========================================
// PART 4: ADD NEW TASKS
// ==========================================

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskText = input.value.trim();

    if (taskText === "") {
        return;
    }

    const newTask = {
        id: Date.now(),
        text: taskText,
        done: false
    };

    tasks.push(newTask);

    input.value = "";

    saveTasks();
    render();

});


// ==========================================
// PART 5: COMPLETE AND DELETE TASKS
// ==========================================

// Complete a task

list.addEventListener("change", function(event) {

    if (!event.target.matches('input[type="checkbox"]')) {
        return;
    }

    const li = event.target.closest("li");
    const id = Number(li.dataset.id);

    const task = tasks.find(task => task.id === id);

    if (task) {
        task.done = event.target.checked;

        saveTasks();
        render();
    }

});


// Delete a task

list.addEventListener("click", function(event) {

    if (!event.target.matches(".delete-btn")) {
        return;
    }

    const li = event.target.closest("li");
    const id = Number(li.dataset.id);

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    render();

});


// ==========================================
// PART 6: FILTERS AND CLEAR COMPLETED
// ==========================================

// All, Active and Done filters

filterButtons.addEventListener("click", function(event) {

    if (!event.target.matches(".filter-btn")) {
        return;
    }

    currentFilter = event.target.dataset.filter;

    document.querySelectorAll(".filter-btn").forEach(button => {
        button.classList.remove("active");
    });

    event.target.classList.add("active");

    render();

});


// Clear completed tasks

clearButton.addEventListener("click", function() {

    tasks = tasks.filter(task => !task.done);

    saveTasks();
    render();

});


// ==========================================
// INITIALIZE APPLICATION
// ==========================================

render();
