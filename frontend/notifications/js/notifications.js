
// =============================================
// NOTIFICATION DATA
// =============================================

let notificationPageData = [];


// =============================================
// INITIALIZE NOTIFICATION BELL
// =============================================

async function initializeNotifications() {

    const bellButton = document.getElementById("notification-button");
    const dropdown = document.getElementById("notification-dropdown");
    const markAllButton = document.getElementById("bell-mark-all-read");
    const notificationList = document.getElementById("bell-notification-list");

    if (!bellButton || !dropdown || !notificationList) {
        console.error("Notification bell elements not found!");
        return;
    }

    // OPEN / CLOSE DROPDOWN
    bellButton.addEventListener("click", function (event) {
        event.stopPropagation();
        dropdown.hidden = !dropdown.hidden;
    });

    // CLOSE WHEN CLICKING OUTSIDE
    document.addEventListener("click", function (event) {
        if (
            !dropdown.contains(event.target) &&
            !bellButton.contains(event.target)
        ) {
            dropdown.hidden = true;
        }
    });

    // MARK ALL AS READ
    if (markAllButton) {
        markAllButton.addEventListener("click", function () {

            notificationPageData.forEach(notification => {
                notification.read = true;
            });

            renderNotificationPage();
            renderBellNotifications();

        });
    }

    // CLICK NOTIFICATION IN BELL
    notificationList.addEventListener("click", function (event) {

        const notificationItem = event.target.closest(
            "[data-task-id]"
        );

        if (!notificationItem) return;

        const taskId = Number(notificationItem.dataset.taskId);

        if (taskId) {
            openTaskFromNotification(taskId);
        }

    });

    await loadNotificationData();
}


// =============================================
// LOAD NOTIFICATION DATA FROM BACKEND
// =============================================

async function loadNotificationData() {

    const notificationList =
        document.getElementById("bell-notification-list");

    const loggedInUser = JSON.parse(
        sessionStorage.getItem("loggedInUser") || "null"
    );

    if (!loggedInUser || !loggedInUser.userId) {

        if (notificationList) {
            notificationList.textContent =
                "Please log in to view notifications.";
        }

        return;
    }

    try {

        const tasks = await getAllTasks(loggedInUser.userId);

        const previousNotifications = notificationPageData;

        const newNotifications = generateTaskNotifications(tasks);

        // PRESERVE READ STATUS
        newNotifications.forEach(notification => {

            const previous = previousNotifications.find(
                item => item.id === notification.id
            );

            if (previous) {
                notification.read = previous.read;
            }

        });

        notificationPageData = newNotifications;

        renderBellNotifications();
        renderNotificationPage();

        console.log("Notifications loaded successfully!");

    } catch (error) {

        console.error("Notification loading error:", error);

        if (notificationList) {
            notificationList.textContent =
                "Unable to load notifications: " + error.message;
        }

    }
}


// =============================================
// GENERATE NOTIFICATIONS FROM TASKS
// =============================================

