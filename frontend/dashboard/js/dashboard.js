
/* =============================================
   DASHBOARD DATA
============================================= */

let dashboardTasks = [];

let progressGraphCounts = {
    total: 0,
    completed: 0,
    ongoing: 0,
    pending: 0
};

let selectedProgressStatus = null;
let resetProgressGraph = null;
let progressMenuOutsideClickAttached = false;


/* =============================================
   INITIALIZE DASHBOARD
============================================= */

async function initializeDashboard() {

    displayDashboardDate();

    const monthInput =
        document.getElementById("dashboard-month");

    if (monthInput) {

        const today = new Date();

        monthInput.value =
            `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;

        monthInput.addEventListener(
            "change",
            updateMonthlyDashboard
        );
    }

    let loggedInUser;

    try {

        loggedInUser = JSON.parse(
            sessionStorage.getItem("loggedInUser") || "null"
        );

    } catch (error) {

        console.error("Invalid login session:", error);

    }

    if (!loggedInUser || !loggedInUser.userId) {

        console.error("User is not logged in.");
        return;

    }

    try {

        const taskData =
            await getAllTasks(loggedInUser.userId);

        if (!Array.isArray(taskData)) {

            throw new Error(
                "Invalid task data received from backend."
            );

        }

        dashboardTasks = taskData;

        updateMonthlyDashboard();

        renderUpcomingDeadlines(dashboardTasks);

        renderRecentActivity(dashboardTasks);

        console.log("Dashboard data loaded successfully!");

    } catch (error) {

        console.error("Dashboard loading error:", error);

        if (typeof showToast === "function") {

            showToast(
                "Unable to load dashboard data.",
                "error"
            );

        }

    }

}


/* =============================================
   NORMALIZE TASK STATUS
============================================= */

function getTaskStatus(task) {

    return String(task.status || "")
        .trim()
        .toLowerCase()
        .replace(/_/g, "-");

}


/* =============================================
   DISPLAY CURRENT DATE
============================================= */

function displayDashboardDate() {

    const dateElement =
        document.getElementById("current-date");

    if (!dateElement) return;

    dateElement.textContent = new Date().toLocaleDateString(
        "en-IN",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

}


/* =============================================
   GET TASKS FOR SELECTED MONTH
============================================= */

function getTasksForSelectedMonth() {

    const monthInput =
        document.getElementById("dashboard-month");

    if (!monthInput || !monthInput.value) {
        return [];
    }

    const selectedMonth = monthInput.value;

    return dashboardTasks.filter(task => {

        if (!task.dueDate) return false;

        return String(task.dueDate).slice(0, 7) === selectedMonth;

    });

}


/* =============================================
   UPDATE MONTHLY DASHBOARD
============================================= */

function updateMonthlyDashboard() {

    const monthlyTasks = getTasksForSelectedMonth();

    updateDashboardStatistics(monthlyTasks);

    renderTaskProgress(monthlyTasks);

    console.log("Monthly dashboard updated:", {
        month: document.getElementById("dashboard-month")?.value,
        total: monthlyTasks.length
    });

}


/* =============================================
   UPDATE DASHBOARD STATISTICS
============================================= */

function updateDashboardStatistics(taskList) {

    const total = taskList.length;

    const completed = taskList.filter(
        task => getTaskStatus(task) === "completed"
    ).length;

    const pending = taskList.filter(
        task => getTaskStatus(task) === "pending"
    ).length;

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const overdue = taskList.filter(task => {

        if (
            getTaskStatus(task) === "completed" ||
            !task.dueDate
        ) {
            return false;
        }

        const dueDate =
            new Date(task.dueDate + "T00:00:00");

        if (Number.isNaN(dueDate.getTime())) {
            return false;
        }

        return dueDate < today;

    }).length;

    const totalElement =
        document.getElementById("total-tasks");

    const completedElement =
        document.getElementById("completed-tasks");

    const pendingElement =
        document.getElementById("pending-tasks");

    const overdueElement =
        document.getElementById("overdue-tasks");

    if (totalElement) {
        totalElement.textContent = total;
    }

    if (completedElement) {
        completedElement.textContent = completed;
    }

    if (pendingElement) {
        pendingElement.textContent = pending;
    }

    if (overdueElement) {
        overdueElement.textContent = overdue;
    }

}


/* =============================================
   RENDER DYNAMIC TASK PROGRESS
============================================= */

function renderTaskProgress(taskList) {

    const total = taskList.length;

    const completed = taskList.filter(
        task => getTaskStatus(task) === "completed"
    ).length;

    const ongoing = taskList.filter(
        task => getTaskStatus(task) === "in-progress"
    ).length;

    const pending = taskList.filter(
        task => getTaskStatus(task) === "pending"
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    const progressCircle =
        document.getElementById("progress-circle");

    const percentageElement =
        document.getElementById("progress-percentage");

    const completedElement =
        document.getElementById("progress-completed");

    const ongoingElement =
        document.getElementById("progress-ongoing");

    const pendingElement =
        document.getElementById("progress-pending");

    if (progressCircle) {

        progressCircle.style.setProperty(
            "--progress",
            percentage + "%"
        );

    }

    if (percentageElement) {
        percentageElement.textContent = percentage + "%";
    }

    if (completedElement) {
        completedElement.textContent = completed;
    }

    if (ongoingElement) {
        ongoingElement.textContent = ongoing;
    }

    if (pendingElement) {
        pendingElement.textContent = pending;
    }

    initializeProgressGraph({
        total,
        completed,
        ongoing,
        pending
    });

    console.log("Task progress updated:", {
        total,
        completed,
        ongoing,
        pending,
        percentage
    });

}


/* =============================================
   INTERACTIVE TASK PROGRESS GRAPH
============================================= */

function initializeProgressGraph(counts) {

    const progressCircle =
        document.getElementById("progress-circle");

    const percentageElement =
        document.getElementById("progress-percentage");

    const labelElement =
        document.getElementById("progress-label");

    const progressItems =
        document.querySelectorAll("[data-progress-status]");

    if (
        !progressCircle ||
        !percentageElement ||
        !labelElement ||
        progressItems.length === 0
    ) {

        console.error(
            "Progress graph elements not found. Check task-progress.html."
        );

        return;

    }

    // Keep the latest counts available to click handlers.
    progressGraphCounts = { ...counts };

    const statusData = {

        completed: {
            label: "Completed",
            color: "#16a36a",
            get count() {
                return progressGraphCounts.completed;
            }
        },

        "in-progress": {
            label: "In Progress",
            color: "#3155d9",
            get count() {
                return progressGraphCounts.ongoing;
            }
        },

        pending: {
            label: "Pending",
            color: "#f59e0b",
            get count() {
                return progressGraphCounts.pending;
            }
        }

    };

    // UPDATE GRAPH DISPLAY
    function updateGraph(status) {

        const selectedData = status
            ? statusData[status]
            : {
                count: progressGraphCounts.completed,
                label: "Completed",
                color: "var(--primary-color)"
            };

        const total = progressGraphCounts.total;

        const percentage = total === 0
            ? 0
            : Math.round(
                (selectedData.count / total) * 100
            );

        progressCircle.style.setProperty(
            "--progress",
            percentage + "%"
        );

        progressCircle.style.setProperty(
            "--progress-color",
            selectedData.color
        );

        percentageElement.textContent =
            percentage + "%";

        labelElement.textContent =
            selectedData.label;

        progressItems.forEach(button => {

            const isSelected =
                button.dataset.progressStatus === status;

            button.classList.toggle(
                "active",
                status !== null && isSelected
            );

            button.classList.toggle(
                "dimmed",
                status !== null && !isSelected
            );

            button.setAttribute(
                "aria-pressed",
                String(status !== null && isSelected)
            );

        });

    }

    // Make reset available to the dropdown.
    resetProgressGraph = function () {

        selectedProgressStatus = null;
        updateGraph(null);

    };

    // ATTACH CATEGORY CLICK EVENTS
    progressItems.forEach(button => {

        if (button.dataset.graphListener === "true") {
            return;
        }

        button.dataset.graphListener = "true";

        button.addEventListener("click", function () {

            const clickedStatus =
                this.dataset.progressStatus;

            selectedProgressStatus =
                selectedProgressStatus === clickedStatus
                    ? null
                    : clickedStatus;

            updateGraph(selectedProgressStatus);

        });

    });

    // Reset graph when selected month changes.
    resetProgressGraph();

    // Initialize the three-dot dropdown.
    initializeProgressMenu();

}


/* =============================================
   TASK PROGRESS DROPDOWN MENU
============================================= */

function initializeProgressMenu() {

    const menuButton =
        document.getElementById("task-progress-menu-button");

    const dropdown =
        document.getElementById("task-progress-dropdown");

    if (!menuButton || !dropdown) {
        return;
    }

    // OPEN / CLOSE DROPDOWN
    menuButton.addEventListener("click", function (event) {

        event.stopPropagation();

        const isOpen =
            !dropdown.hidden;

        dropdown.hidden = isOpen;

        menuButton.setAttribute(
            "aria-expanded",
            String(!isOpen)
        );

    });

    // HANDLE DROPDOWN ACTIONS
    dropdown.addEventListener("click", function (event) {

        const actionButton =
            event.target.closest("[data-progress-action]");

        if (!actionButton) return;

        const action =
            actionButton.dataset.progressAction;

        if (action === "reset") {

            if (typeof resetProgressGraph === "function") {
                resetProgressGraph();
            }

            closeProgressMenu();

        }

        if (action === "view-tasks") {

            closeProgressMenu();

            if (typeof loadPage === "function") {

                loadPage("tasks/tasks.html");

            } else {

                console.error("loadPage() function is unavailable.");

            }

        }

    });

    // ATTACH OUTSIDE CLICK LISTENER ONLY ONCE
    if (!progressMenuOutsideClickAttached) {

        document.addEventListener("click", function (event) {

            const currentButton =
                document.getElementById("task-progress-menu-button");

            const currentDropdown =
                document.getElementById("task-progress-dropdown");

            if (
                currentButton &&
                currentDropdown &&
                !currentButton.contains(event.target) &&
                !currentDropdown.contains(event.target)
            ) {

                currentDropdown.hidden = true;

                currentButton.setAttribute(
                    "aria-expanded",
                    "false"
                );

            }

        });

        progressMenuOutsideClickAttached = true;

    }

}


/* =============================================
   CLOSE PROGRESS MENU
============================================= */

function closeProgressMenu() {

    const menuButton =
        document.getElementById("task-progress-menu-button");

    const dropdown =
        document.getElementById("task-progress-dropdown");

    if (dropdown) {
        dropdown.hidden = true;
    }

    if (menuButton) {

        menuButton.setAttribute(
            "aria-expanded",
            "false"
        );

    }

}


/* =============================================
   RENDER UPCOMING DEADLINES
============================================= */

function renderUpcomingDeadlines(taskList) {

    const container = document.getElementById(
        "upcoming-deadlines-list"
    );

    if (!container) return;

    container.innerHTML = "";

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);

    tomorrow.setDate(tomorrow.getDate() + 1);

    const upcomingTasks = taskList
        .filter(task => {

            if (!task.dueDate) return false;

            if (getTaskStatus(task) === "completed") {
                return false;
            }

            const dueDate = new Date(
                task.dueDate + "T00:00:00"
            );

            if (Number.isNaN(dueDate.getTime())) {
                return false;
            }

            return dueDate >= today;

        })
        .sort((a, b) => {

            return new Date(a.dueDate + "T00:00:00") -
                new Date(b.dueDate + "T00:00:00");

        })
        .slice(0, 3);

    if (upcomingTasks.length === 0) {

        const emptyMessage =
            document.createElement("p");

        emptyMessage.className =
            "deadline-empty-message";

        emptyMessage.textContent =
            "No upcoming deadlines.";

        container.appendChild(emptyMessage);

        return;

    }

    upcomingTasks.forEach(task => {

        const dueDate = new Date(
            task.dueDate + "T00:00:00"
        );

        let dateLabel;

        if (dueDate.getTime() === today.getTime()) {

            dateLabel = "Today";

        } else if (dueDate.getTime() === tomorrow.getTime()) {

            dateLabel = "Tomorrow";

        } else {

            dateLabel = dueDate.toLocaleDateString(
                "en-IN",
                {
                    day: "numeric",
                    month: "short"
                }
            );

        }

        const deadlineItem =
            document.createElement("div");

        deadlineItem.className = "deadline-item";

        const iconContainer =
            document.createElement("div");

        iconContainer.className =
            "deadline-icon assignment-icon";

        iconContainer.innerHTML =
            '<i class="bi bi-file-earmark-text"></i>';

        const deadlineInfo =
            document.createElement("div");

        deadlineInfo.className = "deadline-info";

        const title =
            document.createElement("h4");

        title.textContent =
            task.title || "Untitled Task";

        const subject =
            document.createElement("p");

        subject.textContent =
            task.subject || "General";

        deadlineInfo.appendChild(title);
        deadlineInfo.appendChild(subject);

        const dateElement =
            document.createElement("span");

        dateElement.className = "deadline-date";
        dateElement.textContent = dateLabel;

        deadlineItem.appendChild(iconContainer);
        deadlineItem.appendChild(deadlineInfo);
        deadlineItem.appendChild(dateElement);

        container.appendChild(deadlineItem);

    });

}


/* =============================================
   RENDER RECENT ACTIVITY
============================================= */

function renderRecentActivity(taskList) {

    const container = document.getElementById(
        "recent-activity-list"
    );

    if (!container) return;

    container.innerHTML = "";

    const recentTasks = [...taskList]

        .map(task => {

            const createdTime = task.createdAt
                ? new Date(task.createdAt)
                : null;

            const updatedTime = task.updatedAt
                ? new Date(task.updatedAt)
                : null;

            const wasUpdated =
                createdTime &&
                updatedTime &&
                updatedTime > createdTime;

            return {

                ...task,

                activityTime: wasUpdated
                    ? updatedTime
                    : createdTime,

                activityType: wasUpdated
                    ? "updated"
                    : "created"

            };

        })

        .filter(task => {

            return task.activityTime &&
                !Number.isNaN(task.activityTime.getTime());

        })

        .sort((a, b) => {

            return b.activityTime - a.activityTime;

        })

        .slice(0, 3);

    if (recentTasks.length === 0) {

        const emptyMessage =
            document.createElement("p");

        emptyMessage.className =
            "activity-empty-message";

        emptyMessage.textContent =
            "No recent activity available.";

        container.appendChild(emptyMessage);

        return;

    }

    recentTasks.forEach(task => {

        const activityItem =
            document.createElement("div");

        activityItem.className = "activity-item";

        const iconContainer =
            document.createElement("div");

        const activityInfo =
            document.createElement("div");

        activityInfo.className = "activity-info";

        const title =
            document.createElement("h4");

        const activityDescription =
            task.activityType === "created"
                ? "New task created: "
                : "Task updated: ";

        title.textContent =
            activityDescription +
            (task.title || "Untitled Task");

        const date =
            document.createElement("p");

        date.textContent =
            formatActivityDate(task.activityTime);

        if (task.activityType === "created") {

            iconContainer.className =
                "activity-icon activity-created";

            iconContainer.innerHTML =
                '<i class="bi bi-plus-lg"></i>';

        } else {

            iconContainer.className =
                "activity-icon activity-updated";

            iconContainer.innerHTML =
                '<i class="bi bi-pencil"></i>';

        }

        activityInfo.appendChild(title);
        activityInfo.appendChild(date);

        activityItem.appendChild(iconContainer);
        activityItem.appendChild(activityInfo);

        container.appendChild(activityItem);

    });

}


/* =============================================
   FORMAT ACTIVITY DATE
============================================= */

function formatActivityDate(date) {

    return date.toLocaleString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit"
        }
    );

}
