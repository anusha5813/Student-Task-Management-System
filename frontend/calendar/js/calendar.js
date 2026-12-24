
// =============================================
// CALENDAR DATA
// =============================================

let calendarDate = new Date();

let selectedCalendarDate = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth(),
    calendarDate.getDate()
);

let calendarTasks = [];


// =============================================
// INITIALIZE CALENDAR
// =============================================

async function initializeCalendar() {

    const previousButton = document.getElementById("previous-month");
    const nextButton = document.getElementById("next-month");
    const todayButton = document.getElementById("today-button");

    if (!previousButton || !nextButton || !todayButton) {
        console.error("Calendar elements not found!");
        return;
    }

    let loggedInUser;

    try {
        loggedInUser = JSON.parse(
            sessionStorage.getItem("loggedInUser") || "null"
        );
    } catch (error) {
        console.error("Unable to read logged-in user:", error);
    }

    if (!loggedInUser || !loggedInUser.userId) {
        console.error("User is not logged in!");
        return;
    }

    try {

        // Fetch tasks from backend
        const response = await getAllTasks(loggedInUser.userId);

        calendarTasks = Array.isArray(response) ? response : [];

        // Previous month
        previousButton.addEventListener("click", function () {
            changeCalendarMonth(-1);
        });

        // Next month
        nextButton.addEventListener("click", function () {
            changeCalendarMonth(1);
        });

        // Today button
        todayButton.addEventListener("click", function () {

            calendarDate = new Date();

            selectedCalendarDate = new Date(
                calendarDate.getFullYear(),
                calendarDate.getMonth(),
                calendarDate.getDate()
            );

            renderCalendar();

        });

        renderCalendar();

        console.log("Calendar initialized successfully!");
        console.log("Calendar tasks loaded:", calendarTasks);

    } catch (error) {

        console.error("Calendar loading error:", error);

        const taskList = document.getElementById("calendar-task-list");

        if (taskList) {
            taskList.textContent = "Unable to load calendar tasks.";
        }

        if (typeof showToast === "function") {
            showToast("Unable to load calendar tasks.", "error");
        }

    }

}


// =============================================
// CHANGE CALENDAR MONTH
// =============================================

function changeCalendarMonth(direction) {

    const currentDay = selectedCalendarDate.getDate();

    const newMonthDate = new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth() + direction,
        1
    );

    calendarDate = newMonthDate;

    const lastDay = new Date(
        newMonthDate.getFullYear(),
        newMonthDate.getMonth() + 1,
        0
    ).getDate();

    selectedCalendarDate = new Date(
        newMonthDate.getFullYear(),
        newMonthDate.getMonth(),
        Math.min(currentDay, lastDay)
    );

    renderCalendar();

}


// =============================================
// RENDER CALENDAR
// =============================================

function renderCalendar() {

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const monthTitle = document.getElementById("current-month");
    const calendarDates = document.getElementById("calendar-dates");

    if (!monthTitle || !calendarDates) return;

    monthTitle.textContent = calendarDate.toLocaleDateString(
        "en-IN",
        {
            month: "long",
            year: "numeric"
        }
    );

    calendarDates.innerHTML = "";

    const firstDay = new Date(year, month, 1).getDay();

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const daysInPreviousMonth = new Date(year, month, 0).getDate();

    const today = new Date();

    const todayKey = getCalendarDateKey(today);
    const selectedKey = getCalendarDateKey(selectedCalendarDate);

    for (let i = 0; i < 42; i++) {

        let date;
        let currentMonth = true;

        if (i < firstDay) {

            date = daysInPreviousMonth - firstDay + i + 1;
            currentMonth = false;

        } else if (i >= firstDay + daysInMonth) {

            date = i - (firstDay + daysInMonth) + 1;
            currentMonth = false;

        } else {

            date = i - firstDay + 1;

        }

        const cellDate = currentMonth
            ? new Date(year, month, date)
            : i < firstDay
                ? new Date(year, month - 1, date)
                : new Date(year, month + 1, date);

        const dateKey = getCalendarDateKey(cellDate);

        const dayElement = document.createElement("div");

        dayElement.className = "calendar-day";

        if (!currentMonth) {
            dayElement.classList.add("other-month");
        }

        if (dateKey === todayKey) {
            dayElement.classList.add("today");
        }

        if (dateKey === selectedKey) {
            dayElement.classList.add("selected");
        }

        dayElement.innerHTML = `
            <div class="day-number">${date}</div>
            <div class="calendar-task-dots">
                ${getTaskDots(dateKey)}
            </div>
        `;

        // Select calendar date
        dayElement.addEventListener("click", function () {

            selectedCalendarDate = new Date(cellDate);

            calendarDate = new Date(
                cellDate.getFullYear(),
                cellDate.getMonth(),
                1
            );

            renderCalendar();

        });

        calendarDates.appendChild(dayElement);

    }

    displayCalendarTasks(
        getCalendarDateKey(selectedCalendarDate)
    );

}


// =============================================
// FORMAT CALENDAR DATE
// =============================================

function getCalendarDateKey(date) {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// =============================================
// NORMALIZE TASK STATUS
// =============================================

function normalizeCalendarStatus(status) {

    return String(status || "")
        .trim()
        .toLowerCase()
        .replace(/_/g, "-");

}


// =============================================
// DISPLAY TASK DOTS
// =============================================

function getTaskDots(dateKey) {

    const statusClasses = {
        pending: "pending",
        "in-progress": "in-progress",
        completed: "completed"
    };

    return calendarTasks
        .filter(task => task.dueDate === dateKey)
        .map(task => {

            const status = normalizeCalendarStatus(task.status);

            const statusClass = statusClasses[status] || "pending";

            return `<span class="${statusClass}"></span>`;

        })
        .join("");

}


// =============================================
// DISPLAY TASKS FOR SELECTED DATE
// =============================================

function displayCalendarTasks(dateKey) {

    const taskList = document.getElementById("calendar-task-list");

    const selectedDate = document.getElementById("selected-date");

    const taskCount = document.getElementById("selected-task-count");

    if (!taskList || !selectedDate || !taskCount) return;

    const date = new Date(dateKey + "T00:00:00");

    selectedDate.textContent = date.toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

    const dateTasks = calendarTasks.filter(
        task => task.dueDate === dateKey
    );

    taskCount.textContent = `${dateTasks.length} Tasks`;

    if (dateTasks.length === 0) {

        taskList.innerHTML = `
            <p class="calendar-empty-message">
                No tasks scheduled for this date.
            </p>
        `;

        return;
    }

    taskList.innerHTML = dateTasks.map(task => `

        <div class="calendar-task-item">

            <h4>${escapeCalendarText(task.title)}</h4>

            <p>${escapeCalendarText(task.subject || "General")}</p>

            <span class="calendar-task-status">
                ${escapeCalendarText(formatCalendarStatus(task.status))}
            </span>

        </div>

    `).join("");

}


// =============================================
// FORMAT TASK STATUS
// =============================================

function formatCalendarStatus(status) {

    const normalizedStatus = normalizeCalendarStatus(status);

    const statusNames = {

        pending: "Pending",

        "in-progress": "In Progress",

        completed: "Completed"

    };

    return statusNames[normalizedStatus] || "Unknown";

}


// =============================================
// ESCAPE HTML TEXT
// =============================================

function escapeCalendarText(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    })[character]);

}
