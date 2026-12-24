
// =============================================
// APPLICATION INITIALIZATION
// =============================================

document.addEventListener("DOMContentLoaded", async () => {

    try {

        // 1. LOAD SIDEBAR
        await loadHTML(
            "shared/sidebar.html",
            "sidebar-container"
        );

        // 2. LOAD NAVBAR
        await loadHTML(
            "shared/navbar.html",
            "navbar-container"
        );

        // 3. LOAD DEFAULT PAGE
        await loadPage("dashboard/dashboard.html");

        // 4. LOAD NOTIFICATION PANEL
        await loadNotificationPanel();

        // 5. INITIALIZE SHARED FEATURES
        initializeSearch();

        console.log("Application loaded successfully!");

    } catch (error) {

        console.error("Application loading failed:", error);

    }

});


// =============================================
// REUSABLE HTML LOADER
// =============================================

async function loadHTML(filePath, elementId) {

    const response = await fetch(filePath);

    if (!response.ok) {
        throw new Error("Failed to load: " + filePath);
    }

    const element = document.getElementById(elementId);

    if (!element) {
        throw new Error("Element not found: " + elementId);
    }

    element.innerHTML = await response.text();

}


// =============================================
// REUSABLE PAGE LOADER
// =============================================

async function loadPage(pagePath) {

    const dashboardContainer =
        document.getElementById("dashboard-container");

    if (!dashboardContainer) {
        throw new Error("Page container not found!");
    }

    const response = await fetch(pagePath);

    if (!response.ok) {
        throw new Error("Page not found: " + pagePath);
    }

    dashboardContainer.innerHTML = await response.text();


    // =============================================
    // DASHBOARD PAGE INITIALIZATION
    // =============================================

    if (pagePath === "dashboard/dashboard.html") {

        if (typeof loadDashboardComponents === "function") {
            await loadDashboardComponents();
        }

        if (typeof initializeDashboard === "function") {
            await initializeDashboard();
        }

        console.log("Dashboard page initialized successfully!");

    }


    // =============================================
    // TASKS PAGE INITIALIZATION
    // =============================================

    if (pagePath === "tasks/tasks.html") {

        // 1. LOAD REUSABLE TASK CARD TEMPLATE
        await loadHTML(
            "tasks/components/task-card.html",
            "task-card-template-container"
        );

        // 2. LOAD TASK MODAL
        await loadHTML(
            "tasks/components/task-modal.html",
            "task-modal-container"
        );

        // 3. INITIALIZE TASK LIST AND FILTERS
        if (typeof initializeTasks === "function") {
            await initializeTasks();
        }

        // 4. INITIALIZE ADD TASK
        if (typeof initializeTaskCreate === "function") {
            initializeTaskCreate();
        }

        // 5. INITIALIZE EDIT TASK
        if (typeof initializeTaskEdit === "function") {
            initializeTaskEdit();
        }

        // 6. INITIALIZE DELETE TASK
        if (typeof initializeTaskDelete === "function") {
            initializeTaskDelete();
        }

        // 7. INITIALIZE TASK STATUS
        if (typeof initializeTaskStatus === "function") {
            initializeTaskStatus();
        }

        console.log("Tasks page initialized successfully!");

    }


    // =============================================
    // CALENDAR PAGE INITIALIZATION
    // =============================================

    if (pagePath === "calendar/calendar.html") {

        if (typeof initializeCalendar === "function") {
            initializeCalendar();
        }

        console.log("Calendar page initialized successfully!");

    }


    // =============================================
    // NOTIFICATIONS PAGE INITIALIZATION
    // =============================================

    if (pagePath === "notifications/notifications.html") {

        if (typeof initializeNotificationsPage === "function") {
            initializeNotificationsPage();
        }

        console.log("Notifications page initialized successfully!");

    }


    // =============================================
    // REPORTS PAGE INITIALIZATION
    // =============================================

    if (pagePath === "reports/reports.html") {

        if (typeof initializeReports === "function") {
            initializeReports();
        }

        console.log("Reports page initialized successfully!");

    }


    // =============================================
    // PROFILE PAGE INITIALIZATION
    // =============================================

    if (pagePath === "profile/profile.html") {

        if (typeof initializeProfile === "function") {
            initializeProfile();
        }

        console.log("Profile page initialized successfully!");

    }


    console.log("Page loaded:", pagePath);

}


// =============================================
// NAVIGATION
// =============================================

document.addEventListener("click", async function (event) {

    const link = event.target.closest("[data-page]");

    if (!link) return;

    event.preventDefault();

    const pagePath = link.getAttribute("data-page");

    if (!pagePath) return;

    try {

        await loadPage(pagePath);

        // UPDATE ACTIVE SIDEBAR LINK
        document.querySelectorAll(".menu-item").forEach(item => {

            item.classList.remove("active");

        });

        link.classList.add("active");

    } catch (error) {

        console.error("Navigation failed:", error);

    }

});


// =============================================
// DASHBOARD SEARCH
// =============================================

function initializeSearch() {

    const searchInput =
        document.getElementById("task-search");

    if (!searchInput) {
        console.error("Search input not found!");
        return;
    }

    searchInput.addEventListener("input", function () {

        const searchValue =
            this.value.trim().toLowerCase();

        const searchableItems =
            document.querySelectorAll(
                ".deadline-item, .activity-item"
            );

        searchableItems.forEach(item => {

            const itemText =
                item.textContent.toLowerCase();

            item.style.display =
                itemText.includes(searchValue) ? "" : "none";

        });

    });

    console.log("Search initialized successfully!");

}


// =============================================
// NOTIFICATION PANEL LOADER
// =============================================

async function loadNotificationPanel() {

    const response = await fetch(
        "notifications/notification-panel.html"
    );

    if (!response.ok) {
        throw new Error("Notification panel not found");
    }

    const notificationHTML = await response.text();

    document.body.insertAdjacentHTML(
        "beforeend",
        notificationHTML
    );

    if (typeof initializeNotifications === "function") {
        initializeNotifications();
    }

    console.log("Notification panel loaded!");

}