function generateTaskNotifications(tasks) {

    const notifications = [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    tasks.forEach(task => {

        const status = String(task.status || "")
            .toLowerCase()
            .replace(/_/g, "-");

        const dueDate = task.dueDate
            ? new Date(task.dueDate + "T00:00:00")
            : null;

        // COMPLETED TASK
        if (status === "completed") {

            notifications.push({
                id: `completed-${task.taskId}`,
                taskId: task.taskId,
                title: "Task Completed",
                message: `Your task "${task.title}" is completed.`,
                time: "Task update",
                icon: "bi-check-circle",
                read: false
            });

            return;
        }

        // OVERDUE TASK
        if (dueDate && dueDate < today) {

            notifications.push({
                id: `overdue-${task.taskId}`,
                taskId: task.taskId,
                title: "Overdue Task",
                message: `Your task "${task.title}" is overdue.`,
                time: "Action required",
                icon: "bi-exclamation-circle",
                read: false
            });

            return;
        }

        // UPCOMING DEADLINE
        if (dueDate) {

            const daysRemaining = Math.round(
                (dueDate - today) / (1000 * 60 * 60 * 24)
            );

            if (daysRemaining >= 0 && daysRemaining <= 3) {

                let timeLabel;

                if (daysRemaining === 0) {
                    timeLabel = "Due today";
                } else if (daysRemaining === 1) {
                    timeLabel = "Due tomorrow";
                } else {
                    timeLabel = `Due in ${daysRemaining} days`;
                }

                notifications.push({
                    id: `deadline-${task.taskId}`,
                    taskId: task.taskId,
                    title: "Upcoming Task Deadline",
                    message: `Your task "${task.title}" is approaching its deadline.`,
                    time: timeLabel,
                    icon: "bi-calendar-event",
                    read: false
                });

            }
        }

        // IN-PROGRESS TASK
        if (status === "in-progress") {

            notifications.push({
                id: `progress-${task.taskId}`,
                taskId: task.taskId,
                title: "Task In Progress",
                message: `Your task "${task.title}" is currently in progress.`,
                time: "Task update",
                icon: "bi-hourglass-split",
                read: true
            });

        }

    });

    return notifications;
}


// =============================================
// RENDER NOTIFICATION BELL DROPDOWN
// =============================================

function renderBellNotifications() {

    const list = document.getElementById("bell-notification-list");

    if (!list) return;

    const unreadCount = notificationPageData.filter(
        notification => !notification.read
    ).length;

    // UPDATE BELL BADGE
    const badge = document.querySelector(".notification-dot");

    if (badge) {

        badge.textContent = unreadCount > 9 ? "9+" : unreadCount;

        badge.style.display =
            unreadCount > 0 ? "flex" : "none";

    }

    // NO NOTIFICATIONS
    if (notificationPageData.length === 0) {

        list.innerHTML = `
            <p class="notification-empty">
                You're all caught up!
            </p>
        `;

        return;
    }

    // SHOW LATEST FIVE
    const latestNotifications = notificationPageData.slice(0, 5);

    list.innerHTML = latestNotifications.map(notification => `

        <div
            class="bell-notification-item ${notification.read ? "" : "unread"}"
            data-task-id="${notification.taskId}"
            title="Click to open this task">

            <div class="bell-notification-icon">
                <i class="bi ${escapeNotificationText(notification.icon)}"></i>
            </div>

            <div class="bell-notification-content">

                <h4>${escapeNotificationText(notification.title)}</h4>

                <p>${escapeNotificationText(notification.message)}</p>

                <small>${escapeNotificationText(notification.time)}</small>

            </div>

        </div>

    `).join("");

}


// =============================================
// INITIALIZE FULL NOTIFICATIONS PAGE
// =============================================

async function initializeNotificationsPage() {

    const filter = document.getElementById("notification-filter");
    const markAllButton = document.getElementById("mark-all-read");
    const list = document.getElementById("notifications-list");

    if (!filter || !markAllButton || !list) {
        console.error("Notifications page elements not found!");
        return;
    }

    const loggedInUser = JSON.parse(
        sessionStorage.getItem("loggedInUser") || "null"
    );

    if (!loggedInUser || !loggedInUser.userId) {
        list.textContent = "Please log in to view notifications.";
        return;
    }

    try {

        await loadNotificationData();

        // FILTER
        filter.addEventListener("change", renderNotificationPage);

        // MARK ALL AS READ
        markAllButton.addEventListener("click", function () {

            notificationPageData.forEach(notification => {
                notification.read = true;
            });

            renderNotificationPage();
            renderBellNotifications();

        });

        // NOTIFICATION CLICK ACTIONS
        list.addEventListener("click", function (event) {

            const actionButton = event.target.closest(
                "[data-notification-action]"
            );

            // MARK AS READ / DELETE
            if (actionButton) {

                const id = actionButton.dataset.id;
                const action = actionButton.dataset.notificationAction;

                const notification = notificationPageData.find(
                    item => item.id === id
                );

                if (!notification) return;

                if (action === "toggle") {
                    notification.read = !notification.read;
                }

                if (action === "delete") {

                    notificationPageData =
                        notificationPageData.filter(
                            item => item.id !== id
                        );

                }

                renderNotificationPage();
                renderBellNotifications();

                return;
            }

            // OPEN TASK WHEN MESSAGE IS CLICKED
            const notificationContent = event.target.closest(
                ".clickable-notification"
            );

            if (!notificationContent) return;

            const taskId = Number(notificationContent.dataset.taskId);

            if (taskId) {
                openTaskFromNotification(taskId);
            }

        });

        renderNotificationPage();

    } catch (error) {

        console.error("Notifications page error:", error);

        list.textContent =
            "Unable to load notifications: " + error.message;

    }
}


// =============================================
// RENDER FULL NOTIFICATIONS PAGE
// =============================================

function renderNotificationPage() {

    const list = document.getElementById("notifications-list");
    const filter = document.getElementById("notification-filter");
    const emptyMessage = document.getElementById("no-notifications");

    if (!list || !filter || !emptyMessage) return;

    const total = notificationPageData.length;

    const unread = notificationPageData.filter(
        item => !item.read
    ).length;

    const read = total - unread;

    const totalElement = document.getElementById("total-notifications");
    const unreadElement = document.getElementById("unread-notifications");
    const readElement = document.getElementById("read-notifications");

    if (totalElement) totalElement.textContent = total;
    if (unreadElement) unreadElement.textContent = unread;
    if (readElement) readElement.textContent = read;

    let filteredNotifications = notificationPageData;

    if (filter.value === "unread") {

        filteredNotifications = notificationPageData.filter(
            item => !item.read
        );

    } else if (filter.value === "read") {

        filteredNotifications = notificationPageData.filter(
            item => item.read
        );

    }

    if (filteredNotifications.length === 0) {

        list.innerHTML = "";
        emptyMessage.hidden = false;

        return;
    }

    emptyMessage.hidden = true;

    list.innerHTML = filteredNotifications.map(notification => `

        <div
    class="notification-page-item ${notification.read ? "" : "unread"} clickable-notification"
    data-task-id="${notification.taskId}"
    title="Click to open this task">

            <div class="notification-page-icon">
                <i class="bi ${escapeNotificationText(notification.icon)}"></i>
            </div>

            <div
                class="notification-page-content clickable-notification"
                data-task-id="${notification.taskId}"
                title="Click to open this task">

                <h4>${escapeNotificationText(notification.title)}</h4>

                <p>${escapeNotificationText(notification.message)}</p>

                <small>${escapeNotificationText(notification.time)}</small>

            </div>

            <div class="notification-page-actions">

                <button
                    type="button"
                    data-notification-action="toggle"
                    data-id="${escapeNotificationText(notification.id)}"
                    title="${notification.read ? "Mark as unread" : "Mark as read"}">

                    <i class="bi ${notification.read ? "bi-envelope" : "bi-envelope-open"}"></i>

                </button>

                <button
                    type="button"
                    data-notification-action="delete"
                    data-id="${escapeNotificationText(notification.id)}"
                    title="Delete notification">

                    <i class="bi bi-trash"></i>

                </button>

            </div>

        </div>

    `).join("");

}


// =============================================
// OPEN TASK FROM NOTIFICATION
// =============================================

async function openTaskFromNotification(taskId) {

    try {

        // NAVIGATE TO TASKS PAGE
        await loadPage("tasks/tasks.html");

        // FIND THE TASK EDIT BUTTON
        const editButton = document.querySelector(
            `[data-action="edit"][data-id="${taskId}"]`
        );

        if (!editButton) {
            alert("Task not found!");
            return;
        }

        // OPEN EXISTING EDIT MODAL
        editButton.click();

    } catch (error) {

        console.error("Unable to open task:", error);

        alert("Unable to open this task.");

    }
}


// =============================================
// SAFE TEXT DISPLAY
// =============================================

function escapeNotificationText(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    })[character]);

}
