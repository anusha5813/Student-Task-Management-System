
// =============================================
// TASK DATA
// =============================================

const tasks = [];


// =============================================
// INITIALIZE TASKS
// =============================================

async function initializeTasks() {

    const loggedInUser = JSON.parse(
        sessionStorage.getItem("loggedInUser") || "null"
    );

    if (!loggedInUser || !loggedInUser.userId) {

        showToast("Please log in to view your tasks.", "warning");

        return;

    }

    try {

        // FETCH TASKS FROM BACKEND
        const response = await getAllTasks(loggedInUser.userId);

        // VALIDATE BACKEND RESPONSE
        if (!Array.isArray(response)) {
            throw new Error("Invalid task data received from server.");
        }

        // FORMAT TASK DATA
        const formattedTasks = response.map(task => ({

            id: task.taskId,

            title: task.title || "",

            description: task.description || "",

            subject: task.subject || "",

            dueDate: task.dueDate || "",

            priority: String(task.priority || "medium").toLowerCase(),

            status: String(task.status || "pending")
                .toLowerCase()
                .replace(/_/g, "-")

        }));

        // UPDATE GLOBAL TASK ARRAY
        tasks.splice(0, tasks.length, ...formattedTasks);

        // DISPLAY TASKS
        renderTasks(tasks);

        // UPDATE SUMMARY
        updateTaskSummary(tasks);

        // INITIALIZE FILTERS
        if (typeof initializeTaskFilters === "function") {
            initializeTaskFilters();
        }

        console.log("Tasks loaded successfully!");

    }

    catch (error) {

        console.error("Failed to load tasks:", error);

        showToast(
            "Unable to load tasks: " + error.message,
            "error"
        );

    }

}


// =============================================
// RENDER TASKS USING REUSABLE TEMPLATE
// =============================================

function renderTasks(taskList) {

    const container =
        document.getElementById("tasks-list-container");

    const emptyMessage =
        document.getElementById("empty-tasks-message");

    const countElement =
        document.getElementById("displayed-task-count");

    const template =
        document.getElementById("task-card-template");

    if (!container) {

        console.error("Task list container not found!");

        return;

    }

    if (!template || !template.content) {

        console.error("Task card template not found!");

        container.innerHTML =
            "<p>Unable to load task cards. Please check the template.</p>";

        return;

    }

    // CLEAR OLD TASK CARDS
    container.innerHTML = "";

    // HANDLE EMPTY TASK LIST
    if (!taskList || taskList.length === 0) {

        if (emptyMessage) {
            emptyMessage.hidden = false;
        }

        if (countElement) {
            countElement.textContent = "0 Tasks";
        }

        return;

    }

    if (emptyMessage) {
        emptyMessage.hidden = true;
    }

    // CREATE EACH TASK CARD
    taskList.forEach(task => {

        // CLONE TEMPLATE
        const taskCard =
            template.content.cloneNode(true);

        const card =
            taskCard.querySelector(".task-card");

        if (!card) {

            console.error("Task card element missing in template.");

            return;

        }

        // TASK TITLE
        const titleElement =
            card.querySelector(".task-title");

        if (titleElement) {
            titleElement.textContent = task.title;
        }

        // TASK DESCRIPTION
        const description =
            card.querySelector(".task-description");

        if (description) {

            description.textContent = task.description;

            description.hidden = !task.description;

        }

        // TASK SUBJECT
        const subject =
            card.querySelector(".task-subject");

        if (subject) {

            subject.append(
                document.createTextNode(
                    " " + (task.subject || "No subject")
                )
            );

        }

        // TASK DUE DATE
        const dueDate =
            card.querySelector(".task-due-date");

        if (dueDate) {

            dueDate.append(
                document.createTextNode(
                    " " + formatTaskDate(task.dueDate)
                )
            );

        }

        // PRIORITY
        const priorityBadge =
            card.querySelector(".priority-badge");

        if (priorityBadge) {

            priorityBadge.textContent =
                task.priority + " priority";

            priorityBadge.classList.add(
                "priority-" + task.priority
            );

        }

        // STATUS
        const statusBadge =
            card.querySelector(".status-badge");

        if (statusBadge) {

            statusBadge.textContent =
                formatTaskStatus(task.status);

            statusBadge.classList.add(
                "status-" + task.status
            );

        }

        // COMPLETED TASK STYLE
        if (task.status === "completed") {

            card.classList.add("completed");

        }

        // SET TASK ID FOR ACTION BUTTONS
        card.querySelectorAll("[data-action]").forEach(button => {

            button.dataset.id = task.id;

        });

        // UPDATE CHECKBOX ICON
        const statusButton =
            card.querySelector('[data-action="toggle-status"]');

        if (statusButton) {

            const statusIcon =
                statusButton.querySelector("i");

            if (statusIcon) {

                statusIcon.className =
                    task.status === "completed"
                        ? "bi bi-check-circle-fill"
                        : "bi bi-circle";

            }

        }

        // ADD CARD TO TASK CONTAINER
        container.appendChild(taskCard);

    });

    // UPDATE DISPLAYED TASK COUNT
    if (countElement) {

        countElement.textContent =
            `${taskList.length} Tasks`;

    }

}


// =============================================
// FORMAT TASK DATE
// =============================================

function formatTaskDate(date) {

    if (!date) {
        return "No due date";
    }

    const dateObject = new Date(date + "T00:00:00");

    if (Number.isNaN(dateObject.getTime())) {
        return "Invalid date";
    }

    return dateObject.toLocaleDateString("en-IN", {

        day: "numeric",

        month: "short",

        year: "numeric"

    });

}


// =============================================
// FORMAT TASK STATUS
// =============================================

function formatTaskStatus(status) {

    return String(status || "pending")
        .split("-")
        .map(word =>
            word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join(" ");

}


// =============================================
// UPDATE TASK SUMMARY
// =============================================

function updateTaskSummary(taskList) {

    const total = taskList.length;

    const completed = taskList.filter(task =>
        task.status === "completed"
    ).length;

    const pending = taskList.filter(task =>
        task.status === "pending"
    ).length;

    // GET TODAY'S DATE
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    // CALCULATE OVERDUE TASKS
    const overdue = taskList.filter(task => {

        if (
            task.status === "completed" ||
            !task.dueDate
        ) {
            return false;
        }

        const dueDate = new Date(task.dueDate + "T00:00:00");

        return !Number.isNaN(dueDate.getTime()) &&
            dueDate < today;

    }).length;


    // UPDATE TOTAL TASKS
    const totalElement =
        document.getElementById("task-total-count");

    if (totalElement) {
        totalElement.textContent = total;
    }


    // UPDATE COMPLETED TASKS
    const completedElement =
        document.getElementById("task-completed-count");

    if (completedElement) {
        completedElement.textContent = completed;
    }


    // UPDATE PENDING TASKS
    const pendingElement =
        document.getElementById("task-pending-count");

    if (pendingElement) {
        pendingElement.textContent = pending;
    }


    // UPDATE OVERDUE TASKS
    const overdueElement =
        document.getElementById("task-overdue-count");

    if (overdueElement) {
        overdueElement.textContent = overdue;
    }

}
