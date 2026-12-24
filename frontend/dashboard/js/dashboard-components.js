
/* =================================
   DASHBOARD COMPONENT LOADER
================================= */

async function loadDashboardComponents() {

    try {

        // Load Task Progress
        const progressResponse = await fetch(
            "dashboard/components/task-progress.html"
        );

        if (!progressResponse.ok) {
            throw new Error("Task Progress component not found");
        }

        document.getElementById(
            "task-progress-container"
        ).innerHTML = await progressResponse.text();


        // Load Upcoming Deadlines
        const deadlinesResponse = await fetch(
            "dashboard/components/upcoming-deadlines.html"
        );

        if (!deadlinesResponse.ok) {
            throw new Error("Upcoming Deadlines component not found");
        }

        document.getElementById(
            "upcoming-deadlines-container"
        ).innerHTML = await deadlinesResponse.text();


        // Load Recent Activity
        const activityResponse = await fetch(
            "dashboard/components/recent-activity.html"
        );

        if (!activityResponse.ok) {
            throw new Error("Recent Activity component not found");
        }

        document.getElementById(
            "recent-activity-container"
        ).innerHTML = await activityResponse.text();


        console.log("All dashboard components loaded successfully!");

    } catch (error) {

        console.error(
            "Dashboard component loading error:",
            error
        );

    }

}
