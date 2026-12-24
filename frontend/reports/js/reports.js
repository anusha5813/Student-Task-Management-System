
// =============================================
// REPORTS INITIALIZATION
// =============================================

function initializeReports() {

    const refreshButton = document.getElementById("refresh-reports");

    if (!refreshButton) {
        console.error("Reports page elements not found!");
        return;
    }

    refreshButton.addEventListener("click", function () {
        renderReports();
    });

    renderReports();

    console.log("Reports initialized successfully!");
}


// =============================================
// RENDER ALL REPORTS
// =============================================

function renderReports() {

    if (typeof tasks === "undefined") {
        console.error("Tasks data is not available!");
        return;
    }

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.status === "completed"
    ).length;

    const pending = tasks.filter(
        task => task.status !== "completed"
    ).length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdue = tasks.filter(task => {

        const dueDate = new Date(task.dueDate + "T00:00:00");

        return task.status !== "completed" && dueDate < today;

    }).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    // SUMMARY CARDS

    document.getElementById("report-total").textContent = total;
    document.getElementById("report-completed").textContent = completed;
    document.getElementById("report-pending").textContent = pending;
    document.getElementById("report-overdue").textContent = overdue;


    // COMPLETION PROGRESS

    document.getElementById("completion-percentage").textContent =
        percentage + "%";

    document.getElementById("progress-completed").textContent =
        completed;

    document.getElementById("progress-pending").textContent =
        pending;

    document.getElementById("completion-circle").style.background =
        `conic-gradient(#6258d8 ${percentage}%, #edf0f5 ${percentage}%)`;


    // OTHER REPORTS

    renderPriorityReport();
    renderSubjectReport();

}


// =============================================
// PRIORITY REPORT
// =============================================

function renderPriorityReport() {

    const container = document.getElementById("priority-report");

    const priorities = ["high", "medium", "low"];

    const total = tasks.length;

    container.innerHTML = priorities.map(priority => {

        const count = tasks.filter(
            task => task.priority === priority
        ).length;

        const percentage = total === 0
            ? 0
            : Math.round((count / total) * 100);

        return `
            <div class="priority-item">

                <div class="priority-item-header">
                    <span>${priority.charAt(0).toUpperCase() + priority.slice(1)} Priority</span>
                    <strong>${count} Tasks (${percentage}%)</strong>
                </div>

                <div class="priority-track">
                    <div
                        class="priority-fill ${priority}"
                        style="width: ${percentage}%">
                    </div>
                </div>

            </div>
        `;

    }).join("");

    if (total === 0) {
        container.innerHTML =
            `<p class="report-empty-message">No tasks available.</p>`;
    }

}


// =============================================
// SUBJECT-WISE REPORT
// =============================================

function renderSubjectReport() {

    const container = document.getElementById("subject-report");

    const subjectCounts = {};

    tasks.forEach(task => {

        const subject = task.subject || "Other";

        subjectCounts[subject] =
            (subjectCounts[subject] || 0) + 1;

    });

    const subjects = Object.entries(subjectCounts);

    if (subjects.length === 0) {

        container.innerHTML =
            `<p class="report-empty-message">No subject data available.</p>`;

        return;
    }

    const maximum = Math.max(...subjects.map(item => item[1]));

    container.innerHTML = `
        <div class="subject-report-list">

            ${subjects.map(([subject, count]) => {

                const percentage = Math.round(
                    (count / maximum) * 100
                );

                return `
                    <div class="subject-item">

                        <div class="subject-item-header">
                            <span>${escapeReportText(subject)}</span>
                            <strong>${count} Tasks</strong>
                        </div>

                        <div class="subject-track">
                            <div
                                class="subject-fill"
                                style="width: ${percentage}%">
                            </div>
                        </div>

                    </div>
                `;

            }).join("")}

        </div>
    `;

}


// =============================================
// SAFE TEXT DISPLAY
// =============================================

function escapeReportText(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}
